import {
  ArrowUpRight,
  ArrowDownLeft,
  ShieldCheck,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import type { OnboardingUser, Session } from '../api/types';

interface WalletScreenProps {
  user: OnboardingUser;
  session: Session;
  onRestart: () => void;
}

export function WalletScreen({ user, session, onRestart }: WalletScreenProps) {
  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-br from-emerald-500/20 via-slate-900 to-sky-500/15 border border-emerald-500/30 p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400">Account Holder</div>
            <div className="text-lg font-bold text-white">
              {user.firstName} {user.surname}
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-[11px] font-medium text-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            KYC Verified
          </span>
        </div>

        <div>
          <div className="text-xs text-slate-400">Available Balance</div>
          <div className="text-3xl font-bold tracking-tight text-white mt-1">
            SLE 0.00
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Tier 1 Wallet · Risk Score {session.risk_score}/100
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 pt-1">
          <button
            type="button"
            className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs font-medium text-slate-200 hover:border-slate-700"
          >
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
            Send
          </button>
          <button
            type="button"
            className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs font-medium text-slate-200 hover:border-slate-700"
          >
            <ArrowDownLeft className="w-4 h-4 text-sky-400" />
            Top Up
          </button>
          <button
            type="button"
            className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs font-medium text-slate-200 hover:border-slate-700"
          >
            <Wallet className="w-4 h-4 text-amber-400" />
            Limits
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4 text-xs text-slate-400 space-y-1">
        <div className="font-medium text-slate-200">Session Reference</div>
        <div className="font-mono text-[11px] text-slate-400 break-all">
          {session.id}
        </div>
      </div>

      <button
        type="button"
        onClick={onRestart}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition"
      >
        <RotateCcw className="w-4 h-4" />
        Test Another Onboarding
      </button>
    </div>
  );
}
