import { useEffect } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  RefreshCw,
  ArrowRight,
  RotateCcw,
  Shield,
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

  const riskPercent = Math.min(100, Math.max(0, session.risk_score));
  const riskBarColor =
    riskPercent < 30
      ? 'bg-emerald-400'
      : riskPercent < 65
        ? 'bg-amber-400'
        : 'bg-rose-400';

  const renderBadge = () => {
    if (!isTerminal) {
      return (
        <div className="relative w-14 h-14 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
          <Clock className="w-7 h-7 animate-pulse" />
        </div>
      );
    }
    switch (session.decision) {
      case 'approve':
        return (
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/15">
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
    ? 'Verifying your identity…'
    : session.decision === 'approve'
      ? `Approved, ${user.firstName}!`
      : session.decision === 'retake'
        ? 'Photo retake requested'
        : session.decision === 'review'
          ? 'Under manual review'
          : 'Verification unsuccessful';

  const description = !isTerminal
    ? 'Assay is analyzing your document, face match, and liveness signals.'
    : session.decision === 'approve'
      ? 'Your identity check passed. Your LeonePay Tier 1 wallet is ready.'
      : session.decision === 'retake'
        ? 'One or more photos need to be captured again.'
        : session.decision === 'review'
          ? 'Your session has been routed for manual review.'
          : 'This verification attempt could not be approved.';

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-white/[0.03] backdrop-blur-md border border-white/[0.08] p-5 sm:p-6 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          {renderBadge()}
          <button
            type="button"
            onClick={onRefresh}
            disabled={polling}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-slate-300 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${polling ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div>
          <h2 className="text-xl font-bold tracking-tight text-white">
            {headline}
          </h2>
          <p className="text-sm text-slate-400 mt-1 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Risk Score Gauge */}
        <div className="rounded-2xl bg-[#070B14]/75 border border-white/[0.06] p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-slate-500" />
              Assay Risk Score
            </span>
            <span className="font-semibold tabular-nums text-white">
              {session.risk_score} / 100
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${riskBarColor}`}
              style={{ width: `${Math.max(4, riskPercent)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-2xl bg-[#070B14]/75 border border-white/[0.06] p-3">
            <div className="text-[11px] text-slate-500">Status</div>
            <div className="text-slate-100 font-semibold mt-0.5 capitalize truncate">
              {session.status}
            </div>
          </div>
          <div className="rounded-2xl bg-[#070B14]/75 border border-white/[0.06] p-3">
            <div className="text-[11px] text-slate-500">Decision</div>
            <div className="text-slate-100 font-semibold mt-0.5 capitalize truncate">
              {session.decision || 'Pending'}
            </div>
          </div>
          <div className="rounded-2xl bg-[#070B14]/75 border border-white/[0.06] p-3">
            <div className="text-[11px] text-slate-500">Assurance</div>
            <div className="text-slate-100 font-semibold mt-0.5 truncate">
              {session.assurance || '—'}
            </div>
          </div>
        </div>

        {session.reasons.length > 0 && (
          <div className="rounded-2xl bg-[#070B14]/75 border border-white/[0.06] p-3.5">
            <div className="text-[11px] text-slate-400 mb-2">Reason Codes</div>
            <div className="flex flex-wrap gap-1.5">
              {session.reasons.map((r) => (
                <span
                  key={r}
                  className="px-2 py-0.5 rounded-lg bg-white/[0.06] border border-white/[0.08] text-[11px] font-mono text-slate-200"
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
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 text-slate-950 font-semibold text-base shadow-lg shadow-emerald-500/25 transition"
        >
          Open LeonePay Wallet
          <ArrowRight className="w-5 h-5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onRestart}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-slate-200 font-medium text-sm transition"
        >
          <RotateCcw className="w-4 h-4" />
          Start New Verification
        </button>
      )}
    </div>
  );
}
