import { WipHeaderChip } from './WipAccuracyBanner';

function ModeToggle(props: {
  autoActive: boolean;
  mode: 'automatic' | 'manual';
  onModeChange: (mode: 'automatic' | 'manual') => void;
}) {
  return (
    <div className="flex rounded-full border border-[var(--border)] overflow-hidden text-[11px] shrink-0">
      <button
        type="button"
        onClick={() => props.onModeChange('automatic')}
        className={[
          'px-3 py-1.5 font-medium',
          props.autoActive
            ? 'bg-[var(--accent-dim)] text-[var(--text)]'
            : 'bg-transparent text-[var(--muted)] hover:text-[var(--text)]',
        ].join(' ')}
      >
        Auto
      </button>
      <button
        type="button"
        onClick={() => props.onModeChange('manual')}
        className={[
          'px-3 py-1.5 font-medium border-l border-[var(--border)]',
          props.mode === 'manual'
            ? 'bg-[var(--accent-dim)] text-[var(--text)]'
            : 'bg-transparent text-[var(--muted)] hover:text-[var(--text)]',
        ].join(' ')}
      >
        Manual
      </button>
    </div>
  );
}

export function ChromeBar(props: {
  mode: 'automatic' | 'manual';
  screen:
    | 'entry'
    | 'wizard'
    | 'listen'
    | 'manual'
    | 'troubleshooting'
    | 'stats'
    | 'pools';
  capturing: boolean;
  /** Keep chrome/recovery visible while verify error overlay is open */
  hasAudioError?: boolean;
  onStartOver: () => void;
  onModeChange: (mode: 'automatic' | 'manual') => void;
  onOpenTrouble: () => void;
  onStopListening: () => void;
  onRetest?: () => void;
  /** Open Suggestions board (not Catch HUD) */
  onOpenSuggestions?: () => void;
  /** Open community Stats from the WIP modal */
  onOpenStats?: () => void;
}) {
  const autoActive = props.mode === 'automatic' && props.screen !== 'manual';
  // Stop only — never Start here (Start re-opens share picker → “Share canceled”).
  const showStop =
    props.capturing &&
    props.mode === 'automatic' &&
    (props.screen === 'listen' || props.screen === 'wizard' || props.hasAudioError);

  const modeToggle = (
    <ModeToggle
      autoActive={autoActive}
      mode={props.mode}
      onModeChange={props.onModeChange}
    />
  );

  return (
    <header className="border-b border-[var(--border)] bg-[var(--bg-elevated)]/95 backdrop-blur-sm px-3 py-2">
      {/*
        Desktop (≥900px): 3-col grid centers WIP without transform (avoids trapping portaled modal).
        Narrow: stack brand / WIP / actions so Work In Progress cannot cover Start over or Suggestions.
        ModeToggle is duplicated only for placement; one copy is display:none at each breakpoint.
      */}
      <div className="flex flex-col gap-2 min-[900px]:grid min-[900px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] min-[900px]:items-center min-[900px]:gap-2">
        <div className="flex items-center justify-between gap-2 min-w-0 min-[900px]:justify-self-start min-[900px]:justify-start">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="m-0 text-sm font-semibold tracking-wide text-[var(--accent)] whitespace-nowrap shrink-0">
              ABI Merchant
            </h1>
            <button
              type="button"
              onClick={props.onStartOver}
              className="rounded px-2.5 py-1.5 min-[900px]:py-1 text-[11px] font-medium text-[var(--muted)] hover:text-[var(--text)] border border-transparent hover:border-[var(--border)] whitespace-nowrap shrink-0"
            >
              Start over
            </button>
            {props.hasAudioError && props.onRetest && (
              <button
                type="button"
                onClick={props.onRetest}
                className="rounded px-2.5 py-1.5 min-[900px]:py-1 text-[11px] font-semibold bg-[var(--accent)] text-[#041412] whitespace-nowrap shrink-0"
              >
                Retest
              </button>
            )}
          </div>
          <div className="min-[900px]:hidden">{modeToggle}</div>
        </div>

        <div className="flex justify-center min-[900px]:justify-self-center" data-chrome-wip>
          <WipHeaderChip
            onOpenSuggestions={props.onOpenSuggestions}
            onOpenStats={props.onOpenStats}
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 min-[900px]:justify-self-end min-[900px]:justify-end">
          <div className="hidden min-[900px]:block">{modeToggle}</div>

          {props.onOpenSuggestions && (
            <button
              type="button"
              onClick={props.onOpenSuggestions}
              className="rounded px-2.5 py-1.5 text-[11px] font-medium border border-[var(--border)] text-[var(--text)] hover:border-[var(--accent)] whitespace-nowrap"
              title="Suggestions board"
            >
              💡 Suggestions
            </button>
          )}

          <button
            type="button"
            onClick={props.onOpenTrouble}
            className={[
              'rounded px-2.5 py-1.5 text-[11px] font-medium border whitespace-nowrap',
              props.screen === 'troubleshooting'
                ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--accent-dim)]/30'
                : 'border-[var(--border)] text-[var(--text)] hover:border-[var(--accent)]',
            ].join(' ')}
          >
            Troubleshooting
          </button>

          {showStop && (
            <button
              type="button"
              onClick={props.onStopListening}
              className="rounded px-3 py-1.5 text-[11px] font-medium bg-[#3a1f24] text-[#ffb4bc] border border-[#5c2a33] whitespace-nowrap"
            >
              Stop
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
