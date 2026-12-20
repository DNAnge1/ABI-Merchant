/**
 * One-stop Start Scan control: circle = Start Listening, then the next raid verb.
 * After share: At Shop is the circle tap. After At Shop: Start Moving Item is primary.
 * Stop & Match stays available while moving.
 */

export type CatchCircleState =
  | 'idle'
  | 'listening'
  | 'at-shop'
  | 'moving';

export function ListenCircle(props: {
  capturing: boolean;
  atShop: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  onAtShop?: () => void;
  onStartMove?: () => void;
  onStopMatch?: () => void;
  recordingMove?: boolean;
  calibrating?: boolean;
  /** Live rolling preview is updating */
  liveNarrowing?: boolean;
}) {
  const circleState: CatchCircleState = !props.capturing
    ? 'idle'
    : props.recordingMove
      ? 'moving'
      : props.atShop
        ? 'at-shop'
        : 'listening';

  const ringClass =
    circleState === 'moving'
      ? 'border-[var(--mythic)] bg-[var(--mythic)]/10 catch-pulse-red'
      : circleState === 'at-shop'
        ? 'border-[var(--ok)] bg-[var(--ok)]/10'
        : circleState === 'listening'
          ? 'border-[var(--ok)] bg-[var(--ok)]/10 hover:bg-[var(--ok)]/15'
          : 'border-[var(--accent)] bg-[var(--accent)]/10 hover:bg-[var(--accent)]/15';

  const titleClass =
    circleState === 'moving'
      ? 'text-[var(--mythic)]'
      : circleState === 'at-shop'
        ? 'text-[var(--ok)]'
        : circleState === 'listening'
          ? 'text-[var(--ok)]'
          : 'text-[var(--accent)]';

  const waitingAtShop = props.capturing && !props.atShop && !props.recordingMove;
  const readyToMove = props.capturing && props.atShop && !props.recordingMove;

  const label = !props.capturing
    ? 'Start Listening'
    : circleState === 'moving'
      ? props.liveNarrowing
        ? 'Live narrowing…'
        : 'Moving…'
      : waitingAtShop
        ? props.calibrating
          ? 'At Shop…'
          : 'At Shop'
        : readyToMove
          ? 'Start Moving Item'
          : circleState === 'at-shop'
            ? 'At Shop'
            : 'Stop Listening';

  const cue = !props.capturing
    ? 'Be at the Field Merchant shop before starting'
    : circleState === 'moving'
      ? 'Drag cargo — results update live'
      : readyToMove
        ? 'Tap Start Moving Item, then drag cargo'
        : waitingAtShop
          ? 'At the shop? Tap At Shop'
          : 'Start Moving Item when ready';

  const circleDisabled = props.calibrating;

  function onCircleClick() {
    if (!props.capturing) {
      props.onStartListening();
      return;
    }
    if (waitingAtShop) {
      props.onAtShop?.();
      return;
    }
    if (readyToMove) {
      props.onStartMove?.();
      return;
    }
    if (circleState === 'moving') {
      return;
    }
    props.onStopListening();
  }

  const ariaLabel = !props.capturing
    ? 'Start Listening'
    : waitingAtShop
      ? 'At Shop'
      : readyToMove
        ? 'Start Moving Item'
        : circleState === 'moving'
          ? 'Moving item'
          : 'Stop Listening';

  return (
    <div className="rounded-[14px] border border-[var(--border)] bg-[var(--bg-panel)] px-5 py-5 text-center">
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={onCircleClick}
          disabled={circleDisabled && props.capturing}
          className={[
            'w-[180px] h-[180px] rounded-full border-[2.5px] flex flex-col items-center justify-center gap-1.5 p-4',
            ringClass,
            circleDisabled && props.capturing ? 'opacity-80' : '',
          ].join(' ')}
          data-catch-state={circleState}
          data-catch-action={
            !props.capturing
              ? 'start'
              : waitingAtShop
                ? 'at-shop'
                : readyToMove
                  ? 'start-move'
                  : circleState === 'moving'
                    ? 'moving'
                    : 'stop'
          }
          aria-label={ariaLabel}
        >
          <span className={['text-[17px] font-semibold tracking-tight', titleClass].join(' ')}>
            {label}
          </span>
          <span className="text-[10px] font-medium text-[var(--muted)] leading-snug max-w-[140px]">
            {cue}
          </span>
        </button>

        {props.capturing && (
          <div className="flex flex-wrap justify-center gap-2">
            {props.onAtShop && props.atShop && (
              <button
                type="button"
                disabled={props.calibrating || props.recordingMove}
                onClick={props.onAtShop}
                className="rounded px-3 py-1.5 text-[11px] font-semibold border bg-[var(--ok)]/20 border-[var(--ok)] text-[var(--ok)]"
              >
                {props.calibrating ? 'At Shop…' : '✓ At Shop'}
              </button>
            )}
            {props.recordingMove ? (
              <button
                type="button"
                onClick={props.onStopMatch}
                className="rounded px-3 py-1.5 text-[11px] font-semibold bg-[#3a1f24] text-[#ffb4bc] border border-[#5c2a33]"
                data-stop-match
              >
                ■ Stop & Match
              </button>
            ) : null}
            <button
              type="button"
              onClick={props.onStopListening}
              className="rounded px-3 py-1.5 text-[11px] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"
              data-stop-listening
            >
              Stop Listening
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
