import { useState } from 'react';
import { ArrowRight, ShieldCheck, Smartphone, Zap } from 'lucide-react';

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

  const canSubmit = firstName.trim().length > 0 && surname.trim().length > 0 && !loading;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onStart(firstName.trim(), surname.trim());
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-medium text-emerald-300">
          <ShieldCheck className="w-3.5 h-3.5" />
          Powered by Assay KYC
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Open your LeonePay wallet in 60 seconds
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          No account or password needed. Enter your legal name below and verify
          your identity to unlock instant transfers.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 space-y-4">
          <div>
            <label
              htmlFor="firstName"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              First Name
            </label>
            <input
              id="firstName"
              type="text"
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="e.g. Aminata"
              required
              className="w-full rounded-2xl bg-slate-950 border border-slate-800 px-4 py-3.5 text-base text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="surname"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Surname
            </label>
            <input
              id="surname"
              type="text"
              autoComplete="family-name"
              value={surname}
              onChange={(e) => setSurname(e.target.value)}
              placeholder="e.g. Kamara"
              required
              className="w-full rounded-2xl bg-slate-950 border border-slate-800 px-4 py-3.5 text-base text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-200"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none text-slate-950 font-semibold text-base shadow-lg shadow-emerald-500/20 transition"
        >
          {loading ? 'Creating verification session...' : 'Proceed to Verification'}
          {!loading && <ArrowRight className="w-5 h-5" />}
        </button>
      </form>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-3.5">
          <Smartphone className="w-4 h-4 text-sky-400 mb-2" />
          <div className="text-xs font-medium text-slate-200">ID + Selfie</div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Quick front, back &amp; liveness check
          </div>
        </div>
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-3.5">
          <Zap className="w-4 h-4 text-emerald-400 mb-2" />
          <div className="text-xs font-medium text-slate-200">Instant Tier 1</div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Send &amp; receive SLE immediately
          </div>
        </div>
      </div>
    </div>
  );
}
