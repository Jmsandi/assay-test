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
      ? 'bg-[#16a34a]'
      : riskPercent < 65
        ? 'bg-[#f39a3d]'
        : 'bg-[#ef4444]';

  const renderBadge = () => {
    if (!isTerminal) {
      return (
        <div className="w-12 h-12 rounded-[14px] bg-[#cfe0ff] text-[#1f5cff] flex items-center justify-center">
          <Clock className="w-6 h-6 animate-pulse" />
        </div>
      );
    }
    switch (session.decision) {
      case 'approve':
        return (
          <div className="w-12 h-12 rounded-[14px] bg-[#9fdcae]/50 text-[#16a34a] flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        );
      case 'retake':
      case 'review':
        return (
          <div className="w-12 h-12 rounded-[14px] bg-[#fde4c8] text-[#d97706] flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
        );
      default:
        return (
          <div className="w-12 h-12 rounded-[14px] bg-[#ef4444]/15 text-[#ef4444] flex items-center justify-center">
            <XCircle className="w-6 h-6" />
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
    <div className="space-y-4">
      <div className="assay-card p-5 space-y-5">
        <div className="flex items-start justify-between gap-4">
          {renderBadge()}
          <button
            type="button"
            onClick={onRefresh}
            disabled={polling}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 assay-btn-plain text-xs font-medium"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${polling ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#0d0d0f]">
            {headline}
          </h2>
          <p className="text-xs text-[#8b8b92] mt-1 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Risk Score Gauge */}
        <div className="rounded-[14px] assay-sunken p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#2b2b30] font-medium flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#8b8b92]" />
              Assay Risk Score
            </span>
            <span className="font-semibold tabular-nums text-[#0d0d0f]">
              {session.risk_score} / 100
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-white overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${riskBarColor}`}
              style={{ width: `${Math.max(4, riskPercent)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-[14px] assay-sunken p-3">
            <div className="text-[11px] text-[#8b8b92]">Status</div>
            <div className="text-[#0d0d0f] font-semibold mt-0.5 capitalize truncate">
              {session.status}
            </div>
          </div>
          <div className="rounded-[14px] assay-sunken p-3">
            <div className="text-[11px] text-[#8b8b92]">Decision</div>
            <div className="text-[#0d0d0f] font-semibold mt-0.5 capitalize truncate">
              {session.decision || 'Pending'}
            </div>
          </div>
          <div className="rounded-[14px] assay-sunken p-3">
            <div className="text-[11px] text-[#8b8b92]">Assurance</div>
            <div className="text-[#0d0d0f] font-semibold mt-0.5 truncate">
              {session.assurance || '—'}
            </div>
          </div>
        </div>

        {session.reasons.length > 0 && (
          <div className="rounded-[14px] assay-sunken p-3.5">
            <div className="text-[11px] text-[#8b8b92] mb-2">Reason Codes</div>
            <div className="flex flex-wrap gap-1.5">
              {session.reasons.map((r) => (
                <span
                  key={r}
                  className="px-2 py-0.5 rounded-md bg-white text-[11px] font-mono text-[#2b2b30] shadow-xs"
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
            className="rounded-[14px] bg-[#ef4444]/10 border border-[#ef4444]/25 px-3.5 py-2.5 text-xs text-[#b91c1c]"
          >
            {error}
          </div>
        )}
      </div>

      {session.decision === 'approve' ? (
        <button
          type="button"
          onClick={onOpenWallet}
          className="w-full flex items-center justify-center gap-2 py-3.5 assay-btn-primary text-sm font-medium"
        >
          Open LeonePay Wallet
          <ArrowRight className="w-4 h-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onRestart}
          className="w-full flex items-center justify-center gap-2 py-3.5 assay-btn-plain text-sm font-medium"
        >
          <RotateCcw className="w-4 h-4" />
          Start New Verification
        </button>
      )}
    </div>
  );
}
