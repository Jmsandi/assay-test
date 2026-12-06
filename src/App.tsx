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

      // Immediately open Assay Capture UI on mobile/desktop if capture_url is present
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
          // Stay on VerifyScreen so user can tap the button manually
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

  return (
    <div className="min-h-dvh bg-[#0B1220] text-slate-50 flex flex-col">
      <header className="sticky top-0 z-30 bg-[#0B1220]/85 backdrop-blur-md border-b border-slate-800/70 safe-top">
        <div className="max-w-md mx-auto px-4 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/icons/icon-192.svg"
              alt="LeonePay"
              className="w-8 h-8 rounded-xl"
            />
            <div>
              <div className="text-sm font-bold tracking-tight text-white leading-none">
                LeonePay
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                Instant KYC Onboarding
              </div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-medium text-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            Assay Verified
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md mx-auto px-4 py-6 safe-bottom">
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
