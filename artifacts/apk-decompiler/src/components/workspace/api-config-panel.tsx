import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Settings, Eye, EyeOff, CheckCircle2, AlertCircle, ExternalLink, Save, Shield, Cpu, Globe } from 'lucide-react';

const STORAGE_KEY = 'apk_ai_config';

export interface AppConfig {
  appetizeUrl: string;
  stripePk: string;
  stripeSk: string;
  openaiKey: string;
  customEndpoint: string;
}

export const defaultConfig: AppConfig = {
  appetizeUrl: '',
  stripePk: '',
  stripeSk: '',
  openaiKey: '',
  customEndpoint: '',
};

export function loadConfig(): AppConfig {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...defaultConfig, ...JSON.parse(stored) };
  } catch {}
  return defaultConfig;
}

const validators: Record<keyof AppConfig, ((v: string) => boolean) | null> = {
  appetizeUrl: (v) => !v || /^https?:\/\/.+/.test(v),
  stripePk: (v) => !v || /^pk_(test|live)_[a-zA-Z0-9]{20,}$/.test(v),
  stripeSk: (v) => !v || /^sk_(test|live)_[a-zA-Z0-9]{20,}$/.test(v),
  openaiKey: (v) => !v || /^sk-proj-[a-zA-Z0-9\-_]{20,}$/.test(v),
  customEndpoint: (v) => !v || /^https?:\/\/.+/.test(v),
};

const helpText: Partial<Record<keyof AppConfig, string>> = {
  stripePk: 'Format: pk_test_... or pk_live_...',
  stripeSk: 'Format: sk_test_... or sk_live_...',
  openaiKey: 'Format: sk-proj-...',
  customEndpoint: 'Your backend URL for APK processing pipelines.',
  appetizeUrl: 'Paste the embed URL from your Appetize.io dashboard after uploading your APK.',
};

interface SecretFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  validator?: ((v: string) => boolean) | null;
  help?: string;
  isUrl?: boolean;
}

function SecretField({ label, value, onChange, placeholder, validator, help, isUrl }: SecretFieldProps) {
  const [show, setShow] = useState(false);
  const [touched, setTouched] = useState(false);

  const isValid = !validator || validator(value);
  const showError = touched && !!value && !isValid;
  const showSuccess = touched && !!value && isValid;

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-white/60 tracking-wide">{label}</label>
      <div className="relative">
        <input
          type={isUrl ? 'text' : show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder={placeholder}
          spellCheck={false}
          autoComplete="off"
          className={`w-full bg-white/[0.04] border rounded-xl px-3.5 py-2.5 text-sm font-mono text-white outline-none transition-all placeholder:text-white/15
            ${showError ? 'border-red-500/50 focus:border-red-400/60 focus:shadow-[0_0_0_2px_rgba(239,68,68,0.1)]' :
              showSuccess ? 'border-emerald-500/40 focus:border-emerald-400/60 focus:shadow-[0_0_0_2px_rgba(16,185,129,0.08)]' :
              'border-white/8 focus:border-primary/50 focus:shadow-[0_0_0_2px_rgba(124,58,237,0.1)]'}
            ${isUrl ? 'pr-4' : 'pr-16'}`}
        />
        {!isUrl && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {touched && value && (
              showSuccess
                ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                : <AlertCircle className="w-3.5 h-3.5 text-red-400" />
            )}
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="p-0.5 text-white/25 hover:text-white/60 transition-colors"
              tabIndex={-1}
            >
              {show ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}
      </div>
      {showError && <p className="text-xs text-red-400/90">Invalid format — check your key</p>}
      {help && !showError && <p className="text-[11px] text-white/25 leading-relaxed">{help}</p>}
    </div>
  );
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function ApiConfigPanel({ isOpen, onClose }: Props) {
  const [config, setConfig] = useState<AppConfig>(defaultConfig);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen) setConfig(loadConfig());
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const update = (key: keyof AppConfig) => (value: string) =>
    setConfig((prev) => ({ ...prev, [key]: value }));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-[2px] z-40"
          />

          {/* Slide-over panel */}
          <motion.aside
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 h-full w-[420px] bg-[#09090f] border-l border-white/[0.07] z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="h-14 border-b border-white/[0.07] flex items-center justify-between px-5 flex-shrink-0 bg-black/30">
              <div className="flex items-center gap-2.5">
                <Settings className="w-4 h-4 text-primary" />
                <span className="text-sm font-semibold text-white">Server &amp; API Gateway Configuration</span>
              </div>
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-full hover:bg-white/8 flex items-center justify-center text-white/40 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-5 space-y-7">

                {/* Appetize.io */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-3.5 h-3.5 text-neon-blue" />
                      <h3 className="text-[11px] font-bold text-white/40 uppercase tracking-widest">Appetize.io Emulator</h3>
                    </div>
                    <a
                      href="https://appetize.io"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-primary/60 hover:text-primary flex items-center gap-1 transition-colors"
                    >
                      Open dashboard <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/60 tracking-wide">Embed URL</label>
                    <input
                      type="text"
                      value={config.appetizeUrl}
                      onChange={(e) => update('appetizeUrl')(e.target.value)}
                      placeholder="https://appetize.io/embed/[your-app-key]"
                      spellCheck={false}
                      className="w-full bg-white/[0.04] border border-white/8 focus:border-primary/50 focus:shadow-[0_0_0_2px_rgba(124,58,237,0.1)] rounded-xl px-3.5 py-2.5 text-sm font-mono text-white outline-none transition-all placeholder:text-white/15"
                    />
                    <p className="text-[11px] text-white/25 leading-relaxed">{helpText.appetizeUrl}</p>
                  </div>
                </section>

                <div className="h-px bg-white/[0.05]" />

                {/* Stripe */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5 text-neon-purple" />
                    <h3 className="text-[11px] font-bold text-white/40 uppercase tracking-widest">Stripe Payments</h3>
                  </div>
                  <SecretField
                    label="Publishable Key"
                    value={config.stripePk}
                    onChange={update('stripePk')}
                    placeholder="pk_live_..."
                    validator={validators.stripePk}
                    help={helpText.stripePk}
                  />
                  <SecretField
                    label="Secret Key"
                    value={config.stripeSk}
                    onChange={update('stripeSk')}
                    placeholder="sk_live_..."
                    validator={validators.stripeSk}
                    help={helpText.stripeSk}
                  />
                </section>

                <div className="h-px bg-white/[0.05]" />

                {/* OpenAI */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 rounded-sm bg-white/20 flex items-center justify-center text-[8px] font-bold text-white">AI</div>
                    <h3 className="text-[11px] font-bold text-white/40 uppercase tracking-widest">OpenAI</h3>
                  </div>
                  <SecretField
                    label="API Key"
                    value={config.openaiKey}
                    onChange={update('openaiKey')}
                    placeholder="sk-proj-..."
                    validator={validators.openaiKey}
                    help={helpText.openaiKey}
                  />
                </section>

                <div className="h-px bg-white/[0.05]" />

                {/* Custom Server */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-white/40" />
                    <h3 className="text-[11px] font-bold text-white/40 uppercase tracking-widest">Custom Server</h3>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/60 tracking-wide">Render / Backend Endpoint URL</label>
                    <input
                      type="url"
                      value={config.customEndpoint}
                      onChange={(e) => update('customEndpoint')(e.target.value)}
                      placeholder="https://my-backend.render.com"
                      className="w-full bg-white/[0.04] border border-white/8 focus:border-primary/50 focus:shadow-[0_0_0_2px_rgba(124,58,237,0.1)] rounded-xl px-3.5 py-2.5 text-sm font-mono text-white outline-none transition-all placeholder:text-white/15"
                    />
                    <p className="text-[11px] text-white/25 leading-relaxed">{helpText.customEndpoint}</p>
                  </div>
                </section>

                {/* Security warning */}
                <div className="rounded-xl bg-amber-500/[0.06] border border-amber-500/20 p-3.5 flex gap-3">
                  <span className="text-amber-400 text-base flex-shrink-0 mt-0.5">⚠</span>
                  <p className="text-[11px] text-amber-200/50 leading-relaxed">
                    Keys are stored in your browser's{' '}
                    <code className="font-mono bg-white/8 px-1 py-0.5 rounded text-amber-200/70">localStorage</code>.
                    {' '}Never share your screen or export browser data while sensitive keys are saved here.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-white/[0.07] flex-shrink-0 bg-black/20">
              <motion.button
                onClick={handleSave}
                whileTap={{ scale: 0.97 }}
                className={`w-full py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-300 ${
                  saved
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-primary text-white hover:bg-primary/85 shadow-[0_0_20px_rgba(124,58,237,0.25)] hover:shadow-[0_0_28px_rgba(124,58,237,0.4)]'
                }`}
              >
                {saved ? (
                  <><CheckCircle2 className="w-4 h-4" /> Saved to localStorage</>
                ) : (
                  <><Save className="w-4 h-4" /> Save Configuration</>
                )}
              </motion.button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
