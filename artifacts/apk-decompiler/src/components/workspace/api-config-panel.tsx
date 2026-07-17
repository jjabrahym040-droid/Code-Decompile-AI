import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Settings, Eye, EyeOff, CheckCircle2, AlertCircle, ExternalLink, Save, Shield, Globe, Cpu } from 'lucide-react';

const STORAGE_KEY = 'apk_ai_config';

export interface AppConfig {
  appetizeToken: string;
  openaiKey: string;
  customEndpoint: string;
}

export const defaultConfig: AppConfig = {
  appetizeToken: '',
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

export function saveConfig(cfg: AppConfig) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
}

const validators: Partial<Record<keyof AppConfig, (v: string) => boolean>> = {
  openaiKey: (v) => !v || /^sk-/.test(v),
  customEndpoint: (v) => !v || /^https?:\/\/.+/.test(v),
};

interface SecretFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  validator?: (v: string) => boolean;
  help?: string;
  isUrl?: boolean;
  mono?: boolean;
}

function SecretField({ label, value, onChange, placeholder, validator, help, isUrl, mono }: SecretFieldProps) {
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
          type={isUrl ? 'url' : show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder={placeholder}
          spellCheck={false}
          autoComplete="off"
          className={`w-full bg-white/[0.04] border rounded-xl px-3.5 py-2.5 text-sm text-white outline-none transition-all placeholder:text-white/15
            ${mono ? 'font-mono' : ''}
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
  onSaved?: () => void;
}

export default function ApiConfigPanel({ isOpen, onClose, onSaved }: Props) {
  const [config, setConfig] = useState<AppConfig>(defaultConfig);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen) setConfig(loadConfig());
  }, [isOpen]);

  const handleSave = () => {
    saveConfig(config);
    setSaved(true);
    onSaved?.();
    setTimeout(() => { setSaved(false); onClose(); }, 1200);
  };

  const update = (key: keyof AppConfig) => (value: string) =>
    setConfig((prev) => ({ ...prev, [key]: value }));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-[2px] z-40"
          />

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
                <span className="text-sm font-semibold text-white">API Gateway Configuration</span>
              </div>
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-full hover:bg-white/8 flex items-center justify-center text-white/40 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="p-5 space-y-7">

                {/* Appetize.io */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-3.5 h-3.5 text-neon-blue" />
                      <h3 className="text-[11px] font-bold text-white/40 uppercase tracking-widest">Appetize.io Cloud Emulator</h3>
                    </div>
                    <a
                      href="https://appetize.io/account"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-primary/60 hover:text-primary flex items-center gap-1 transition-colors"
                    >
                      Get token <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  {/* Explainer */}
                  <div className="rounded-xl bg-neon-blue/[0.05] border border-neon-blue/20 p-3.5 space-y-1">
                    <p className="text-[11px] text-white/60 leading-relaxed font-medium">
                      To render and test your actual APK inside this browser, we use Appetize.io's cloud devices.
                    </p>
                    <p className="text-[11px] text-white/35 leading-relaxed">
                      Your API token is used to upload the APK to Appetize and launch a real virtual Android instance. Find it at{' '}
                      <a href="https://appetize.io/account" target="_blank" rel="noopener noreferrer" className="text-neon-blue/70 hover:text-neon-blue underline-offset-2 hover:underline">
                        appetize.io/account
                      </a>.
                    </p>
                  </div>

                  <SecretField
                    label="API Token"
                    value={config.appetizeToken}
                    onChange={update('appetizeToken')}
                    placeholder="Paste your Appetize.io API token here"
                    mono
                    help="Stored locally — never sent anywhere except Appetize.io during APK upload."
                  />
                </section>

                <div className="h-px bg-white/[0.05]" />

                {/* OpenAI */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 rounded-sm bg-white/20 flex items-center justify-center text-[8px] font-bold text-white">AI</div>
                    <h3 className="text-[11px] font-bold text-white/40 uppercase tracking-widest">OpenAI (AI Assistant)</h3>
                  </div>
                  <SecretField
                    label="API Key"
                    value={config.openaiKey}
                    onChange={update('openaiKey')}
                    placeholder="sk-..."
                    validator={validators.openaiKey}
                    help="Used to power the AI chat assistant in the workspace."
                    mono
                  />
                </section>

                <div className="h-px bg-white/[0.05]" />

                {/* Custom Backend */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-white/40" />
                    <h3 className="text-[11px] font-bold text-white/40 uppercase tracking-widest">Custom Backend (Optional)</h3>
                  </div>
                  <SecretField
                    label="Backend Endpoint URL"
                    value={config.customEndpoint}
                    onChange={update('customEndpoint')}
                    placeholder="https://my-backend.example.com"
                    validator={validators.customEndpoint}
                    help="Your own server for APK decompilation and processing pipelines."
                    isUrl
                  />
                </section>

                {/* Security warning */}
                <div className="rounded-xl bg-amber-500/[0.06] border border-amber-500/20 p-3.5 flex gap-3">
                  <Shield className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-200/50 leading-relaxed">
                    All keys are stored only in your browser's{' '}
                    <code className="font-mono bg-white/8 px-1 py-0.5 rounded text-amber-200/70">localStorage</code>{' '}
                    and never logged by this app. Never share your screen while sensitive tokens are visible.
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
                  <><CheckCircle2 className="w-4 h-4" /> Saved — closing…</>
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
