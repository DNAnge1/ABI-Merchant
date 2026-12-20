/**
 * Optional pickup size scan. Reads frames from the existing display-share
 * video track, finds the cursor / drag ghost, and guesses inventory size.
 * Suggestion only — callers must not auto-apply the guess to size pills.
 */

import { SIZE_ORDER, SIZE_ROTATION, type GridSize } from './sizeGroups';

export const SIZE_SCAN_PREF_KEY = 'abi-merchant.sizeScan';

export type SizeScanSkipReason =
  | 'disabled'
  | 'no-video'
  | 'black-frame'
  | 'no-cursor'
  | 'no-size';

export interface SizeGuess {
  status: 'guess' | 'skipped';
  size: GridSize | null;
  rotationAlt: GridSize | null;
  confidence: number;
  reason: string;
  skipReason?: SizeScanSkipReason;
  cursorX?: number;
  cursorY?: number;
  cellPx?: number;
  bbox?: { x: number; y: number; w: number; h: number };
}

export interface FrameSizeGuessInput {
  width: number;
  height: number;
  data: Uint8ClampedArray;
  prev?: Uint8ClampedArray | null;
}

const ANALYSIS_MAX_W = 640;
const BLACK_MEAN = 10;
const BLACK_STD = 5;

export function readSizeScanPref(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(SIZE_SCAN_PREF_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeSizeScanPref(on: boolean) {
  try {
    if (on) localStorage.setItem(SIZE_SCAN_PREF_KEY, '1');
    else localStorage.removeItem(SIZE_SCAN_PREF_KEY);
  } catch {
    /* ignore quota */
  }
}

export function skippedGuess(
  skipReason: SizeScanSkipReason,
  reason: string,
): SizeGuess {
  return {
    status: 'skipped',
    size: null,
    rotationAlt: null,
    confidence: 0,
    reason,
    skipReason,
  };
}

function lumaAt(data: Uint8ClampedArray, i: number): number {
  return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
}

function frameStats(data: Uint8ClampedArray): { mean: number; std: number } {
  const n = data.length / 4;
  if (n <= 0) return { mean: 0, std: 0 };
  let sum = 0;
  let sumSq = 0;
  const step = Math.max(1, Math.floor(n / 4000));
  let count = 0;
  for (let p = 0; p < n; p += step) {
    const y = lumaAt(data, p * 4);
    sum += y;
    sumSq += y * y;
    count += 1;
  }
  const mean = sum / Math.max(count, 1);
  const variance = Math.max(0, sumSq / Math.max(count, 1) - mean * mean);
  return { mean, std: Math.sqrt(variance) };
}

export function isBlackOrEmptyFrame(data: Uint8ClampedArray): boolean {
  const { mean, std } = frameStats(data);
  return mean < BLACK_MEAN && std < BLACK_STD;
}

function grayBuffer(data: Uint8ClampedArray, w: number, h: number): Float32Array {
  const out = new Float32Array(w * h);
  for (let i = 0, p = 0; p < w * h; p++, i += 4) {
    out[p] = lumaAt(data, i);
  }
  return out;
}

function motionMask(
  cur: Float32Array,
  prev: Float32Array | null,
  w: number,
  h: number,
): Uint8Array {
  const mask = new Uint8Array(w * h);
  if (!prev || prev.length !== cur.length) return mask;
  for (let i = 0; i < cur.length; i++) {
    if (Math.abs(cur[i] - prev[i]) >= 18) mask[i] = 1;
  }
  return mask;
}

interface BlobHit {
  cx: number;
  cy: number;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  area: number;
}

function largestBlob(mask: Uint8Array, w: number, h: number): BlobHit | null {
  const seen = new Uint8Array(w * h);
  let best: BlobHit | null = null;
  const stack: number[] = [];
  const maxArea = Math.floor(w * h * 0.18);

  for (let start = 0; start < mask.length; start++) {
    if (!mask[start] || seen[start]) continue;
    stack.length = 0;
    stack.push(start);
    seen[start] = 1;
    let area = 0;
    let sumX = 0;
    let sumY = 0;
    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;
    while (stack.length) {
      const i = stack.pop()!;
      const x = i % w;
      const y = (i / w) | 0;
      area += 1;
      sumX += x;
      sumY += y;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      const neigh = [i - 1, i + 1, i - w, i + w];
      for (const n of neigh) {
        if (n < 0 || n >= mask.length || seen[n] || !mask[n]) continue;
        const nx = n % w;
        if (Math.abs(nx - x) > 1) continue;
        seen[n] = 1;
        stack.push(n);
      }
    }
    if (area < 8 || area > maxArea) continue;
    if (!best || area > best.area) {
      best = {
        cx: sumX / area,
        cy: sumY / area,
        minX,
        minY,
        maxX,
        maxY,
        area,
      };
    }
  }
  return best;
}

/** Small high-contrast peak — ABI draws its own cursor into the framebuffer. */
function findCursorPeak(gray: Float32Array, w: number, h: number): { x: number; y: number } | null {
  let bestScore = 0;
  let bestX = 0;
  let bestY = 0;
  const margin = 4;
  for (let y = margin; y < h - margin; y += 2) {
    for (let x = margin; x < w - margin; x += 2) {
      const c = gray[y * w + x];
      const n =
        gray[(y - 2) * w + x] +
        gray[(y + 2) * w + x] +
        gray[y * w + (x - 2)] +
        gray[y * w + (x + 2)];
      const contrast = Math.abs(c * 4 - n);
      // Prefer compact bright or dark tips, not huge HUD text.
      if (contrast < 80) continue;
      const score = contrast + (c > 180 || c < 40 ? 20 : 0);
      if (score > bestScore) {
        bestScore = score;
        bestX = x;
        bestY = y;
      }
    }
  }
  if (bestScore < 90) return null;
  return { x: bestX, y: bestY };
}

function edgeProjection(
  gray: Float32Array,
  w: number,
  h: number,
  axis: 'x' | 'y',
): Float32Array {
  if (axis === 'x') {
    const proj = new Float32Array(w);
    for (let x = 1; x < w; x++) {
      let s = 0;
      for (let y = 0; y < h; y++) {
        s += Math.abs(gray[y * w + x] - gray[y * w + (x - 1)]);
      }
      proj[x] = s;
    }
    return proj;
  }
  const proj = new Float32Array(h);
  for (let y = 1; y < h; y++) {
    let s = 0;
    for (let x = 0; x < w; x++) {
      s += Math.abs(gray[y * w + x] - gray[(y - 1) * w + x]);
    }
    proj[y] = s;
  }
  return proj;
}

function dominantPeriod(proj: Float32Array, minLag: number, maxLag: number): number | null {
  const n = proj.length;
  if (n < maxLag * 3) return null;
  let mean = 0;
  for (let i = 0; i < n; i++) mean += proj[i];
  mean /= n;
  let bestLag = 0;
  let bestScore = 0;
  let baseline = 0;
  let baselineCount = 0;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let s = 0;
    let c = 0;
    for (let i = 0; i + lag < n; i++) {
      s += (proj[i] - mean) * (proj[i + lag] - mean);
      c += 1;
    }
    const score = c ? s / c : 0;
    baseline += score;
    baselineCount += 1;
    if (score > bestScore) {
      bestScore = score;
      bestLag = lag;
    }
  }
  const avg = baselineCount ? baseline / baselineCount : 0;
  if (bestLag <= 0 || bestScore < avg * 1.35 || bestScore <= 0) return null;
  return bestLag;
}

export function estimateCellSize(gray: Float32Array, w: number, h: number): number {
  const minLag = Math.max(8, Math.round(Math.min(w, h) / 64));
  const maxLag = Math.max(minLag + 4, Math.round(Math.min(w, h) / 4));
  const px = dominantPeriod(edgeProjection(gray, w, h, 'x'), minLag, maxLag);
  const py = dominantPeriod(edgeProjection(gray, w, h, 'y'), minLag, maxLag);
  if (px && py) return Math.round((px + py) / 2);
  if (px) return px;
  if (py) return py;
  return Math.max(16, Math.round(Math.min(w, h) / 18));
}

function highlightBBox(
  gray: Float32Array,
  w: number,
  h: number,
  cx: number,
  cy: number,
  cell: number,
  motion: BlobHit | null,
): { x: number; y: number; w: number; h: number } | null {
  if (motion) {
    const bw = motion.maxX - motion.minX + 1;
    const bh = motion.maxY - motion.minY + 1;
    if (bw >= cell * 0.45 && bh >= cell * 0.45) {
      return { x: motion.minX, y: motion.minY, w: bw, h: bh };
    }
  }

  const radius = Math.round(cell * 2.4);
  const x0 = Math.max(0, Math.round(cx - radius));
  const y0 = Math.max(0, Math.round(cy - radius));
  const x1 = Math.min(w - 1, Math.round(cx + radius));
  const y1 = Math.min(h - 1, Math.round(cy + radius));
  let sum = 0;
  let count = 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      sum += gray[y * w + x];
      count += 1;
    }
  }
  const mean = count ? sum / count : 0;
  let minX = x1;
  let minY = y1;
  let maxX = x0;
  let maxY = y0;
  let hits = 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const v = gray[y * w + x];
      if (Math.abs(v - mean) < 22) continue;
      hits += 1;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (hits < 12) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function classifySize(cols: number, rows: number): GridSize | null {
  const c = Math.min(3, Math.max(1, cols));
  const r = Math.min(3, Math.max(1, rows));
  const key = `${c}x${r}`;
  if ((SIZE_ORDER as readonly string[]).includes(key)) return key as GridSize;
  // 3×1 / 1×3 / 3×3 are not catalog sizes — snap to nearest listed shape.
  let best: GridSize = '1x1';
  let bestDist = Infinity;
  for (const size of SIZE_ORDER) {
    const [sc, sr] = size.split('x').map(Number);
    const dist = Math.abs(sc - c) + Math.abs(sr - r);
    if (dist < bestDist) {
      bestDist = dist;
      best = size;
    }
  }
  return best;
}

function rotationAlt(size: GridSize): GridSize | null {
  const alt = SIZE_ROTATION[size];
  return alt && (SIZE_ORDER as readonly string[]).includes(alt) ? (alt as GridSize) : null;
}

/**
 * Guess inventory size from one RGBA frame. Pure — no DOM — so tests can
 * feed synthetic shop grids.
 */
export function guessSizeFromFrame(input: FrameSizeGuessInput): SizeGuess {
  const { width: w, height: h, data } = input;
  if (w < 32 || h < 32 || data.length < w * h * 4) {
    return skippedGuess('no-video', 'Size scan skipped — no video frames. Size stays Any.');
  }
  if (isBlackOrEmptyFrame(data)) {
    return skippedGuess(
      'black-frame',
      'Size scan skipped — shared video is black or empty. Size stays Any.',
    );
  }

  const gray = grayBuffer(data, w, h);
  const prevGray =
    input.prev && input.prev.length === data.length ? grayBuffer(input.prev, w, h) : null;
  const mask = motionMask(gray, prevGray, w, h);
  const motion = largestBlob(mask, w, h);
  const peak = findCursorPeak(gray, w, h);
  const cursor = motion
    ? { x: motion.cx, y: motion.cy }
    : peak;
  if (!cursor) {
    return skippedGuess(
      'no-cursor',
      'Size scan could not find a cursor or drag on this frame. Size stays Any.',
    );
  }

  const cell = estimateCellSize(gray, w, h);
  const bbox = highlightBBox(gray, w, h, cursor.x, cursor.y, cell, motion);
  if (!bbox) {
    return skippedGuess(
      'no-size',
      'Size scan found the pointer but could not measure the item. Size stays Any.',
    );
  }

  const cols = Math.max(1, Math.round(bbox.w / cell));
  const rows = Math.max(1, Math.round(bbox.h / cell));
  const size = classifySize(cols, rows);
  if (!size) {
    return skippedGuess('no-size', 'Size scan could not classify the item. Size stays Any.');
  }

  const expectedW = Number(size.split('x')[0]) * cell;
  const expectedH = Number(size.split('x')[1]) * cell;
  const err =
    Math.abs(bbox.w - expectedW) / Math.max(expectedW, 1) +
    Math.abs(bbox.h - expectedH) / Math.max(expectedH, 1);
  const confidence = Math.max(0.2, Math.min(0.92, 1 - err / 2));

  return {
    status: 'guess',
    size,
    rotationAlt: rotationAlt(size),
    confidence,
    reason: `Guessed ${size.replace('x', '×')} from the pickup frame. Suggestion only — size stays Any until you apply it.`,
    cursorX: cursor.x,
    cursorY: cursor.y,
    cellPx: cell,
    bbox,
  };
}

function drawVideoFrame(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement,
): ImageData | null {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh || video.readyState < 2) return null;
  const scale = vw > ANALYSIS_MAX_W ? ANALYSIS_MAX_W / vw : 1;
  const w = Math.max(1, Math.round(vw * scale));
  const h = Math.max(1, Math.round(vh * scale));
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(video, 0, 0, w, h);
  try {
    return ctx.getImageData(0, 0, w, h);
  } catch {
    return null;
  }
}

/**
 * Holds the share video track on an offscreen element and snapshots on pickup.
 * Mic / loopback streams have no video — every snapshot no-ops.
 */
export class SizeScanSession {
  private video: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private track: MediaStreamTrack | null = null;
  private raf = 0;
  private lastFrame: ImageData | null = null;
  private prevFrame: ImageData | null = null;
  private attached = false;

  attach(stream: MediaStream | null): void {
    this.detach();
    if (!stream || typeof document === 'undefined') return;
    const track = stream.getVideoTracks().find((t) => t.readyState === 'live');
    if (!track) return;

    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', 'true');
    video.srcObject = new MediaStream([track]);
    const canvas = document.createElement('canvas');
    this.video = video;
    this.canvas = canvas;
    this.track = track;
    this.attached = true;
    void video.play().catch(() => undefined);
    this.pump();
  }

  detach(): void {
    this.attached = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (this.video) {
      this.video.pause();
      this.video.srcObject = null;
    }
    this.video = null;
    this.canvas = null;
    this.track = null;
    this.lastFrame = null;
    this.prevFrame = null;
  }

  hasLiveVideo(): boolean {
    return !!(this.attached && this.track && this.track.readyState === 'live');
  }

  snapshot(): SizeGuess {
    if (!this.attached || !this.video || !this.canvas) {
      return skippedGuess(
        'no-video',
        'Size scan skipped — no video frames (mic/loopback or share without video). Size stays Any.',
      );
    }
    if (!this.hasLiveVideo()) {
      return skippedGuess(
        'no-video',
        'Size scan skipped — video track is missing. Size stays Any.',
      );
    }
    const frame = this.lastFrame ?? drawVideoFrame(this.video, this.canvas);
    if (!frame) {
      return skippedGuess(
        'no-video',
        'Size scan skipped — could not read a share frame. Size stays Any.',
      );
    }
    return guessSizeFromFrame({
      width: frame.width,
      height: frame.height,
      data: frame.data,
      prev: this.prevFrame?.data ?? null,
    });
  }

  private pump = () => {
    if (!this.attached || !this.video || !this.canvas) return;
    const frame = drawVideoFrame(this.video, this.canvas);
    if (frame) {
      this.prevFrame = this.lastFrame;
      this.lastFrame = frame;
    }
    this.raf = requestAnimationFrame(this.pump);
  };
}
