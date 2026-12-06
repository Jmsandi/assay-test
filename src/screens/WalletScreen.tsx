import { useState } from 'react';
import {
  ArrowUpRight,
  ArrowDownLeft,
  ShieldCheck,
  RotateCcw,
  CreditCard,
  Receipt,
  Eye,
  EyeOff,
  CheckCircle2,
} from 'lucide-react';
import type { OnboardingUser, Session } from '../api/types';

interface WalletScreenProps {
  user: OnboardingUser;
  session: Session;
  onRestart: () => void;
}

export function WalletScreen({ user, session, onRestart }: WalletScreenProps) {
  const [hideBalance, setHideBalance] = useState(false);

  return (
    <div className="space-y-5">
      {/* Main Balance & Virtual Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500/20 via-[#0F1E2E] to-sky-500/15 border border-emerald-400/30 p-5 sm:p-6 space-y-5 shadow-2xl card-shine">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Account Holder
            </div>
            <div className="text-lg font-bold text-white mt-0.5">
              {user.firstName} {user.surname}
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-medium text-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            KYC Verified
          </span>
        </div>

        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Available Balance</span>
            <button
              type="button"
              onClick={() => setHideBalance((v) => !v)}
              aria-label={hideBalance ? 'Show balance' : 'Hide balance'}
              className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition"
            >
              {hideBalance ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <div className="text-3xl font-bold tracking-tight tabular-nums text-white mt-1">
            {hideBalance ? 'SLE ••••••' : 'SLE 0.00'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Tier 1 Wallet · •••• 4829 · Risk {session.risk_score}/100
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-4 gap-2 pt-1">
          {[
            { icon: ArrowUpRight, label: 'Send', color: 'text-emerald-400' },
            { icon: ArrowDownLeft, label: 'Top Up', color: 'text-sky-400' },
            { icon: Receipt, label: 'Bills', color: 'text-amber-400' },
            { icon: CreditCard, label: 'Card', color: 'text-purple-400' },
          ].map(({ icon: Icon, label, color }) => (
            <button
              key={label}
              type="button"
              className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-[#070B14]/70 border border-white/[0.08] hover:border-white/20 text-[11px] font-medium text-slate-200 transition active:scale-95"
            >
              <Icon className={`w-4 h-4 ${color}`} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Activity Feed */}
      <div className="rounded-3xl bg-white/[0.03] border border-white/[0.08] p-4 space-y-3">
        <div className="text-xs font-semibold text-slate-300">
          Verification &amp; Activity
        </div>
        <div className="flex items-center justify-between rounded-2xl bg-[#070B14]/70 border border-white/[0.06] p-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">
                Identity Verified via Assay
              </div>
              <div className="text-[11px] font-mono text-slate-500 truncate">
                {session.id}
              </div>
            </div>
          </div>
          <span className="text-[11px] font-medium text-emerald-400 shrink-0 ml-2">
            Tier 1
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onRestart}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-slate-200 font-medium text-sm transition"
      >
        <RotateCcw className="w-4 h-4" />
        Test Another Onboarding
      </button>
    </div>
  );
}
