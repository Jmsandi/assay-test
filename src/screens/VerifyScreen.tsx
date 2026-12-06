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
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            handleRef.current?.close();
            onBack();
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 assay-btn-plain text-xs font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>

        <button
          type="button"
          onClick={copySessionId}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full assay-raised text-[11px] font-mono text-[#2b2b30]"
        >
          {created.session.id.slice(0, 14)}…
          {copied ? (
            <Check className="w-3 h-3 text-[#16a34a]" />
          ) : (
            <Copy className="w-3 h-3 text-[#8b8b92]" />
          )}
        </button>
      </div>

      {/* Applicant Card */}
      <div className="assay-card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#0d0d0f] text-white flex items-center justify-center text-xs font-semibold">
            {initials || 'LP'}
          </div>
          <div>
            <div className="text-[11px] text-[#8b8b92]">Applicant</div>
            <div className="text-sm font-semibold text-[#0d0d0f]">
              {user.firstName} {user.surname}
            </div>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#cfe0ff] text-[#1238d6] text-[11px] font-semibold">
          Attempt {created.session.attempt}
        </span>
      </div>

      {/* Main Capture Card */}
      <div className="assay-card p-5 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-[14px] bg-[#9fdcae]/45 text-[#16a34a] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#0d0d0f]">
              Ready for Identity Check
            </h2>
            <p className="text-xs text-[#8b8b92]">
              Takes under 45 seconds via Assay Capture UI
            </p>
          </div>
        </div>

        <div className="space-y-2.5 rounded-[14px] assay-sunken p-3.5">
          <div className="flex items-center gap-3 text-xs text-[#2b2b30] font-medium">
            <CreditCard className="w-4 h-4 text-[#16a34a] shrink-0" />
            <span>Capture front &amp; back of your National ID</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-[#2b2b30] font-medium">
            <ScanFace className="w-4 h-4 text-[#1f5cff] shrink-0" />
            <span>Complete a quick live selfie head-turn check</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-[#2b2b30] font-medium">
            <Sparkles className="w-4 h-4 text-[#f39a3d] shrink-0" />
            <span>Instant verification decision &amp; wallet unlock</span>
          </div>
        </div>

        {captureEvent && captureEvent !== 'completed' && (
          <div className="flex items-start gap-2.5 rounded-[14px] bg-[#fde4c8] px-3.5 py-3 text-xs text-[#9a3412]">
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
            className="rounded-[14px] bg-[#ef4444]/10 border border-[#ef4444]/25 px-3.5 py-3 text-xs text-[#b91c1c]"
          >
            {launchError}
          </div>
        )}

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={launchAssayCapture}
            className="w-full flex items-center justify-center gap-2 py-3.5 assay-btn-primary text-sm font-medium"
          >
            Open Assay Capture UI
            <ExternalLink className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onCompleted}
            className="w-full flex items-center justify-center gap-2 py-3 assay-btn-plain text-xs font-medium text-[#2b2b30]"
          >
            <CheckCircle2 className="w-4 h-4 text-[#16a34a]" />
            Already finished? Check Verification Status
          </button>
        </div>
      </div>
    </div>
  );
}
