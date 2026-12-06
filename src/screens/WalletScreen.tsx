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
    <div className="space-y-4">
      {/* Assay Hero Gradient Balance Card */}
      <div className="assay-hero-card p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-white/70">
              Account Holder
            </div>
            <div className="text-lg font-semibold text-white mt-0.5">
              {user.firstName} {user.surname}
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/18 backdrop-blur-md border border-white/25 text-[11px] font-medium text-white">
            <ShieldCheck className="w-3.5 h-3.5" />
            KYC Verified
          </span>
        </div>

        <div>
          <div className="flex items-center gap-2 text-xs text-white/80">
            <span>Available Balance</span>
            <button
              type="button"
              onClick={() => setHideBalance((v) => !v)}
              aria-label={hideBalance ? 'Show balance' : 'Hide balance'}
              className="p-1 rounded-lg hover:bg-white/15 text-white/80 hover:text-white transition"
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
          <div className="text-[11px] text-white/75 mt-1">
            Tier 1 Wallet · •••• 4829 · Risk {session.risk_score}/100
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-2.5">
        {[
          { icon: ArrowUpRight, label: 'Send', color: 'text-[#16a34a]' },
          { icon: ArrowDownLeft, label: 'Top Up', color: 'text-[#1f5cff]' },
          { icon: Receipt, label: 'Bills', color: 'text-[#f39a3d]' },
          { icon: CreditCard, label: 'Card', color: 'text-[#0d0d0f]' },
        ].map(({ icon: Icon, label, color }) => (
          <button
            key={label}
            type="button"
            className="flex flex-col items-center gap-1.5 py-3.5 assay-card hover:bg-white text-[11px] font-medium text-[#0d0d0f] transition active:scale-95"
          >
            <Icon className={`w-4 h-4 ${color}`} />
            {label}
          </button>
        ))}
      </div>

      {/* Activity Feed */}
      <div className="assay-card p-4 space-y-3">
        <div className="text-xs font-semibold text-[#0d0d0f]">
          Verification &amp; Activity
        </div>
        <div className="flex items-center justify-between rounded-[14px] assay-sunken p-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-[10px] bg-[#9fdcae]/55 text-[#16a34a] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#0d0d0f] truncate">
                Identity Verified via Assay
              </div>
              <div className="text-[11px] font-mono text-[#8b8b92] truncate">
                {session.id}
              </div>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-[#16a34a] shrink-0 ml-2">
            Tier 1
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onRestart}
        className="w-full flex items-center justify-center gap-2 py-3.5 assay-btn-plain text-sm font-medium"
      >
        <RotateCcw className="w-4 h-4" />
        Test Another Onboarding
      </button>
    </div>
  );
}
