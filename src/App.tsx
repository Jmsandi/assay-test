import { useCallback, useEffect, useState } from 'react';
import { Settings } from 'lucide-react';
import {
  buildCustomerReference,
  createVerificationSession,
  getVerificationSession,
  loadApiConfig,
  loadSavedSession,
  saveActiveSession,
  saveApiConfig,
  submitVerificationSession,
  uploadSessionDocuments,
  uploadSessionSelfie,
} from './api/assayClient';
import type {
  AssayApiConfig,
  CreatedSession,
  OnboardingUser,
  Session,
} from './api/types';
import { ApiConfigSheet } from './components/ApiConfigSheet';
import { InstallBanner } from './components/InstallBanner';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { VerifyScreen } from './screens/VerifyScreen';
import { ResultScreen } from './screens/ResultScreen';
import { WalletScreen } from './screens/WalletScreen';

type Screen = 'welcome' | 'verify' | 'result' | 'wallet';

export function App() {
  const [config, setConfig] = useState<AssayApiConfig>(() => loadApiConfig());
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [screen, setScreen] = useState<Screen>('welcome');
  const [user, setUser] = useState<OnboardingUser | null>(null);
  const [created, setCreated] = useState<CreatedSession | null>(null);
  const [session, setSession] = useState<Session | null>(null);

  const [loading, setLoading] = useState(false);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore active session if user returns from Assay Hosted Capture redirect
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

  const handleSaveConfig = (next: AssayApiConfig) => {
    setConfig(next);
    saveApiConfig(next);
    setError(null);
  };

  const handleStart = async (firstName: string, surname: string) => {
    setLoading(true);
    setError(null);
    const nextUser: OnboardingUser = {
      firstName,
      surname,
      customerReference: buildCustomerReference(firstName, surname),
    };

    try {
      const res = await createVerificationSession(
        config,
        nextUser.customerReference
      );
      setUser(nextUser);
      setCreated(res);
      setSession(res.session);
      saveActiveSession(nextUser, res);
      setScreen('verify');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to start verification.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitInApp = async (front: Blob, back: Blob, selfie: Blob) => {
    if (!created) return;
    setLoading(true);
    setError(null);
    try {
      await uploadSessionDocuments(config, created.session.id, front, back);
      await uploadSessionSelfie(config, created.session.id, selfie);
      await submitVerificationSession(config, created.session.id);
      const latest = await getVerificationSession(config, created.session.id);
      setSession(latest);
      setScreen('result');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to submit verification.'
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
      const latest = await getVerificationSession(config, created.session.id);
      setSession(latest);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch status.');
    } finally {
      setPolling(false);
    }
  }, [config, created]);

  const handleRestart = () => {
    setUser(null);
    setCreated(null);
    setSession(null);
    setError(null);
    saveActiveSession({ firstName: '', surname: '', customerReference: '' }, null);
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
                {config.mode === 'demo' ? 'Demo Mode' : 'Live Assay API'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-medium text-slate-300"
          >
            <Settings className="w-3.5 h-3.5" />
            API Setup
          </button>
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
            submitting={loading}
            error={error}
            onBack={() => setScreen('welcome')}
            onSubmitInApp={handleSubmitInApp}
            onCheckStatus={() => {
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

      <ApiConfigSheet
        open={settingsOpen}
        config={config}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveConfig}
      />
    </div>
  );
}

export default App;
