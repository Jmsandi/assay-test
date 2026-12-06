import { useEffect } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  RefreshCw,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import type { OnboardingUser, Session } from '../api/types';

interface ResultScreenProps {
  user: OnboardingUser;
  session: Session;
  polling: boolean;
  error: string | null;
  onRefresh: () => void;
  onOpenWallet: () => void;
  onRestart: () => void;
}

export function ResultScreen({
  user,
  session,
  polling,
  error,
  onRefresh,
  onOpenWallet,
  onRestart,
}: ResultScreenProps) {
  const isTerminal =
    session.status === 'decided' ||
    session.status === 'expired' ||
    session.status === 'abandoned';

  useEffect(() => {
    if (isTerminal) return;
    const timer = setInterval(() => {
      onRefresh();
    }, 2000);
    return () => clearInterval(timer);
  }, [isTerminal, onRefresh]);

  const renderBadge = () => {
    if (!isTerminal) {
      return (
        <div className="w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
          <Clock className="w-7 h-7 animate-pulse" />
        </div>
      );
    }
    switch (session.decision) {
      case 'approve':
        return (
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-7 h-7" />
          </div>
        );
      case 'retake':
      case 'review':
        return (
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <AlertTriangle className="w-7 h-7" />
          </div>
        );
      default:
        return (
          <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <XCircle className="w-7 h-7" />
          </div>
        );
    }
  };

  const headline = !isTerminal
    ? 'Verifying your identity...'
    : session.decision === 'approve'
      ? `Welcome, ${user.firstName}!`
      : session.decision === 'retake'
        ? 'Photo retake requested'
        : session.decision === 'review'
          ? 'Under manual review'
          : 'Verification unsuccessful';

  const description = !isTerminal
    ? 'Assay is analyzing your document, face match, and liveness signals.'
    : session.decision === 'approve'
      ? 'Your identity is verified. Your LeonePay Tier 1 wallet is ready.'
      : session.decision === 'retake'
        ? 'One or more photos need to be captured again.'
        : session.decision === 'review'
          ? 'Your session has been routed for review.'
          : 'This verification attempt could not be approved.';

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          {renderBadge()}
          <button
            type="button"
            onClick={onRefresh}
            disabled={polling}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${polling ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white">{headline}</h2>
          <p className="text-sm text-slate-400 mt-1">{description}</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-2xl bg-slate-950 border border-slate-800 p-3">
            <div className="text-slate-500">Status</div>
            <div className="text-slate-100 font-semibold mt-0.5 capitalize">
              {session.status}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-950 border border-slate-800 p-3">
            <div className="text-slate-500">Decision</div>
            <div className="text-slate-100 font-semibold mt-0.5 capitalize">
              {session.decision || 'Pending'}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-950 border border-slate-800 p-3">
            <div className="text-slate-500">Risk Score</div>
            <div className="text-slate-100 font-semibold mt-0.5">
              {session.risk_score} / 100
            </div>
          </div>
          <div className="rounded-2xl bg-slate-950 border border-slate-800 p-3">
            <div className="text-slate-500">Assurance</div>
            <div className="text-slate-100 font-semibold mt-0.5">
              {session.assurance || '—'}
            </div>
          </div>
        </div>

        {session.reasons.length > 0 && (
          <div className="rounded-2xl bg-slate-950 border border-slate-800 p-3.5">
            <div className="text-xs text-slate-400 mb-2">Reason Codes</div>
            <div className="flex flex-wrap gap-1.5">
              {session.reasons.map((r) => (
                <span
                  key={r}
                  className="px-2 py-0.5 rounded-lg bg-slate-800 text-[11px] font-mono text-slate-200"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-200"
          >
            {error}
          </div>
        )}
      </div>

      {session.decision === 'approve' ? (
        <button
          type="button"
          onClick={onOpenWallet}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-base transition"
        >
          Open LeonePay Wallet
          <ArrowRight className="w-5 h-5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onRestart}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition"
        >
          <RotateCcw className="w-4 h-4" />
          Start New Verification
        </button>
      )}
    </div>
  );
}
