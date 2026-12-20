import { useEffect, useMemo, useState } from 'react';
import {
  browserInfoForKind,
  detectBrowser,
  detectOs,
  TROUBLE_BROWSER_CHOICES,
  TROUBLE_OS_CHOICES,
  type BrowserKind,
  type OsKind,
} from '../utils/browserAudio';

export type TroubleSection =
  | 'overview'
  | 'windows'
  | 'errors'
  | 'browsers'
  | 'tools';

const KNOWN_ERRORS: {
  id: string;
  title: string;
  summary: string;
  jump: 'browser' | 'windows' | 'tools';
}[] = [
  {
    id: 'not-readable',
    title: 'NotReadableError / Could not start audio source',
    summary:
      'Common with G560 and exclusive mode. Use Mic / loopback (VB-Cable / Stereo Mix). Chrome Tab will not capture desktop ABI audio.',
    jump: 'windows',
  },
  {
    id: 'exclusive',
    title: 'Exclusive mode blocking capture',
    summary:
      'Site microphone Allow is not the same as disabling exclusive control. Follow the Windows steps on this page.',
    jump: 'windows',
  },
  {
    id: 'silence',
    title: 'Silence after a good share',
    summary:
      'Normal until you are at Field Merchant dragging cargo. Meter should spike on cargo moves.',
    jump: 'tools',
  },
  {
    id: 'wrong-browser',
    title: 'Firefox / Safari Automatic Mode',
    summary:
      'These browsers cannot reliably share game audio here. Use Chrome or Edge with mic/loopback, or Manual Mode.',
    jump: 'browser',
  },
];

function browserSteps(kind: BrowserKind, os: OsKind): string[] {
  if (kind === 'firefox' || kind === 'safari') {
    const name = kind === 'firefox' ? 'Firefox' : 'Safari';
    return [
      `${name} cannot reliably share game audio for Automatic Mode.`,
      'Open this site in Chrome or Edge, then share the Arena Breakout: Infinite window with Share audio on.',
      'Or stay here and use Manual Mode to audition pickup IDs by ear.',
    ];
  }
  if (kind === 'brave') {
    return [
      'Click the Brave lion → Shields Down for this site.',
      'Start Listening → Window tab → Arena Breakout: Infinite → Share audio on.',
      'If capture still fails, use Mic / loopback (VB-Cable or Stereo Mix). Tab share will not hear desktop ABI.',
    ];
  }
  const browser = kind === 'edge' ? 'Edge' : 'Chrome';
  const steps = [
    `Start Listening. In the ${browser} share dialog, open the Window tab — not Entire screen.`,
    'Pick Arena Breakout: Infinite.',
    'Turn Share audio on, then Share.',
    'Hover the cargo, then click-drag once so the pickup onset is clean.',
  ];
  if (os === 'windows') {
    steps.push(
      'If share fails with NotReadableError or “Could not start audio source”, use Mic / loopback and the Windows exclusive-mode steps below.',
    );
  } else {
    steps.push(
      'If share has no game audio, use Mic / loopback (VB-Cable or Stereo Mix). Tab share will not hear desktop ABI.',
    );
  }
  return steps;
}

export function TroubleshootingPage(props: {
  section: TroubleSection;
  capturing: boolean;
  onSection: (s: TroubleSection) => void;
  onBack: () => void;
  onVerify: () => void;
  onSelftest: () => void;
  onStartListening: () => void;
  onStopListening: () => void;
  onMicFallback: () => void;
  onRetest?: () => void;
  onStartOver?: () => void;
}) {
  const detectedBrowser = detectBrowser();
  const detectedOs = detectOs();
  const initialBrowser: BrowserKind =
    detectedBrowser.kind === 'chromium' || detectedBrowser.kind === 'other'
      ? 'chrome'
      : detectedBrowser.kind;
  const initialOs: OsKind = detectedOs.kind === 'other' ? 'windows' : detectedOs.kind;

  const [browserKind, setBrowserKind] = useState<BrowserKind>(initialBrowser);
  const [osKind, setOsKind] = useState<OsKind>(initialOs);
  const shownOs: OsKind = props.section === 'windows' ? 'windows' : osKind;

  useEffect(() => {
    if (props.section === 'errors') {
      document.getElementById('trouble-known-errors')?.scrollIntoView({ behavior: 'smooth' });
    }
    if (props.section === 'tools') {
      document.getElementById('trouble-tools')?.scrollIntoView({ behavior: 'smooth' });
    }
    if (props.section === 'windows') {
      document.getElementById('trouble-os-steps')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [props.section]);

  const selectedBrowser = browserInfoForKind(browserKind);
  const viewingDetected =
    browserKind === initialBrowser &&
    shownOs === (detectedOs.kind === 'other' ? shownOs : detectedOs.kind);

  const steps = useMemo(() => browserSteps(browserKind, shownOs), [browserKind, shownOs]);

  return (
    <div className="max-w-[820px] mx-auto flex flex-col gap-5" data-trouble-page>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="m-0 text-2xl font-medium tracking-tight">Troubleshooting</h2>
          <p className="m-0 text-sm text-[var(--muted)]">
            Fixes for the browser and system you are on. Switch either if you need another setup.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {props.onRetest && (
            <button
              type="button"
              onClick={props.onRetest}
              className="rounded-full px-3 py-1.5 text-[12px] font-semibold bg-[var(--accent)] text-[#041412]"
            >
              Retest
            </button>
          )}
          {props.onStartOver && (
            <button
              type="button"
              onClick={props.onStartOver}
              className="rounded-full px-3 py-1.5 text-[12px] font-medium border border-[var(--border)] bg-[var(--bg-panel)] text-[var(--muted)] hover:text-[var(--text)]"
            >
              Start over
            </button>
          )}
          <button
            type="button"
            onClick={props.onBack}
            className="rounded-full px-3 py-1.5 text-[12px] font-medium border border-[var(--border)] bg-[var(--bg-panel)] text-[var(--muted)] hover:text-[var(--text)]"
          >
            ← Back
          </button>
        </div>
      </div>

      <section
        className="rounded-xl border border-[var(--accent)]/45 bg-[var(--accent-dim)]/20 px-4 py-3.5"
        data-detected-setup
      >
        <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
          Detected
        </div>
        <div className="mt-1 text-xl font-semibold tracking-tight text-[var(--text)]">
          {detectedBrowser.label}
          <span className="text-[var(--muted)] font-medium"> · </span>
          {detectedOs.label}
        </div>
        <p className="m-0 mt-1 text-[12px] text-[var(--muted)]">
          {viewingDetected
            ? 'Showing troubleshooting for this browser and system.'
            : `Now showing ${selectedBrowser.label} on ${shownOs === 'windows' ? 'Windows' : shownOs === 'mac' ? 'macOS' : shownOs === 'linux' ? 'Linux' : 'this device'}.`}
        </p>
      </section>

      <div className="flex flex-col gap-2.5">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)] mb-1.5">
            Browser
          </div>
          <div className="flex flex-wrap gap-1.5" data-trouble-browser-picker>
            {TROUBLE_BROWSER_CHOICES.map((b) => (
              <button
                key={b.kind}
                type="button"
                onClick={() => {
                  setBrowserKind(b.kind);
                  props.onSection('browsers');
                }}
                className={[
                  'rounded-full px-3.5 py-1.5 text-[13px] font-medium border',
                  browserKind === b.kind
                    ? 'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--text)]'
                    : 'border-[var(--border)] bg-[var(--bg-panel)] text-[var(--muted)] hover:text-[var(--text)]',
                ].join(' ')}
                data-trouble-browser={b.kind}
              >
                {b.label}
                {b.kind === initialBrowser ? ' · yours' : ''}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)] mb-1.5">
            System
          </div>
          <div className="flex flex-wrap gap-1.5" data-trouble-os-picker>
            {TROUBLE_OS_CHOICES.map((o) => (
              <button
                key={o.kind}
                type="button"
                onClick={() => {
                  setOsKind(o.kind);
                  props.onSection(o.kind === 'windows' ? 'windows' : 'overview');
                }}
                className={[
                  'rounded-full px-3.5 py-1.5 text-[13px] font-medium border',
                  shownOs === o.kind
                    ? 'border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--text)]'
                    : 'border-[var(--border)] bg-[var(--bg-panel)] text-[var(--muted)] hover:text-[var(--text)]',
                ].join(' ')}
                data-trouble-os={o.kind}
              >
                {o.label}
                {o.kind === detectedOs.kind ? ' · yours' : ''}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section
        className="rounded-xl border border-[var(--border)] bg-[var(--bg-panel)] p-4 space-y-3"
        data-trouble-browser-section={browserKind}
      >
        <h3 className="m-0 text-base font-medium">
          {selectedBrowser.label} troubleshooting
        </h3>
        <ol className="m-0 pl-5 text-sm leading-7 text-[var(--text)]">
          {steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        {(browserKind === 'chrome' || browserKind === 'edge' || browserKind === 'brave') && (
          <p className="m-0 text-[13px] text-[var(--muted)] leading-relaxed">
            Prefer Mic / loopback (VB-Cable or Stereo Mix) when window share cannot hear desktop
            ABI. Exclusive mode is a Windows device setting — not the site’s microphone Allow prompt.
          </p>
        )}
      </section>

      <section
        id="trouble-os-steps"
        className="rounded-xl border border-[var(--border)] bg-[var(--bg-panel)] p-4 space-y-3"
        data-trouble-os-section={shownOs}
      >
        {shownOs === 'windows' ? (
          <>
            <h3 className="m-0 text-base font-medium">Disable exclusive control (Windows)</h3>
            <ol className="m-0 pl-5 text-sm leading-7 text-[var(--text)]">
              <li>
                Win+R → type <code className="code-chip">mmsys.cpl</code> → Enter
              </li>
              <li>Playback → right-click your default device → Properties → Advanced</li>
              <li>
                Uncheck “Allow applications to take exclusive control of this device” → Apply → OK
              </li>
              <li>Repeat under Recording for the default recording device</li>
            </ol>
            <h3 className="m-0 text-base font-medium">Mic / loopback (recommended for ABI)</h3>
            <Info title="VB-Audio Cable (recommended)">
              Install VB-Cable (or VoiceMeeter). Set Cable Input as Windows default playback (or
              route ABI there). In Chrome pick “CABLE Output” as the input. Chrome Tab share cannot
              hear desktop ABI.
            </Info>
            <Info title="Stereo Mix">
              mmsys.cpl → Recording → right-click empty area → Show Disabled Devices → enable Stereo
              Mix → set as Default. Pick Stereo Mix in the app.
            </Info>
            <Primary onClick={props.onMicFallback}>Open Mic / loopback picker</Primary>
          </>
        ) : shownOs === 'mac' ? (
          <>
            <h3 className="m-0 text-base font-medium">macOS capture notes</h3>
            <ol className="m-0 pl-5 text-sm leading-7 text-[var(--text)]">
              <li>Use Chrome or Edge. Safari cannot reliably share game audio here.</li>
              <li>Allow Screen Recording for the browser in System Settings → Privacy & Security.</li>
              <li>Share the Arena Breakout: Infinite window and turn Share audio on.</li>
              <li>If the share is silent, use Manual Mode or a loopback device the browser can pick.</li>
            </ol>
          </>
        ) : (
          <>
            <h3 className="m-0 text-base font-medium">Linux capture notes</h3>
            <ol className="m-0 pl-5 text-sm leading-7 text-[var(--text)]">
              <li>Use Chrome or Edge for Automatic Mode.</li>
              <li>Share the game window and enable Share audio / system audio if offered.</li>
              <li>If the share is silent, pick a loopback / monitor source, or use Manual Mode.</li>
            </ol>
          </>
        )}
      </section>

      <section
        id="trouble-known-errors"
        className="space-y-2.5"
        data-known-errors
      >
        <h3 className="m-0 text-base font-medium">Known errors</h3>
        {KNOWN_ERRORS.map((e) => (
          <div
            key={e.id}
            className="rounded-[10px] border border-[var(--border)] bg-[var(--bg-panel)] p-3.5 space-y-1.5"
          >
            <div className="font-semibold text-sm">{e.title}</div>
            <p className="m-0 text-[13px] text-[var(--muted)] leading-snug">{e.summary}</p>
            <button
              type="button"
              onClick={() => {
                if (e.jump === 'windows') {
                  setOsKind('windows');
                  props.onSection('windows');
                } else if (e.jump === 'tools') {
                  props.onSection('tools');
                } else {
                  setBrowserKind('firefox');
                  props.onSection('browsers');
                }
              }}
              className="bg-transparent border-none text-[var(--accent)] text-xs font-semibold p-0 cursor-pointer"
            >
              Show the fix →
            </button>
          </div>
        ))}
      </section>

      <section
        id="trouble-tools"
        className="rounded-xl border border-[var(--border)] bg-[var(--bg-panel)] p-4 space-y-3.5"
        data-trouble-tools
      >
        <h3 className="m-0 text-base font-medium">Verify / Self-test</h3>
        <p className="m-0 text-sm text-[var(--muted)]">
          Verify Audio checks that the browser can hear a path. Self-test runs known clips.
          Start/Stop listening matches the Auto listen control.
        </p>
        <div className="flex flex-wrap gap-2">
          <Primary onClick={props.onVerify}>Verify Audio</Primary>
          <Outline onClick={props.onSelftest}>Self-test</Outline>
          <Outline
            onClick={() =>
              props.capturing ? props.onStopListening() : props.onStartListening()
            }
          >
            {props.capturing ? 'Stop listening' : 'Start listening'}
          </Outline>
          <Outline onClick={props.onMicFallback}>Mic / loopback</Outline>
        </div>
        <Info title="After Verify">
          When you drag cargo in-raid, the meter (or Live Listening) should spike. Silence before
          Field Merchant is normal.
        </Info>
        <p className="m-0 text-[12px] text-[var(--muted)] leading-relaxed">
          Switched headphones ↔ speakers and capture died? That often ends the audio track (G560 /
          exclusive mode). Use Retest or Mic / loopback.
        </p>
      </section>
    </div>
  );
}

function Info(props: { title: string; children: string }) {
  return (
    <div className="rounded-[10px] border border-[var(--border)] bg-[var(--bg-elevated)] p-3">
      <div className="font-semibold text-[13px] mb-1">{props.title}</div>
      <p className="m-0 text-[13px] text-[var(--muted)] leading-snug">{props.children}</p>
    </div>
  );
}

function Primary(props: { children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      className="rounded-lg px-3.5 py-2 text-xs font-semibold bg-[var(--accent)] text-[#041412] hover:brightness-110"
    >
      {props.children}
    </button>
  );
}

function Outline(props: { children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      className="rounded-lg px-3.5 py-2 text-xs font-medium border border-[var(--border)] text-[var(--text)] hover:border-[var(--accent)]"
    >
      {props.children}
    </button>
  );
}
