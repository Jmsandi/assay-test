import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  CreditCard,
  ScanFace,
  Sparkles,
} from 'lucide-react';
import type { CreatedSession, OnboardingUser } from '../api/types';
import type { AssayCaptureEventType } from '../vite-env';

interface VerifyScreenProps {
  user: OnboardingUser;
  created: CreatedSession;
  onBack: () => void;
  onCompleted: () => void;
}

export function VerifyScreen({
  user,
  created,
  onBack,
  onCompleted,
}: VerifyScreenProps) {
  const [captureEvent, setCaptureEvent] =
    useState<AssayCaptureEventType | null>(null);
  const [launchError, setLaunchError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const handleRef = useRef<{ close(): void } | null>(null);

  const initials =
    `${user.firstName[0] || ''}${user.surname[0] || ''}`.toUpperCase();

  const copySessionId = () => {
    navigator.clipboard?.writeText(created.session.id).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const launchAssayCapture = () => {
    if (!created.capture_url) {
      setLaunchError(
        'Assay did not return a capture_url for this session. Check that hosted capture is enabled for your partner account.'
      );
      return;
    }

    setLaunchError(null);
    setCaptureEvent(null);

    if (window.Assay?.open) {
      try {
        handleRef.current = window.Assay.open({
          captureUrl: created.capture_url,
          mode: 'auto',
          onEvent(event) {
            setCaptureEvent(event.type);
            if (event.type === 'completed') {
              onCompleted();
            }
          },
        });
        return;
      } catch (err) {
        setLaunchError(
          err instanceof Error
            ? err.message
            : 'Unable to open Assay Capture UI.'
        );
        return;
      }
    }

    window.location.assign(created.capture_url);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            handleRef.current?.close();
            onBack();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-slate-300 hover:text-white transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>

        <button
          type="button"
          onClick={copySessionId}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-slate-400 hover:text-slate-200 transition"
        >
          {created.session.id.slice(0, 14)}…
          {copied ? (
            <Check className="w-3 h-3 text-emerald-400" />
          ) : (
            <Copy className="w-3 h-3" />
          )}
        </button>
      </div>

      {/* Applicant Banner */}
      <div className="rounded-3xl bg-white/[0.03] border border-white/[0.08] p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400/25 to-sky-400/25 border border-emerald-400/30 flex items-center justify-center text-sm font-bold text-emerald-200">
            {initials || 'LP'}
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Applicant</div>
            <div className="text-sm font-semibold text-white">
              {user.firstName} {user.surname}
            </div>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-[11px] font-medium text-sky-300">
          Attempt {created.session.attempt}
        </span>
      </div>

      {/* Main Capture Card */}
      <div className="rounded-3xl bg-white/[0.03] backdrop-blur-md border border-white/[0.08] p-5 sm:p-6 space-y-5 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400/20 to-sky-400/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">
              Ready for Identity Check
            </h2>
            <p className="text-xs text-slate-400">
              Takes less than 45 seconds via Assay Capture
            </p>
          </div>
        </div>

        <div className="space-y-2.5 rounded-2xl bg-[#070B14]/70 border border-white/[0.06] p-3.5">
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <CreditCard className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Capture front &amp; back of your National ID</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <ScanFace className="w-4 h-4 text-sky-400 shrink-0" />
            <span>Complete a quick live selfie head-turn check</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Instant verification decision &amp; wallet unlock</span>
          </div>
        </div>

        {captureEvent && captureEvent !== 'completed' && (
          <div className="flex items-start gap-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-3 text-xs text-amber-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Capture window reported <strong>{captureEvent}</strong>. Reopen
              Assay Capture UI below or check your session status.
            </span>
          </div>
        )}

        {launchError && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-3 text-xs text-rose-200"
          >
            {launchError}
          </div>
        )}

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={launchAssayCapture}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 active:scale-[0.99] text-slate-950 font-semibold text-base shadow-lg shadow-emerald-500/25 transition"
          >
            Open Assay Capture UI
            <ExternalLink className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onCompleted}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-200 font-medium text-xs transition"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Already finished? Check Verification Status
          </button>
        </div>
      </div>
    </div>
  );
}
