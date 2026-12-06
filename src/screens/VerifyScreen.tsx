import { useState } from 'react';
import {
  ExternalLink,
  Camera,
  CheckCircle2,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import type { CreatedSession, OnboardingUser } from '../api/types';
import { CameraCapture } from '../components/CameraCapture';

interface VerifyScreenProps {
  user: OnboardingUser;
  created: CreatedSession;
  submitting: boolean;
  error: string | null;
  onBack: () => void;
  onSubmitInApp: (front: Blob, back: Blob, selfie: Blob) => Promise<void>;
  onCheckStatus: () => void;
}

type CaptureStep = 'choose' | 'front' | 'back' | 'selfie' | 'review';

export function VerifyScreen({
  user,
  created,
  submitting,
  error,
  onBack,
  onSubmitInApp,
  onCheckStatus,
}: VerifyScreenProps) {
  const hasHostedUrl = Boolean(created.capture_url);
  const [step, setStep] = useState<CaptureStep>(hasHostedUrl ? 'choose' : 'front');

  const [front, setFront] = useState<{ blob: Blob; url: string } | null>(null);
  const [back, setBack] = useState<{ blob: Blob; url: string } | null>(null);
  const [selfie, setSelfie] = useState<{ blob: Blob; url: string } | null>(null);

  const handleHostedOpen = () => {
    if (!created.capture_url) return;
    window.open(created.capture_url, '_blank', 'noopener,noreferrer');
    onCheckStatus();
  };

  const handleFinalSubmit = async () => {
    if (!front || !back || !selfie) return;
    await onSubmitInApp(front.blob, back.blob, selfie.blob);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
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
          <div className="text-xs text-slate-400">Verifying applicant</div>
          <div className="text-sm font-semibold text-white">
            {user.firstName} {user.surname}
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-[11px] font-medium text-sky-300">
          Attempt {created.session.attempt}
        </span>
      </div>

      {step === 'choose' && hasHostedUrl && (
        <div className="space-y-3">
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Complete Identity Check
              </h2>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Assay returned a hosted capture link for this session. Launch it
                below or test with the built-in camera flow.
              </p>
            </div>

            <button
              type="button"
              onClick={handleHostedOpen}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition"
            >
              Launch Assay Hosted Capture
              <ExternalLink className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setStep('front')}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition"
            >
              <Camera className="w-4 h-4" />
              Use In-App Camera Capture
            </button>
          </div>

          <button
            type="button"
            onClick={onCheckStatus}
            className="w-full py-3 rounded-2xl border border-slate-800 text-xs font-medium text-slate-300 hover:text-white"
          >
            Already completed capture? Check Session Status
          </button>
        </div>
      )}

      {step !== 'choose' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {(['front', 'back', 'selfie', 'review'] as const).map((s, idx) => {
              const stepOrder = ['front', 'back', 'selfie', 'review'];
              const activeIdx = stepOrder.indexOf(step);
              const done = idx < activeIdx;
              const current = idx === activeIdx;
              return (
                <div
                  key={s}
                  className={`h-1.5 flex-1 rounded-full transition ${
                    done
                      ? 'bg-emerald-500'
                      : current
                        ? 'bg-sky-400'
                        : 'bg-slate-800'
                  }`}
                />
              );
            })}
          </div>

          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-4 sm:p-5">
            {step === 'front' && (
              <CameraCapture
                title="1. National ID — Front"
                subtitle="Place the front of your ID inside the frame in good lighting."
                facingMode="environment"
                onCapture={(blob, url) => {
                  setFront({ blob, url });
                  setStep('back');
                }}
              />
            )}

            {step === 'back' && (
              <CameraCapture
                title="2. National ID — Back"
                subtitle="Flip your ID over and capture the back clearly."
                facingMode="environment"
                onCapture={(blob, url) => {
                  setBack({ blob, url });
                  setStep('selfie');
                }}
              />
            )}

            {step === 'selfie' && (
              <CameraCapture
                title="3. Live Selfie"
                subtitle="Look straight at the camera with your face centered."
                facingMode="user"
                aspectClass="aspect-[4/5]"
                onCapture={(blob, url) => {
                  setSelfie({ blob, url });
                  setStep('review');
                }}
              />
            )}

            {step === 'review' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Ready to submit
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    By submitting, you consent to Assay processing your ID and
                    selfie for identity verification.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'ID Front', url: front?.url },
                    { label: 'ID Back', url: back?.url },
                    { label: 'Selfie', url: selfie?.url },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800"
                    >
                      {item.url && (
                        <img
                          src={item.url}
                          alt={item.label}
                          className="w-full aspect-square object-cover"
                        />
                      )}
                      <div className="px-2 py-1 text-[10px] text-slate-300 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-200"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setStep('front')}
                    className="py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition"
                  >
                    Redo Photos
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleFinalSubmit}
                    className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Submit & Verify'
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
