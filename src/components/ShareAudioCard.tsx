/**
 * Chrome share-audio teaching. Pickup drag only — Field Merchant plays pickup
 * when cargo moves. Listen opens this from the yellow Guide button.
 */

import { useEffect } from 'react';

const STEPS = [
  { n: '1', title: 'Window tab', body: 'In the Chrome share dialog, open Window — not Entire screen.' },
  { n: '2', title: 'Arena Breakout: Infinite', body: 'Pick the game window so capture follows the raid.' },
  { n: '3', title: 'Share audio on', body: 'Turn Share audio on, then Share. Pickup drag is what we match.' },
] as const;

export function ShareAudioCard(props: { onDismiss?: () => void }) {
  return (
    <section
      className="rounded-xl border border-[var(--accent)]/40 bg-[var(--bg-panel)] px-3.5 py-3"
      data-share-audio-card
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="m-0 text-[13px] font-semibold text-[var(--text)]">
            Share game audio
          </h3>
          <p className="m-0 mt-0.5 text-[11px] text-[var(--muted)] leading-snug">
            Chrome will ask which window to share. Match the pickup you hear when you drag cargo.
          </p>
        </div>
        {props.onDismiss && (
          <button
            type="button"
            onClick={props.onDismiss}
            className="shrink-0 rounded px-2 py-1 text-[11px] text-[var(--muted)] border border-[var(--border)] hover:text-[var(--text)]"
            data-share-audio-dismiss
          >
            Close
          </button>
        )}
      </div>

      <ol className="m-0 mt-2.5 p-0 list-none grid gap-2 sm:grid-cols-3">
        {STEPS.map((step) => (
          <li
            key={step.n}
            className="rounded-lg border border-[var(--border)] bg-[var(--bg)]/50 px-2.5 py-2"
          >
            <div className="flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-[#041412]">
                {step.n}
              </span>
              <span className="text-[12px] font-semibold text-[var(--accent)]">{step.title}</span>
            </div>
            <p className="m-0 mt-1 text-[10px] text-[var(--muted)] leading-snug">{step.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <SharePickerDiagram />
        <p className="m-0 text-[11px] text-[var(--muted)] leading-snug">
          Then hover the cargo and click-drag once so the pickup onset is clean.
        </p>
      </div>
    </section>
  );
}

export function ListenGuideButton(props: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={props.onOpen}
      className="self-start rounded-lg px-3.5 py-2 text-[13px] font-semibold bg-[var(--warn)] text-[#1a1404] hover:brightness-110"
      data-listen-guide-button
    >
      Guide
    </button>
  );
}

export function ListenGuideOverlay(props: { open: boolean; onClose: () => void }) {
  const { open, onClose } = props;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Share game audio guide"
      data-listen-guide-overlay
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/65 border-none cursor-pointer"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg">
        <ShareAudioCard onDismiss={onClose} />
      </div>
    </div>
  );
}

function SharePickerDiagram() {
  return (
    <div
      className="rounded-lg border border-[var(--border)] bg-[#0a0d12] px-2.5 py-2 min-w-[220px] flex-1"
      aria-hidden="true"
      data-share-audio-diagram
    >
      <div className="flex gap-1 text-[9px] font-semibold uppercase tracking-wide">
        <span className="rounded px-1.5 py-0.5 text-[var(--muted)]">Chrome tab</span>
        <span className="rounded px-1.5 py-0.5 bg-[var(--accent)]/20 text-[var(--accent)] border border-[var(--accent)]/40">
          Window
        </span>
        <span className="rounded px-1.5 py-0.5 text-[var(--muted)]">Entire screen</span>
      </div>
      <div className="mt-1.5 rounded border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-2 py-1.5 text-[11px] text-[var(--text)]">
        Arena Breakout: Infinite
      </div>
      <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[var(--ok)]">
        <span className="inline-block h-3 w-3 rounded-sm border border-[var(--ok)] bg-[var(--ok)]/30" />
        Share audio
      </div>
    </div>
  );
}
