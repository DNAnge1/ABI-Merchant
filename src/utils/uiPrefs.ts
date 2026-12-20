/**
 * Compact Listen / raid UI preferences. localStorage only — no audio leaves the device.
 */

export const SHARE_AUDIO_CARD_DISMISS_KEY = 'abi-merchant.shareAudioCardDismissed';
export const LAST_MAP_MODE_KEY = 'abi-merchant.lastMapModeId';
export const MAP_MODE_ACK_KEY = 'abi-merchant.mapModeAcknowledged';
export const LISTEN_ADVANCED_OPEN_KEY = 'abi-merchant.listenAdvancedOpen';

function readFlag(key: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function writeFlag(key: string, on: boolean) {
  try {
    if (on) localStorage.setItem(key, '1');
    else localStorage.removeItem(key);
  } catch {
    /* ignore quota */
  }
}

export function readShareAudioCardDismissed(): boolean {
  return readFlag(SHARE_AUDIO_CARD_DISMISS_KEY);
}

export function writeShareAudioCardDismissed(on: boolean) {
  writeFlag(SHARE_AUDIO_CARD_DISMISS_KEY, on);
}

export function readLastMapModeId(): string {
  if (typeof window === 'undefined') return '';
  try {
    return localStorage.getItem(LAST_MAP_MODE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function writeLastMapModeId(id: string) {
  try {
    if (id) localStorage.setItem(LAST_MAP_MODE_KEY, id);
    else localStorage.removeItem(LAST_MAP_MODE_KEY);
  } catch {
    /* ignore quota */
  }
}

export function readMapModeAcknowledged(): boolean {
  return readFlag(MAP_MODE_ACK_KEY);
}

export function writeMapModeAcknowledged(on: boolean) {
  writeFlag(MAP_MODE_ACK_KEY, on);
}

export function readListenAdvancedOpen(): boolean {
  return readFlag(LISTEN_ADVANCED_OPEN_KEY);
}

export function writeListenAdvancedOpen(on: boolean) {
  writeFlag(LISTEN_ADVANCED_OPEN_KEY, on);
}
