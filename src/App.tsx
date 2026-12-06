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
    <div className="min-h-dvh bg-[#f1f1f1] text-[#0d0d0f] flex flex-col">
      <header className="sticky top-0 z-30 bg-[#f1f1f1]/85 backdrop-blur-xl border-b border-[rgba(15,15,20,0.07)] safe-top">
        <div className="max-w-md mx-auto px-4 pb-3 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[12px] assay-raised flex items-center justify-center bg-[#0d0d0f] text-white font-bold text-sm">
                L
              </div>
              <div>
                <div className="text-sm font-semibold tracking-tight text-[#0d0d0f] leading-none">
                  LeonePay
                </div>
                <div className="text-[11px] text-[#8b8b92] mt-0.5">
                  Digital Wallet · Sierra Leone
                </div>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full assay-raised text-[11px] font-medium text-[#2b2b30]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#16a34a]" />
              Assay KYC
            </span>
          </div>

          {/* Assay-style step bar */}
          <div className="grid grid-cols-4 gap-1.5 p-1 rounded-[14px] assay-sunken">
            {STEPS.map((step, idx) => {
              const done = idx < activeIdx;
              const current = idx === activeIdx;
              return (
                <div
                  key={step.id}
                  className={`py-1.5 rounded-[10px] text-[11px] font-medium text-center transition-all ${
                    current
                      ? 'bg-gradient-to-b from-[#2c2c30] to-[#121214] text-white shadow-sm'
                      : done
                        ? 'bg-white text-[#16a34a] shadow-xs'
                        : 'text-[#8b8b92]'
                  }`}
                >
                  {step.label}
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
