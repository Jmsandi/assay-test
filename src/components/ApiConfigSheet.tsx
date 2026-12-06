import { useState, useEffect } from 'react';
import { X, KeyRound, Globe, Sparkles, CheckCircle2 } from 'lucide-react';
import type { AssayApiConfig } from '../api/types';

interface ApiConfigSheetProps {
  open: boolean;
  config: AssayApiConfig;
  onClose: () => void;
  onSave: (next: AssayApiConfig) => void;
}

export function ApiConfigSheet({
  open,
  config,
  onClose,
  onSave,
}: ApiConfigSheetProps) {
  const [mode, setMode] = useState<'demo' | 'live'>(config.mode);
  const [baseUrl, setBaseUrl] = useState(config.baseUrl);
  const [apiKey, setApiKey] = useState(config.apiKey);
  const [hasServerEnv, setHasServerEnv] = useState(false);

  useEffect(() => {
    if (!open) return;
    setMode(config.mode);
    setBaseUrl(config.baseUrl);
    setApiKey(config.apiKey);

    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { hasEnvConfig?: boolean } | null) => {
        if (data?.hasEnvConfig) setHasServerEnv(true);
      })
      .catch(() => {});
  }, [open, config]);

  if (!open) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      mode,
      baseUrl: baseUrl.trim().replace(/\/+$/, ''),
      apiKey: apiKey.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-config-title"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-slate-900 border border-slate-800 p-5 sm:p-6 shadow-2xl safe-bottom animate-in fade-in slide-in-from-bottom-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 id="api-config-title" className="text-lg font-semibold text-white">
              Assay API Settings
            </h2>
            <p className="text-xs text-slate-400">
              Switch between Demo Mode and your personal Assay API key
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-slate-800 text-slate-300 hover:text-white"
            aria-label="Close settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-950 border border-slate-800">
            <button
              type="button"
              onClick={() => setMode('demo')}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition ${
                mode === 'demo'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Demo Mode
            </button>
            <button
              type="button"
              onClick={() => setMode('live')}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition ${
                mode === 'live'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              Live Assay API
            </button>
          </div>

          {mode === 'demo' ? (
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3.5 text-xs text-emerald-200 leading-relaxed">
              Demo Mode simulates Assay session creation, document/selfie upload,
              and approval locally so you can test the full mobile UX before
              generating your API key.
            </div>
          ) : (
            <div className="space-y-3">
              {hasServerEnv && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Vercel env vars detected. Leave fields blank to use server defaults,
                    or override below.
                  </span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Assay API Base URL
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    placeholder="https://api.your-assay-host.com"
                    required={!hasServerEnv}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 pl-10 pr-3.5 py-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Partner API Key
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk_test_..."
                    required={!hasServerEnv}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 pl-10 pr-3.5 py-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-sky-500"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Stored only in your browser for testing and proxied via{' '}
                  <code className="text-slate-400">/api/sessions</code> to avoid CORS.
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-semibold text-sm transition"
          >
            Save Settings
          </button>
        </form>
      </div>
    </div>
  );
}
