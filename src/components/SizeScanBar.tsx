import type { SizeGuess } from '../utils/sizeScan';

export function SizeScanBar(props: {
  enabled: boolean;
  onToggle: (on: boolean) => void;
  guess: SizeGuess | null;
  groupSizes?: string[];
  onApply?: (size: string) => void;
  onDismissGuess?: () => void;
}) {
  const guess = props.guess;
  const guessed = guess?.status === 'guess' ? guess.size : null;
  const rotation = guess?.status === 'guess' ? guess.rotationAlt : null;
  const group = props.groupSizes ?? [];
  const guessedInGroup = !guessed || group.length === 0 || group.includes(guessed);
  const rotationInGroup = !!rotation && (group.length === 0 || group.includes(rotation));

  return (
    <section
      className="rounded-lg border border-[var(--warn)]/45 bg-[#2a2208]/70 px-3 py-2.5"
      data-size-scan
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] font-semibold text-[var(--text)]">
              Size scan
            </span>
            <span className="rounded bg-[var(--warn)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#1a1404]">
              Under development
            </span>
          </div>
          <p
            className="m-0 text-[12px] leading-snug text-[var(--warn)]"
            data-size-scan-warning
          >
            Size scan is under development. A guessed size is only a suggestion
            and does not change the item pool until you apply it. A wrong size
            currently zeros the true item. Mic/loopback and black fullscreen
            shares skip the scan and leave size on Any.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={props.enabled}
          aria-label="Size scan"
          data-size-scan-toggle
          onClick={() => props.onToggle(!props.enabled)}
          className={[
            'flex items-center gap-2 rounded-lg border px-2.5 py-1.5 min-h-[40px] shrink-0',
            props.enabled
              ? 'border-[var(--warn)] bg-[var(--warn)]/20 text-[var(--warn)]'
              : 'border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)]',
          ].join(' ')}
        >
          <span
            className={[
              'relative inline-flex h-6 w-11 shrink-0 rounded-full border',
              props.enabled
                ? 'border-[var(--warn)] bg-[var(--warn)]'
                : 'border-[var(--border)] bg-[var(--bg)]',
            ].join(' ')}
            aria-hidden="true"
          >
            <span
              className={[
                'absolute top-0.5 h-5 w-5 rounded-full bg-[var(--text)] transition-transform',
                props.enabled ? 'translate-x-5' : 'translate-x-0.5',
              ].join(' ')}
            />
          </span>
          <span className="text-[12px] font-semibold">
            {props.enabled ? 'On' : 'Off'}
          </span>
        </button>
      </div>

      {props.enabled && guess && (
        <div className="mt-2 rounded border border-[var(--border)] bg-black/25 px-2.5 py-2">
          {guess.status === 'guess' && guessed ? (
            <div className="flex flex-wrap items-center gap-2" data-size-scan-guess={guessed}>
              <span className="text-[12px] text-[var(--text)]">
                Guessed size:{' '}
                <strong className="tabular-nums">{guessed.replace('x', '×')}</strong>
                {rotation ? (
                  <span className="text-[var(--muted)]">
                    {' '}
                    (or rotate {rotation.replace('x', '×')})
                  </span>
                ) : null}
              </span>
              <span className="text-[11px] text-[var(--muted)]">
                Pool unchanged until you apply.
              </span>
              {guessedInGroup && props.onApply ? (
                <button
                  type="button"
                  data-size-scan-apply
                  onClick={() => props.onApply?.(guessed)}
                  className="rounded border border-[var(--accent)] px-2 py-1 text-[11px] font-semibold text-[var(--accent)] hover:bg-[var(--accent-dim)]/20"
                >
                  Apply {guessed.replace('x', '×')}
                </button>
              ) : (
                <span className="text-[11px] text-[var(--muted)]">
                  Guess is not in this sound group — size stays Any.
                </span>
              )}
              {rotation && rotationInGroup && props.onApply ? (
                <button
                  type="button"
                  onClick={() => props.onApply?.(rotation)}
                  className="rounded border border-[var(--border)] px-2 py-1 text-[11px] text-[var(--muted)] hover:border-[var(--accent)]"
                >
                  Apply {rotation.replace('x', '×')}
                </button>
              ) : null}
              {props.onDismissGuess ? (
                <button
                  type="button"
                  onClick={props.onDismissGuess}
                  className="text-[11px] text-[var(--muted)] underline-offset-2 hover:underline"
                >
                  Dismiss
                </button>
              ) : null}
            </div>
          ) : (
            <p className="m-0 text-[12px] text-[var(--muted)]" data-size-scan-skip>
              {guess.reason}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
