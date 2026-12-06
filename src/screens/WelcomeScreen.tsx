import { useState } from 'react';
import {
  ArrowRight,
  Lock,
  ScanFace,
  Sparkles,
  User,
  Zap,
} from 'lucide-react';

interface WelcomeScreenProps {
  initialFirstName?: string;
  initialSurname?: string;
  loading: boolean;
  error: string | null;
  onStart: (firstName: string, surname: string) => void;
}

export function WelcomeScreen({
  initialFirstName = '',
  initialSurname = '',
  loading,
  error,
  onStart,
}: WelcomeScreenProps) {
  const [firstName, setFirstName] = useState(initialFirstName);
  const [surname, setSurname] = useState(initialSurname);

  const canSubmit =
    firstName.trim().length > 0 && surname.trim().length > 0 && !loading;

  const displayName =
    firstName.trim() || surname.trim()
      ? `${firstName.trim()} ${surname.trim()}`.trim().toUpperCase()
      : 'YOUR NAME HERE';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onStart(firstName.trim(), surname.trim());
  };

  return (
    <div className="space-y-5">
      {/* Live Virtual Card Preview */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-[#0F1E2E] to-emerald-950/80 border border-white/10 p-5 shadow-2xl shadow-black/40 card-shine">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-400/20 text-emerald-300 text-xs font-bold">
              L
            </span>
            <span className="text-xs font-semibold tracking-wide text-slate-200">
              LEONEPAY VIRTUAL
            </span>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-medium text-sky-300">
            <Sparkles className="w-2.5 h-2.5" />
            Tier 1 Instant
          </span>
        </div>

        <div className="my-6 flex items-center gap-3">
          <div className="w-10 h-7 rounded-md bg-gradient-to-br from-amber-200/80 to-amber-500/60 border border-amber-200/40" />
          <div className="text-xs font-mono tracking-[0.22em] text-slate-400">
            •••• •••• •••• 4829
          </div>
        </div>

        <div className="flex items-end justify-between">
          <div className="min-w-0 pr-3">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Cardholder
            </div>
            <div className="text-sm font-semibold tracking-wider text-white truncate mt-0.5">
              {displayName}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Currency
            </div>
            <div className="text-xs font-semibold text-emerald-300 mt-0.5">
              SLE
            </div>
          </div>
        </div>
      </div>

      {/* Headline */}
      <div className="space-y-1.5 px-0.5">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Open your wallet in 60 seconds
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          No account or password needed. Enter your legal name as it appears on
          your National ID to start verification.
        </p>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-3xl bg-white/[0.03] backdrop-blur-md border border-white/[0.08] p-4 sm:p-5 space-y-4 shadow-xl">
          <div>
            <label
              htmlFor="firstName"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              First Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="firstName"
                type="text"
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="e.g. Aminata"
                required
                className="w-full rounded-2xl bg-[#070B14]/80 border border-white/10 pl-10 pr-4 py-3.5 text-base text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="surname"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Surname
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="surname"
                type="text"
                autoComplete="family-name"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                placeholder="e.g. Kamara"
                required
                className="w-full rounded-2xl bg-[#070B14]/80 border border-white/10 pl-10 pr-4 py-3.5 text-base text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 transition"
              />
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-200 leading-relaxed"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 active:scale-[0.99] disabled:opacity-45 disabled:pointer-events-none text-slate-950 font-semibold text-base shadow-lg shadow-emerald-500/25 transition"
        >
          {loading ? 'Starting Assay Session...' : 'Proceed to Verification'}
          {!loading && <ArrowRight className="w-5 h-5" />}
        </button>
      </form>

      {/* Feature / Trust strip */}
      <div className="grid grid-cols-3 gap-2 pt-1">
        <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
          <Lock className="w-4 h-4 text-emerald-400 mx-auto mb-1.5" />
          <div className="text-[11px] font-medium text-slate-200">
            No Login
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Name only</div>
        </div>
        <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
          <ScanFace className="w-4 h-4 text-sky-400 mx-auto mb-1.5" />
          <div className="text-[11px] font-medium text-slate-200">
            Assay KYC
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">ID &amp; Selfie</div>
        </div>
        <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
          <Zap className="w-4 h-4 text-amber-400 mx-auto mb-1.5" />
          <div className="text-[11px] font-medium text-slate-200">
            Instant
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">SLE Wallet</div>
        </div>
      </div>
    </div>
  );
}
