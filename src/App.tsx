import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  buildCustomerReference,
  createVerificationSession,
  getVerificationSession,
  loadSavedSession,
  saveActiveSession,
} from './api/assayClient';
import type { CreatedSession, OnboardingUser, Session } from './api/types';
import { InstallBanner } from './components/InstallBanner';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { VerifyScreen } from './screens/VerifyScreen';
import { ResultScreen } from './screens/ResultScreen';
import { WalletScreen } from './screens/WalletScreen';

type Screen = 'welcome' | 'verify' | 'result' | 'wallet';

const STEPS: Array<{ id: Screen; label: string }> = [
  { id: 'welcome', label: 'Details' },
  { id: 'verify', label: 'Verify' },
  { id: 'result', label: 'Decision' },
  { id: 'wallet', label: 'Wallet' },
];

export function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [user, setUser] = useState<OnboardingUser | null>(null);
  const [created, setCreated] = useState<CreatedSession | null>(null);
  const [session, setSession] = useState<Session | null>(null);

  const [loading, setLoading] = useState(false);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore active session when returning from Assay Capture UI redirect
  useEffect(() => {
    const saved = loadSavedSession();
    if (saved) {
      setUser(saved.user);
      setCreated(saved.created);
      setSession(saved.created.session);
      const params = new URLSearchParams(window.location.search);
      if (params.get('status') === 'submitted' || params.get('session')) {
        setScreen('result');
      }
    }
  }, []);

  const handleStart = async (firstName: string, surname: string) => {
    setLoading(true);
    setError(null);
    const nextUser: OnboardingUser = {
      firstName,
      surname,
      customerReference: buildCustomerReference(firstName, surname),
    };

    try {
      const res = await createVerificationSession(nextUser.customerReference);
      setUser(nextUser);
      setCreated(res);
      setSession(res.session);
      saveActiveSession(nextUser, res);

      if (res.capture_url && window.Assay?.open) {
        setScreen('verify');
        try {
          window.Assay.open({
            captureUrl: res.capture_url,
            mode: 'auto',
            onEvent(event) {
              if (event.type === 'completed') {
                setScreen('result');
                getVerificationSession(res.session.id)
                  .then((latest) => setSession(latest))
                  .catch(() => {});
              }
            },
          });
        } catch {
          // Stay on VerifyScreen so user can launch manually
        }
      } else {
        setScreen('verify');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to start verification.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshStatus = useCallback(async () => {
    if (!created) return;
    setPolling(true);
    setError(null);
    try {
      const latest = await getVerificationSession(created.session.id);
      setSession(latest);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch status.');
    } finally {
      setPolling(false);
    }
  }, [created]);

  const handleRestart = () => {
    setUser(null);
    setCreated(null);
    setSession(null);
    setError(null);
    saveActiveSession(
      { firstName: '', surname: '', customerReference: '' },
      null
    );
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    setScreen('welcome');
  };

  const activeIdx = STEPS.findIndex((s) => s.id === screen);

  return (
    <div className="min-h-dvh bg-fintech-mesh text-slate-50 flex flex-col">
      <header className="sticky top-0 z-30 bg-[#070B14]/80 backdrop-blur-xl border-b border-white/[0.06] safe-top">
        <div className="max-w-md mx-auto px-4 pb-3 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <img
                  src="/icons/icon-192.svg"
                  alt="LeonePay"
                  className="w-9 h-9 rounded-xl shadow-md shadow-emerald-500/10"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#070B14]" />
              </div>
              <div>
                <div className="text-sm font-bold tracking-tight text-white leading-none">
                  LeonePay
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Digital Wallet · Sierra Leone
                </div>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-[11px] font-medium text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Assay KYC
            </span>
          </div>

          {/* Step progress bar */}
          <div className="grid grid-cols-4 gap-1.5">
            {STEPS.map((step, idx) => {
              const done = idx < activeIdx;
              const current = idx === activeIdx;
              return (
                <div key={step.id} className="space-y-1">
                  <div
                    className={`h-1 rounded-full transition-all duration-300 ${
                      done
                        ? 'bg-emerald-400'
                        : current
                          ? 'bg-gradient-to-r from-emerald-400 to-sky-400'
                          : 'bg-white/[0.08]'
                    }`}
                  />
                  <div
                    className={`text-[10px] font-medium text-center transition ${
                      current
                        ? 'text-white'
                        : done
                          ? 'text-emerald-400/90'
                          : 'text-slate-500'
                    }`}
                  >
                    {step.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md mx-auto px-4 pt-5 pb-8 safe-bottom">
        <InstallBanner />

        {screen === 'welcome' && (
          <WelcomeScreen
            loading={loading}
            error={error}
            onStart={handleStart}
          />
        )}

        {screen === 'verify' && user && created && (
          <VerifyScreen
            user={user}
            created={created}
            onBack={() => setScreen('welcome')}
            onCompleted={() => {
              setScreen('result');
              handleRefreshStatus();
            }}
          />
        )}

        {screen === 'result' && user && session && (
          <ResultScreen
            user={user}
            session={session}
            polling={polling}
            error={error}
            onRefresh={handleRefreshStatus}
            onOpenWallet={() => setScreen('wallet')}
            onRestart={handleRestart}
          />
        )}

        {screen === 'wallet' && user && session && (
          <WalletScreen
            user={user}
            session={session}
            onRestart={handleRestart}
          />
        )}
      </main>
    </div>
  );
}

export default App;
