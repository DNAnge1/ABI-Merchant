import type { SensitivityLevel } from '../utils/sensitivity';
import { RecommendedAudioSettings } from './RecommendedAudioSettings';
import { StepRow, type WizardStep } from './StepRow';
export type AutoSettings = {
  soundAlerts: boolean;
  useTts: boolean;
  sensitivity: SensitivityLevel;
  hideImages: boolean;
  focusGuard: boolean;
  /** Progressive disclosure: show Calibration / Confusion panel on Start Scan. */
  calibrationDebug: boolean;
  /**
   * Advanced Troubleshoot dry-run — field testing without wasting raids.
   * Not Suggested Settings. Continuous session WAV + hard-reject best-guess HUD.
   */
  troubleshootMode: boolean;
  /**
   * Optional pickup size scan. Off by default. Under development —
   * guesses are suggestions only and never auto-filter the pool.
   */
  sizeScan: boolean;
};

type SettingDef = {
  id: keyof AutoSettings;
  label: string;
  definition: string;
  recommended?: boolean;
};

const SETTINGS: SettingDef[] = [
  {
    id: 'focusGuard',
    label: 'Ignore Alt+Tab focus noise',
    definition:
      'Clicking this app can steal focus from the game. When on, short focus-switch clicks are less likely to false-trigger a lock. Leave this on for one-screen play.',
    recommended: true,
  },
  {
    id: 'sensitivity',
    label: 'Match sensitivity (Med)',
    definition:
      'How closely a field click must match a known pickup before the group locks. Med is recommended for Field Merchant.',
    recommended: true,
  },
  {
    id: 'soundAlerts',
    label: 'Alert on lock',
    definition: 'Plays a short cue when a group locks so you can keep eyes on the game.',
    recommended: true,
  },
  {
    id: 'useTts',
    label: 'Speak group on lock',
    definition: 'Optional TTS of the locked group number after the alert cue.',
  },
  {
    id: 'hideImages',
    label: 'Hide cargo images',
    definition:
      'Images show by default in results. Turn this on only if you want a compact text-only feed.',
  },
  {
    id: 'calibrationDebug',
    label: 'Advanced · live onset log',
    definition:
      'Optional power-user logger on Start Scan (Actual Sound ID → Start Moving → Copy Debug JSON). Everyday misses: after Stop, use Report issue — no need for this panel.',
  },
  {
    id: 'troubleshootMode',
    label: 'Troubleshoot mode (dry-run)',
    definition:
      'Field testing without wasting raids. Always shows best-guess top IDs + confidence (even hard-reject / below lock). Keeps one continuous session WAV across soft stop / Next item. Not the default player path.',
  },
  {
    id: 'sizeScan',
    label: 'Size scan (under development)',
    definition:
      'Off by default. When on, a pickup screenshot from the share video guesses item size. The guess is only a suggestion — it does not change size pills or the item pool until you apply it. Mic/loopback and black fullscreen shares skip the scan and leave size on Any.',
  },
];

export function AutoWizard(props: {
  step: WizardStep;
  settings: AutoSettings;
  onJump: (step: WizardStep) => void;
  onBack: () => void;
  onChangeSettings: (patch: Partial<AutoSettings>) => void;
  onNext: () => void;
}) {
  const backLabel = props.step === 'settings' ? '← Start over' : '← Settings';

  return (
    <div className="max-w-[760px] mx-auto flex flex-col gap-5">
      <div className="space-y-1.5">
        <h2 className="m-0 text-2xl font-medium tracking-tight">Automatic setup</h2>
        <p className="m-0 text-sm text-[var(--muted)] leading-relaxed">
          One-click suggested settings — Advanced is optional. One screen? Leave focus guard on.
        </p>
      </div>

      <StepRow
        step={props.step}
        onJump={props.onJump}
        onBack={props.onBack}
        backLabel={backLabel}
      />

      {props.step === 'settings' && (
        <div className="flex flex-col gap-3.5">
          <h3 className="m-0 text-lg font-medium">Settings</h3>
          <p className="m-0 text-sm text-[var(--muted)] leading-relaxed">
            One click applies recommended defaults. Open Advanced only if you need to tweak.
          </p>

          <RecommendedAudioSettings />

          <button
            type="button"
            onClick={() => {
              applySuggestedSettings(props.onChangeSettings);
              props.onNext();
            }}
            className="w-full sm:w-auto rounded-lg px-4 py-3 text-sm font-semibold bg-[var(--accent)] text-[#041412] hover:brightness-110 text-left sm:text-center"
          >
            Use Suggested Settings
            <span className="block sm:inline sm:before:content-['_·_'] mt-0.5 sm:mt-0 text-[12px] font-medium opacity-80">
              Focus guard · Med sensitivity · lock alerts
            </span>
          </button>

          <details className="rounded-xl border border-[var(--border)] bg-[var(--bg-panel)] px-4 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-[var(--text)]">
              Advanced Settings ▾
            </summary>
            <div className="mt-3 flex flex-col gap-2.5">
              {SETTINGS.map((s) => {
                const checked = settingChecked(s.id, props.settings);
                return (
                  <SettingRow
                    key={s.id}
                    setting={s}
                    checked={checked}
                    onChange={() => toggleSetting(s, props.settings, props.onChangeSettings)}
                  />
                );
              })}
            </div>
            <div className="mt-3">
              <button
                type="button"
                onClick={props.onNext}
                className="rounded-lg px-4 py-2 text-sm font-semibold border border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent-dim)]/20"
              >
                Next with current settings
              </button>
            </div>
          </details>
        </div>
      )}
    </div>
  );
}

function applySuggestedSettings(onChange: (patch: Partial<AutoSettings>) => void) {
  onChange({
    sensitivity: 'med',
    soundAlerts: true,
    useTts: false,
    hideImages: false,
    focusGuard: true,
    // Suggested path is normal play. Troubleshoot stays off unless Advanced turns it on.
    troubleshootMode: false,
    sizeScan: false,
  });
}

function settingChecked(id: SettingDef['id'], settings: AutoSettings): boolean {
  if (id === 'sensitivity') return settings.sensitivity === 'med';
  return Boolean(settings[id]);
}

function toggleSetting(
  s: SettingDef,
  settings: AutoSettings,
  onChange: (patch: Partial<AutoSettings>) => void,
) {
  if (s.id === 'sensitivity') {
    onChange({ sensitivity: settings.sensitivity === 'med' ? 'high' : 'med' });
    return;
  }
  if (s.id === 'soundAlerts') {
    onChange({ soundAlerts: !settings.soundAlerts });
    return;
  }
  if (s.id === 'useTts') {
    onChange({ useTts: !settings.useTts });
    return;
  }
  if (s.id === 'hideImages') {
    onChange({ hideImages: !settings.hideImages });
    return;
  }
  if (s.id === 'focusGuard') {
    onChange({ focusGuard: !settings.focusGuard });
    return;
  }
  if (s.id === 'calibrationDebug') {
    onChange({ calibrationDebug: !settings.calibrationDebug });
    return;
  }
  if (s.id === 'troubleshootMode') {
    onChange({ troubleshootMode: !settings.troubleshootMode });
    return;
  }
  if (s.id === 'sizeScan') {
    onChange({ sizeScan: !settings.sizeScan });
  }
}

function SettingRow(props: {
  setting: SettingDef;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="rounded-[10px] border border-[var(--border)] bg-[var(--bg-panel)] px-4 py-3.5">
      <div className="flex gap-3 items-start justify-between">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-sm">{props.setting.label}</span>
            {props.setting.recommended && (
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[#041412] bg-[var(--accent)] px-1.5 py-0.5 rounded">
                Recommended
              </span>
            )}
          </div>
          <p className="m-0 text-[13px] text-[var(--muted)] leading-snug">
            {props.setting.definition}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={props.checked}
          onClick={props.onChange}
          className={[
            'w-10 h-[22px] rounded-full p-0.5 shrink-0 border-0 cursor-pointer',
            props.checked ? 'bg-[var(--accent)]' : 'bg-[var(--border)]',
          ].join(' ')}
        >
          <span
            className={[
              'block w-[18px] h-[18px] rounded-full transition-transform',
              props.checked
                ? 'translate-x-[18px] bg-[#041412]'
                : 'translate-x-0 bg-[var(--muted)]',
            ].join(' ')}
          />
        </button>
      </div>
    </div>
  );
}
