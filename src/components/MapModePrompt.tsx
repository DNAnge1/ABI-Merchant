import type { MapModeOption } from '../utils/raidPools';

/**
 * First Listen visit: pick Map/Mode so Red Chance matches the raid.
 * Any map is an explicit skip. Not sticky over the live circle.
 */
export function MapModePrompt(props: {
  mapModes: MapModeOption[];
  mapModeId: string;
  nudge?: boolean;
  onPick: (mapModeId: string) => void;
  onSkipAny: () => void;
}) {
  return (
    <section
      className={[
        'rounded-xl border bg-[var(--bg-panel)] px-3.5 py-3',
        props.nudge
          ? 'border-[var(--warn)] ring-1 ring-[var(--warn)]/40'
          : 'border-[var(--accent)]/40',
      ].join(' ')}
      data-map-mode-prompt
    >
      <h3 className="m-0 text-[13px] font-semibold text-[var(--text)]">
        Set map so Red Chance matches this raid
      </h3>
      <p className="m-0 mt-0.5 text-[11px] text-[var(--muted)] leading-snug">
        Pool weights change Red Chance and EV. Last choice is remembered. Any map averages pools.
      </p>
      {props.nudge && (
        <p className="m-0 mt-1.5 text-[11px] font-semibold text-[var(--warn)]" data-map-mode-nudge>
          Choose a map / mode, or tap Any map, before Start Listening.
        </p>
      )}
      <label className="mt-2 flex flex-col gap-1">
        <span className="text-[10px] uppercase tracking-wide text-[var(--muted)]">Map / mode</span>
        <select
          value={props.mapModeId}
          onChange={(e) => {
            const id = e.target.value;
            if (id) props.onPick(id);
          }}
          className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-[12px] text-[var(--text)]"
          data-map-mode-prompt-select
        >
          <option value="">Choose map / mode</option>
          {props.mapModes.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={props.onSkipAny}
          className="rounded px-3 py-1.5 text-[11px] font-semibold border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--accent-dim)]"
          data-map-mode-skip-any
        >
          Any map (avg pools)
        </button>
      </div>
    </section>
  );
}
