import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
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
  const handleRef = useRef<{ close(): void } | null>(null);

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

    // Fallback if assay.js script was not loaded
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
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <span className="text-[11px] font-mono text-slate-500">
          {created.session.id.slice(0, 16)}...
        </span>
      </div>

      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 px-4 py-3 flex items-center justify-between">
        <div>
          <div className="text-xs text-slate-400">Applicant</div>
          <div className="text-sm font-semibold text-white">
            {user.firstName} {user.surname}
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-[11px] font-medium text-sky-300">
          Attempt {created.session.attempt}
        </span>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <ShieldCheck className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-white">
            Verify with Assay Capture
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Tap below to open the secure Assay Capture UI to scan your National
            ID and complete your live selfie check.
          </p>
        </div>

        {captureEvent && captureEvent !== 'completed' && (
          <div className="flex items-start gap-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-3 text-xs text-amber-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Capture window reported <strong>{captureEvent}</strong>. You can
              reopen the Assay Capture UI or check your session status below.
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

        <button
          type="button"
          onClick={launchAssayCapture}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-semibold text-base shadow-lg shadow-emerald-500/20 transition"
        >
          Open Assay Capture UI
          <ExternalLink className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onCompleted}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs transition"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          Already finished? Check Verification Status
        </button>
      </div>
    </div>
  );
}
