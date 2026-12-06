import { useState } from 'react';
import { ArrowRight, Lock, ScanFace, Sparkles, User, Zap } from 'lucide-react';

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
      {/* Assay GradientCard-style Virtual Card */}
      <div className="assay-hero-card p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/18 backdrop-blur-md border border-white/25 text-[11px] font-medium text-white">
            <Sparkles className="w-3 h-3" />
            LeonePay Virtual
          </span>
          <span className="text-[11px] font-medium text-white/85">
            Tier 1 · SLE
          </span>
        </div>

        <div className="my-6 flex items-center gap-3">
          <div className="w-10 h-7 rounded-md bg-white/25 border border-white/40 backdrop-blur-sm" />
          <div className="text-xs font-mono tracking-[0.22em] text-white/85">
            •••• •••• •••• 4829
          </div>
        </div>

        <div className="flex items-end justify-between">
          <div className="min-w-0 pr-3">
            <div className="text-[10px] uppercase tracking-wider text-white/70">
              Cardholder
            </div>
            <div className="text-sm font-semibold tracking-wider text-white truncate mt-0.5">
              {displayName}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[10px] uppercase tracking-wider text-white/70">
              Verification
            </div>
            <div className="text-xs font-semibold text-white mt-0.5">
              Assay KYC
            </div>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="assay-card p-5 space-y-4">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-[#0d0d0f]">
              Open your wallet in 60 seconds
            </h1>
            <p className="text-xs text-[#8b8b92] leading-relaxed">
              No login required. Enter your legal name as it appears on your
              National ID to start verification.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="firstName"
                className="block text-xs font-medium text-[#2b2b30] mb-1.5"
              >
                First Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#8b8b92] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="firstName"
                  type="text"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Aminata"
                  required
                  className="w-full rounded-[14px] bg-[#ebebeb] border border-transparent pl-10 pr-4 py-3 text-sm text-[#0d0d0f] placeholder:text-[#8b8b92] focus:outline-none focus:bg-white focus:border-[rgba(15,15,20,0.18)] focus:ring-2 focus:ring-[#1f5cff]/15 transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="surname"
                className="block text-xs font-medium text-[#2b2b30] mb-1.5"
              >
                Surname
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#8b8b92] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="surname"
                  type="text"
                  autoComplete="family-name"
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  placeholder="e.g. Kamara"
                  required
                  className="w-full rounded-[14px] bg-[#ebebeb] border border-transparent pl-10 pr-4 py-3 text-sm text-[#0d0d0f] placeholder:text-[#8b8b92] focus:outline-none focus:bg-white focus:border-[rgba(15,15,20,0.18)] focus:ring-2 focus:ring-[#1f5cff]/15 transition"
                />
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-[14px] bg-[#ef4444]/10 border border-[#ef4444]/25 px-3.5 py-2.5 text-xs text-[#b91c1c] leading-relaxed"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full flex items-center justify-center gap-2 py-3.5 assay-btn-primary disabled:opacity-45 disabled:pointer-events-none text-sm font-medium"
          >
            {loading ? 'Starting Assay Session…' : 'Proceed to Verification'}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </form>

      {/* Feature strip */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="assay-card p-3 text-center">
          <Lock className="w-4 h-4 text-[#16a34a] mx-auto mb-1.5" />
          <div className="text-[11px] font-semibold text-[#0d0d0f]">
            No Login
          </div>
          <div className="text-[10px] text-[#8b8b92] mt-0.5">Name only</div>
        </div>
        <div className="assay-card p-3 text-center">
          <ScanFace className="w-4 h-4 text-[#1f5cff] mx-auto mb-1.5" />
          <div className="text-[11px] font-semibold text-[#0d0d0f]">
            Assay KYC
          </div>
          <div className="text-[10px] text-[#8b8b92] mt-0.5">ID &amp; Selfie</div>
        </div>
        <div className="assay-card p-3 text-center">
          <Zap className="w-4 h-4 text-[#f39a3d] mx-auto mb-1.5" />
          <div className="text-[11px] font-semibold text-[#0d0d0f]">
            Instant
          </div>
          <div className="text-[10px] text-[#8b8b92] mt-0.5">SLE Wallet</div>
        </div>
      </div>
    </div>
  );
}
