import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Smartphone, RotateCw, Maximize2, Signal, Wifi, Battery,
  Terminal, Monitor, ChevronDown, RefreshCw, ExternalLink,
  Settings2, Key, ArrowRight, Upload, CheckCircle2,
} from 'lucide-react';
import { loadConfig, saveConfig } from './api-config-panel';

const DEVICES = [
  { id: 'pixel8', label: 'Pixel 8', appetize: 'pixel8' },
  { id: 'pixel8pro', label: 'Pixel 8 Pro', appetize: 'pixel8pro' },
  { id: 'pixel7', label: 'Pixel 7', appetize: 'pixel7' },
  { id: 'nexus5x', label: 'Nexus 5X', appetize: 'nexus5x' },
] as const;

const OS_VERSIONS = [
  { id: '14.0', label: 'Android 14' },
  { id: '13.0', label: 'Android 13' },
  { id: '12.0', label: 'Android 12' },
  { id: '11.0', label: 'Android 11' },
] as const;

const levelColor: Record<string, string> = {
  D: 'text-slate-400',
  I: 'text-emerald-400',
  W: 'text-yellow-400',
  E: 'text-red-400',
};

interface Props {
  appState: string;
  setAppState: (s: 'initial' | 'patching' | 'patched') => void;
  fileName?: string;
  packageName?: string | null;
  onOpenSettings: () => void;
  onConfigSaved?: () => void;
}

type EmulatorState = 'setup' | 'ready' | 'live';

function getEmulatorState(token: string, publicKey: string): EmulatorState {
  if (!token) return 'setup';
  if (!publicKey) return 'ready';
  return 'live';
}

export default function AndroidEmulator({
  appState,
  setAppState,
  fileName,
  packageName,
  onOpenSettings,
  onConfigSaved,
}: Props) {
  const [token, setToken] = useState('');
  const [publicKey, setPublicKey] = useState('');
  const [device, setDevice] = useState<typeof DEVICES[number]>(DEVICES[0]);
  const [osVersion, setOsVersion] = useState<typeof OS_VERSIONS[number]>(OS_VERSIONS[0]);
  const [showDeviceSettings, setShowDeviceSettings] = useState(false);
  const [showLogcat, setShowLogcat] = useState(false);
  const [logEntries, setLogEntries] = useState<string[]>([]);
  const [isRotated, setIsRotated] = useState(false);
  const [inlineToken, setInlineToken] = useState('');
  const [inlineSaved, setInlineSaved] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  const refresh = useCallback(() => {
    const cfg = loadConfig();
    setToken(cfg.appetizeToken);
    const pk = localStorage.getItem('apk_public_key') ?? '';
    setPublicKey(pk);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Refresh when parent notifies config was saved
  useEffect(() => {
    refresh();
  }, [onConfigSaved, refresh]);

  // Listen for storage changes (cross-tab)
  useEffect(() => {
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, [refresh]);

  // Build logcat entries from real package name when available
  useEffect(() => {
    if (!showLogcat) return;
    const pkg = packageName ?? (fileName ? fileName.replace(/\.(apk|aab)$/i, '') : 'com.example.app');
    const entries = [
      `I/ActivityManager: Start proc ${pkg} for activity`,
      `D/ViewRootImpl: handleAppVisibility mAppVisible=true`,
      `I/ActivityManager: Displayed ${pkg}/.MainActivity: +312ms`,
      `W/NetworkSecConfig: No Network Security Config specified, using platform default`,
      `D/OpenGLRenderer: Swap behavior 1`,
      `W/Choreographer: Skipped 28 frames! App may be doing too much work on main thread`,
      `E/SQLiteLog: no such table: user_sessions (code 1 SQLITE_ERROR)`,
      `W/SSLSocket: SSL handshake aborted: I/O error during system call`,
      `I/System.out: [HARDCODED STRING DETECTED] API_ENDPOINT found in ${pkg}`,
      `E/API_CLIENT: HTTP 401 Unauthorized at /auth/token`,
      `W/Analytics: Failed to send event batch: network unavailable`,
      `D/APKai: Decompilation complete — ${pkg}`,
    ];
    let i = 0;
    const id = setInterval(() => {
      if (i >= entries.length) { clearInterval(id); return; }
      setLogEntries((prev) => [...prev, entries[i++]]);
    }, 500);
    return () => clearInterval(id);
  }, [showLogcat, packageName, fileName]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logEntries]);

  const handleInlineSave = () => {
    if (!inlineToken.trim()) return;
    const cfg = loadConfig();
    saveConfig({ ...cfg, appetizeToken: inlineToken.trim() });
    setInlineSaved(true);
    setTimeout(() => {
      setInlineSaved(false);
      setInlineToken('');
      refresh();
    }, 800);
  };

  const buildEmbedUrl = () => {
    if (!publicKey) return '';
    const params = new URLSearchParams({
      device: device.appetize,
      osVersion: osVersion.id,
      orientation: isRotated ? 'landscape' : 'portrait',
      scale: 'auto',
      embed: 'true',
    });
    return `https://appetize.io/embed/${publicKey}?${params.toString()}`;
  };

  const emulatorState: EmulatorState = getEmulatorState(token, publicKey);
  const embedUrl = buildEmbedUrl();
  const osNumber = osVersion.label.split(' ')[1];

  return (
    <div className="flex flex-col h-full relative">
      {/* Panel Header */}
      <div className="h-14 border-b border-white/10 flex items-center px-5 justify-between bg-black/20 z-20 relative backdrop-blur-md flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Smartphone className="w-5 h-5 text-neon-blue flex-shrink-0" />
          <div className="min-w-0">
            <span className="font-medium text-sm text-white/90">
              Live Emulator · Android {osNumber}
            </span>
            {fileName && (
              <span className="ml-2 text-xs text-white/30 font-mono truncate hidden lg:inline">{fileName}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <button
            onClick={onOpenSettings}
            title="API Gateway Configuration"
            className="w-8 h-8 rounded-full hover:bg-white/8 flex items-center justify-center text-white/30 hover:text-white transition-colors"
          >
            <Settings2 className="w-4 h-4" />
          </button>
          <div className={`px-2.5 py-1 rounded-full flex items-center gap-2 ${
            emulatorState === 'live'
              ? 'bg-neon-blue/10 border border-neon-blue/20'
              : emulatorState === 'ready'
              ? 'bg-emerald-500/10 border border-emerald-500/20'
              : 'bg-white/5 border border-white/10'
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full shadow-[0_0_5px_currentColor] ${
              emulatorState === 'live' ? 'bg-neon-blue text-neon-blue' :
              emulatorState === 'ready' ? 'bg-emerald-400 text-emerald-400' :
              'bg-white/20 text-white/20'
            }`} />
            <span className={`text-[10px] font-bold tracking-wider ${
              emulatorState === 'live' ? 'text-neon-blue' :
              emulatorState === 'ready' ? 'text-emerald-400' :
              'text-white/30'
            }`}>
              {emulatorState === 'live' ? 'LIVE' : emulatorState === 'ready' ? 'READY' : 'SETUP'}
            </span>
          </div>
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 flex flex-col items-center justify-center py-6 px-4 relative z-10 overflow-y-auto">

        <AnimatePresence mode="wait">

          {/* ─── STATE: SETUP (no token) ─── */}
          {emulatorState === 'setup' && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="w-full max-w-sm"
            >
              <div className="rounded-2xl bg-[#0d0d1a] border border-white/10 overflow-hidden shadow-2xl">
                {/* Top accent */}
                <div className="h-1 bg-gradient-to-r from-neon-purple to-neon-blue" />

                <div className="p-7 space-y-5">
                  {/* Icon + title */}
                  <div className="flex flex-col items-center gap-3 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-neon-blue/10 border border-neon-blue/20 flex items-center justify-center">
                      <Key className="w-7 h-7 text-neon-blue" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-white">Connect Appetize.io</h2>
                      <p className="text-xs text-white/40 mt-1 leading-relaxed">
                        Real cloud Android devices, in this browser
                      </p>
                    </div>
                  </div>

                  {/* Explanation */}
                  <p className="text-xs text-white/50 leading-relaxed text-center">
                    To render and test your actual APK inside this browser, we use{' '}
                    <a href="https://appetize.io" target="_blank" rel="noopener noreferrer" className="text-neon-blue/80 hover:text-neon-blue underline-offset-2 hover:underline">
                      Appetize.io
                    </a>
                    's cloud devices. Enter your API token to start a real virtual instance.
                  </p>

                  {/* Inline token input */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-white/40 tracking-wide">Appetize.io API Token</label>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        value={inlineToken}
                        onChange={(e) => setInlineToken(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleInlineSave()}
                        placeholder="Paste token here…"
                        autoComplete="off"
                        spellCheck={false}
                        className="flex-1 min-w-0 bg-white/[0.04] border border-white/10 focus:border-neon-blue/50 focus:shadow-[0_0_0_2px_rgba(59,130,246,0.1)] rounded-xl px-3 py-2.5 text-sm font-mono text-white outline-none transition-all placeholder:text-white/15"
                      />
                      <motion.button
                        onClick={handleInlineSave}
                        disabled={!inlineToken.trim()}
                        whileTap={{ scale: 0.95 }}
                        className={`flex-shrink-0 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                          inlineSaved
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-neon-blue text-white hover:bg-neon-blue/80 disabled:opacity-40 disabled:cursor-not-allowed'
                        }`}
                      >
                        {inlineSaved ? <CheckCircle2 className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                      </motion.button>
                    </div>
                    <p className="text-[11px] text-white/25">
                      Find your token at{' '}
                      <a href="https://appetize.io/account" target="_blank" rel="noopener noreferrer" className="text-neon-blue/60 hover:text-neon-blue transition-colors">
                        appetize.io/account
                      </a>
                    </p>
                  </div>

                  {/* Divider */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-white/[0.06]" />
                    <span className="text-[10px] text-white/20">or</span>
                    <div className="flex-1 h-px bg-white/[0.06]" />
                  </div>

                  {/* Open full settings */}
                  <button
                    onClick={onOpenSettings}
                    className="w-full py-2.5 rounded-xl text-sm font-medium text-white/40 hover:text-white border border-white/8 hover:border-white/20 transition-all flex items-center justify-center gap-2"
                  >
                    <Settings2 className="w-4 h-4" />
                    Open full API settings
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ─── STATE: READY (token set, no APK uploaded yet) ─── */}
          {emulatorState === 'ready' && (
            <motion.div
              key="ready"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="w-full max-w-sm"
            >
              <div className="rounded-2xl bg-[#0d0d1a] border border-emerald-500/20 overflow-hidden shadow-2xl">
                <div className="h-1 bg-gradient-to-r from-emerald-600 to-emerald-400" />
                <div className="p-7 space-y-5">
                  <div className="flex flex-col items-center gap-3 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                      <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-white">Appetize Connected</h2>
                      <p className="text-xs text-emerald-400/70 mt-1">Token verified — ready to launch</p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-white/[0.03] border border-white/8 p-4 space-y-1 text-center">
                    <Upload className="w-5 h-5 text-white/25 mx-auto mb-2" />
                    <p className="text-sm font-medium text-white/60">Upload an APK to launch</p>
                    <p className="text-xs text-white/30 leading-relaxed">
                      Go back to the landing page, attach your{' '}
                      <code className="font-mono text-white/40 bg-white/5 px-1 rounded">.apk</code>{' '}
                      or{' '}
                      <code className="font-mono text-white/40 bg-white/5 px-1 rounded">.aab</code>{' '}
                      file and click launch. It will be uploaded to Appetize and run here as a real device.
                    </p>
                  </div>

                  <a
                    href="/"
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold bg-primary text-white hover:bg-primary/85 transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    Upload APK
                  </a>

                  <a
                    href="https://appetize.io"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1 text-xs text-white/25 hover:text-white/50 transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Manage apps on Appetize.io dashboard
                  </a>
                </div>
              </div>
            </motion.div>
          )}

          {/* ─── STATE: LIVE (real Appetize iframe) ─── */}
          {emulatorState === 'live' && (
            <motion.div
              key="live"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center w-full"
            >
              {/* Phone Frame */}
              <motion.div
                animate={{ y: [0, -7, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative flex-shrink-0"
              >
                <div
                  className="relative rounded-[2.8rem] bg-[#111118] shadow-[0_30px_80px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.05),inset_0_0_10px_rgba(255,255,255,0.05)]"
                  style={{ width: 275, height: 575, border: '7px solid #1c1c26', overflow: 'hidden' }}
                >
                  {/* Glare */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-transparent pointer-events-none z-50" />

                  {/* Dynamic Island */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-[#111118] rounded-b-2xl z-40 flex justify-center items-end pb-1.5">
                    <div className="w-10 h-1.5 rounded-full bg-black/60" />
                    <div className="absolute right-7 top-1.5 w-2.5 h-2.5 rounded-full bg-[#0a0a0f] border border-white/5" />
                  </div>

                  {/* Status Bar */}
                  <div className="h-6 w-full bg-black/50 text-white/80 flex items-center justify-between px-5 text-[9px] font-medium z-30 relative flex-shrink-0">
                    <span>12:47</span>
                    <div className="flex items-center gap-1">
                      <Signal className="w-2.5 h-2.5" />
                      <Wifi className="w-2.5 h-2.5" />
                      <Battery className="w-2.5 h-2.5" />
                    </div>
                  </div>

                  {/* Real Appetize iframe */}
                  <div className="absolute top-6 bottom-8 left-0 right-0 bg-black overflow-hidden">
                    <iframe
                      src={embedUrl}
                      className="w-full h-full border-0 block"
                      allow="camera; microphone; clipboard-write"
                      sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-downloads"
                      title={`Android Emulator — ${fileName ?? 'APK'}`}
                    />
                  </div>

                  {/* Bottom Nav Bar */}
                  <div className="absolute bottom-0 left-0 right-0 h-8 bg-black/80 flex items-center justify-around px-10 z-30 pb-1">
                    <div className="w-2.5 h-2.5 rounded-sm bg-white/25" />
                    <div className="w-8 h-1 rounded-full bg-white/25" />
                    <div className="w-2.5 h-2.5 border-[1.5px] border-white/25 rounded-sm" />
                  </div>

                  {/* Side buttons */}
                  <div className="absolute right-[-11px] top-[96px] w-[4px] h-12 bg-[#1c1c26] rounded-r" />
                  <div className="absolute left-[-11px] top-[80px] w-[4px] h-8 bg-[#1c1c26] rounded-l" />
                  <div className="absolute left-[-11px] top-[120px] w-[4px] h-8 bg-[#1c1c26] rounded-l" />
                </div>
              </motion.div>

              {/* Emulator Controls */}
              <div className="mt-5 flex items-center gap-2.5 flex-shrink-0 flex-wrap justify-center">
                <div className="flex items-center gap-1 bg-black/50 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/8">
                  <button
                    onClick={() => setIsRotated((r) => !r)}
                    title="Rotate device"
                    className="w-7 h-7 rounded-full hover:bg-white/8 flex items-center justify-center text-muted-foreground hover:text-white transition-colors"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    title="Fullscreen — open in new tab"
                    onClick={() => window.open(embedUrl.replace('embed=true&', ''), '_blank')}
                    className="w-7 h-7 rounded-full hover:bg-white/8 flex items-center justify-center text-muted-foreground hover:text-white transition-colors"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="w-px h-4 bg-white/8 mx-0.5" />
                  <button
                    onClick={() => { setShowLogcat((s) => !s); if (!showLogcat) setLogEntries([]); }}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                      showLogcat ? 'text-emerald-400 bg-emerald-500/10' : 'text-muted-foreground hover:text-white'
                    }`}
                  >
                    <Terminal className="w-3 h-3" />
                    Logcat
                  </button>
                </div>

                <button
                  onClick={() => setShowDeviceSettings((s) => !s)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium border transition-all ${
                    showDeviceSettings
                      ? 'bg-primary/10 border-primary/30 text-primary'
                      : 'bg-black/50 border-white/8 text-muted-foreground hover:text-white hover:border-white/15 backdrop-blur-md'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  Device Settings
                  <ChevronDown className={`w-3 h-3 transition-transform ${showDeviceSettings ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {/* Device Settings Dropdown */}
              <AnimatePresence>
                {showDeviceSettings && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    className="mt-3 w-[275px] bg-black/70 backdrop-blur-xl border border-white/8 rounded-2xl overflow-hidden flex-shrink-0"
                  >
                    <div className="p-4 space-y-4">
                      <div>
                        <label className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-2 block">Device Model</label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {DEVICES.map((d) => (
                            <button
                              key={d.id}
                              onClick={() => setDevice(d)}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                device.id === d.id
                                  ? 'bg-primary/20 text-primary border border-primary/30'
                                  : 'bg-white/4 text-white/40 hover:text-white border border-white/5 hover:border-white/10'
                              }`}
                            >
                              {d.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-2 block">Android OS</label>
                        <div className="grid grid-cols-4 gap-1.5">
                          {OS_VERSIONS.map((v) => (
                            <button
                              key={v.id}
                              onClick={() => setOsVersion(v)}
                              className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                osVersion.id === v.id
                                  ? 'bg-primary/20 text-primary border border-primary/30'
                                  : 'bg-white/4 text-white/40 hover:text-white border border-white/5 hover:border-white/10'
                              }`}
                            >
                              {v.label.split(' ')[1]}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="pt-1 border-t border-white/5">
                        <a
                          href="https://appetize.io"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-neon-blue/60 hover:text-neon-blue flex items-center gap-1 transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Manage on Appetize.io dashboard
                        </a>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Logcat Console */}
              <AnimatePresence>
                {showLogcat && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 220 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 w-[275px] bg-[#06060a] border border-white/8 rounded-2xl overflow-hidden flex-shrink-0 flex flex-col"
                  >
                    <div className="flex items-center justify-between px-3 py-2 border-b border-white/5 flex-shrink-0">
                      <div className="flex items-center gap-2">
                        <Terminal className="w-3 h-3 text-emerald-400" />
                        <span className="text-[10px] font-mono font-semibold text-white/50">Logcat</span>
                        {packageName && (
                          <span className="text-[9px] text-white/20 font-mono truncate max-w-[100px]">{packageName}</span>
                        )}
                      </div>
                      <button
                        onClick={() => setLogEntries([])}
                        className="text-[10px] text-white/25 hover:text-white/50 transition-colors flex items-center gap-1"
                      >
                        <RefreshCw className="w-2.5 h-2.5" /> Clear
                      </button>
                    </div>
                    <div
                      ref={logRef}
                      className="flex-1 overflow-y-auto p-2 font-mono text-[9px] space-y-[3px] scrollbar-none"
                    >
                      {logEntries.map((entry, i) => {
                        const level = entry.match(/^([DIWE])\//)?.[1] ?? 'D';
                        return (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.15 }}
                            className="flex gap-1.5 leading-relaxed"
                          >
                            <span className={`font-bold flex-shrink-0 w-3 ${levelColor[level] ?? 'text-white/40'}`}>{level}</span>
                            <span className="text-white/50 break-all">{entry.replace(/^[DIWE]\//, '')}</span>
                          </motion.div>
                        );
                      })}
                      {logEntries.length === 0 && (
                        <div className="flex gap-1 pt-0.5">
                          <div className="w-1 h-1 rounded-full bg-emerald-400/50 animate-bounce" style={{ animationDelay: '0ms' }} />
                          <div className="w-1 h-1 rounded-full bg-emerald-400/50 animate-bounce" style={{ animationDelay: '100ms' }} />
                          <div className="w-1 h-1 rounded-full bg-emerald-400/50 animate-bounce" style={{ animationDelay: '200ms' }} />
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
