export function SizeScanBar(props: {
  enabled: boolean;
  onToggle: (on: boolean) => void;
  skipReason?: string | null;
}) {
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
            Size scan is under development. A guessed size is shown on the
            result for review and does not change size pills or the item pool.
            Size stays on Any. Mic/loopback and black fullscreen shares skip
            the scan.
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

      {props.enabled && props.skipReason ? (
        <p className="m-0 mt-2 text-[12px] text-[var(--muted)]" data-size-scan-skip>
          {props.skipReason}
        </p>
      ) : null}
    </section>
  );
}
