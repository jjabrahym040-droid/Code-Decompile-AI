import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Smartphone, RotateCw, Maximize2, Signal, Wifi, Battery,
  ChevronLeft, Fingerprint, Lock, Terminal, Monitor, ChevronDown,
  RefreshCw, ExternalLink, Settings2,
} from 'lucide-react';
import { loadConfig } from './api-config-panel';

const DEVICES = [
  { id: 'pixel8pro', label: 'Pixel 8 Pro', appetize: 'pixel8pro' },
  { id: 'pixel7', label: 'Pixel 7', appetize: 'pixel7' },
  { id: 'nexus5x', label: 'Nexus 5X', appetize: 'nexus5x' },
  { id: 'galaxys23', label: 'Galaxy S23', appetize: 'galaxys23' },
] as const;

const OS_VERSIONS = [
  { id: '14.0', label: 'Android 14' },
  { id: '13.0', label: 'Android 13' },
  { id: '12.0', label: 'Android 12' },
  { id: '11.0', label: 'Android 11' },
] as const;

// Static logcat entries with fixed timestamps
const LOG_ENTRIES = [
  { time: '12:47:21.134', level: 'I', tag: 'ActivityManager', pid: 987,   msg: 'Start proc 12345:com.example.app/u0a123 for activity' },
  { time: '12:47:21.287', level: 'D', tag: 'ViewRootImpl',    pid: 12345, msg: 'handleAppVisibility mAppVisible=true' },
  { time: '12:47:21.432', level: 'I', tag: 'ActivityManager', pid: 987,   msg: 'Displayed com.example.app/.MainActivity: +432ms' },
  { time: '12:47:21.598', level: 'W', tag: 'NetworkSecConfig', pid: 12345, msg: 'No Network Security Config specified, using platform default' },
  { time: '12:47:21.701', level: 'D', tag: 'OpenGLRenderer',  pid: 12345, msg: 'Swap behavior 1, size 1080x2400' },
  { time: '12:47:22.013', level: 'W', tag: 'Choreographer',   pid: 12345, msg: 'Skipped 34 frames! Application may be doing too much work on main thread.' },
  { time: '12:47:22.190', level: 'E', tag: 'SQLiteLog',       pid: 12345, msg: 'no such table: user_sessions (code 1 SQLITE_ERROR)' },
  { time: '12:47:22.341', level: 'W', tag: 'SSLSocket',       pid: 12345, msg: 'SSL handshake aborted: ssl=0x7b3c4d I/O error during system call' },
  { time: '12:47:22.509', level: 'I', tag: 'System.out',      pid: 12345, msg: 'API_ENDPOINT="https://api.example.com/v2" [HARDCODED STRING DETECTED]' },
  { time: '12:47:22.717', level: 'E', tag: 'API_CLIENT',      pid: 12345, msg: 'HTTP 401 Unauthorized at /auth/token — check credentials' },
  { time: '12:47:23.044', level: 'W', tag: 'Analytics',       pid: 12345, msg: 'Failed to send event batch: network unavailable (retry in 30s)' },
  { time: '12:47:23.299', level: 'D', tag: 'APKai',           pid: 12345, msg: 'Decompilation complete. 47 activities | 12 services | 3 hardcoded endpoints found.' },
];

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
  onOpenSettings: () => void;
}

export default function AndroidEmulator({ appState, setAppState, fileName, onOpenSettings }: Props) {
  const [appetizeUrl, setAppetizeUrl] = useState('');
  const [device, setDevice] = useState<typeof DEVICES[number]>(DEVICES[0]);
  const [osVersion, setOsVersion] = useState<typeof OS_VERSIONS[number]>(OS_VERSIONS[0]);
  const [showDeviceSettings, setShowDeviceSettings] = useState(false);
  const [showLogcat, setShowLogcat] = useState(false);
  const [visibleLogCount, setVisibleLogCount] = useState(0);
  const [loginState, setLoginState] = useState<'idle' | 'loading' | 'denied'>('idle');
  const [isRotated, setIsRotated] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  // Load Appetize URL from localStorage
  useEffect(() => {
    const cfg = loadConfig();
    setAppetizeUrl(cfg.appetizeUrl);
  }, []);

  // Listen for config saves (user may save settings while workspace is open)
  useEffect(() => {
    const handler = () => {
      const cfg = loadConfig();
      setAppetizeUrl(cfg.appetizeUrl);
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  // Simulate streaming logcat
  useEffect(() => {
    if (!showLogcat) return;
    if (visibleLogCount >= LOG_ENTRIES.length) return;
    const t = setTimeout(() => setVisibleLogCount((n) => n + 1), 650);
    return () => clearTimeout(t);
  }, [showLogcat, visibleLogCount]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [visibleLogCount]);

  const handleLoginClick = () => {
    if (appState === 'patched') return;
    setLoginState('loading');
    setTimeout(() => {
      setLoginState('denied');
      setTimeout(() => setLoginState('idle'), 2000);
    }, 1500);
  };

  // Build Appetize embed URL with device/OS params
  const buildEmbedUrl = () => {
    if (!appetizeUrl) return '';
    try {
      const url = new URL(appetizeUrl);
      url.searchParams.set('device', device.appetize);
      url.searchParams.set('osVersion', osVersion.id);
      url.searchParams.set('orientation', isRotated ? 'landscape' : 'portrait');
      url.searchParams.set('scale', 'auto');
      return url.toString();
    } catch {
      return appetizeUrl;
    }
  };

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
            appetizeUrl
              ? 'bg-neon-blue/10 border border-neon-blue/20'
              : 'bg-[#10b981]/10 border border-[#10b981]/20'
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full shadow-[0_0_5px_currentColor] ${
              appetizeUrl ? 'bg-neon-blue text-neon-blue' : 'bg-[#10b981] text-[#10b981]'
            }`} />
            <span className={`text-[10px] font-bold tracking-wider ${
              appetizeUrl ? 'text-neon-blue' : 'text-[#10b981]'
            }`}>
              {appetizeUrl ? 'LIVE' : 'MOCK'}
            </span>
          </div>
        </div>
      </div>

      {/* Emulator Area */}
      <div className="flex-1 flex flex-col items-center justify-start py-5 px-4 relative z-10 overflow-y-auto">

        {/* Phone Frame */}
        <motion.div
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="relative flex-shrink-0"
        >
          {/* Outer bezel */}
          <div
            className="relative rounded-[2.8rem] bg-[#111118] shadow-[0_30px_80px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.05),inset_0_0_10px_rgba(255,255,255,0.05)]"
            style={{ width: 275, height: 575, border: '7px solid #1c1c26', overflow: 'hidden' }}
          >
            {/* Glare overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-transparent pointer-events-none z-50" />

            {/* Dynamic Island / Notch */}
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

            {/* Screen Area */}
            <div className="absolute top-6 bottom-8 left-0 right-0 bg-[#0f172a] overflow-hidden">
              {/* Scanline overlay */}
              <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgba(255,255,255,0.015)_50%,transparent_100%)] bg-[length:100%_4px] pointer-events-none z-20" />

              <AnimatePresence mode="wait">
                {appetizeUrl ? (
                  /* ---- REAL Appetize.io iframe ---- */
                  <motion.div
                    key="iframe"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="w-full h-full"
                  >
                    <iframe
                      src={embedUrl}
                      className="w-full h-full border-0 block"
                      allow="camera; microphone; clipboard-write"
                      sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-downloads"
                      title="Android Emulator — Appetize.io"
                    />
                  </motion.div>
                ) : (
                  /* ---- CSS Mock App (no Appetize URL yet) ---- */
                  <motion.div
                    key="mock"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="w-full h-full flex flex-col relative"
                  >
                    {/* App Header bar */}
                    <div className="h-12 bg-[#1e293b] flex items-center px-4 shadow-md z-10 flex-shrink-0">
                      <ChevronLeft className="w-5 h-5 text-white/60" />
                      <span className="ml-3 font-medium text-white text-sm">
                        {fileName ? fileName.replace(/\.(apk|aab)$/i, '') : 'SecureVault'}
                      </span>
                    </div>

                    {/* App Content */}
                    <div className="flex-1 px-5 py-6 flex flex-col relative z-10 overflow-hidden">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 mx-auto mb-4 flex items-center justify-center shadow-lg flex-shrink-0">
                        <Lock className="w-7 h-7 text-white" />
                      </div>
                      <h2 className="text-lg font-bold text-white text-center mb-1 flex-shrink-0">Welcome Back</h2>
                      <p className="text-[11px] text-slate-400 text-center mb-5 flex-shrink-0">Sign in to access your secure vault</p>

                      <div className="space-y-3 flex-shrink-0">
                        <div>
                          <label className="text-[10px] font-medium text-slate-500 ml-1 mb-1 block">Username</label>
                          <input disabled value="admin_user" className="w-full bg-[#1e293b] border border-slate-700/60 rounded-lg px-3 py-2 text-xs text-white/80 cursor-not-allowed" />
                        </div>
                        <div>
                          <label className="text-[10px] font-medium text-slate-500 ml-1 mb-1 block">Password</label>
                          <input type="password" disabled value="••••••••" className="w-full bg-[#1e293b] border border-slate-700/60 rounded-lg px-3 py-2 text-xs text-white/80 cursor-not-allowed" />
                        </div>
                      </div>

                      {/* Toast */}
                      <AnimatePresence>
                        {loginState === 'denied' && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-slate-800 border border-slate-700 text-white text-[10px] px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap"
                          >
                            Authentication failed. Try again.
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="mt-5 flex-1 flex flex-col justify-end">
                        <motion.button
                          onClick={handleLoginClick}
                          animate={{ backgroundColor: appState === 'patched' ? '#ef4444' : '#3b82f6' }}
                          transition={{ duration: 0.4 }}
                          className="w-full py-3 rounded-xl font-semibold text-sm text-white flex items-center justify-center relative overflow-hidden"
                        >
                          {appState === 'patching' && (
                            <motion.div
                              initial={{ left: '-100%' }}
                              animate={{ left: '100%' }}
                              transition={{ duration: 1.5, ease: 'easeInOut', repeat: Infinity }}
                              className="absolute top-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12"
                            />
                          )}
                          {loginState === 'loading' ? (
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          ) : (
                            <span>{appState === 'patched' ? 'ACCESS GRANTED' : 'LOGIN'}</span>
                          )}
                        </motion.button>

                        <div className="mt-4 flex items-center justify-center gap-1 text-[10px] text-slate-500">
                          <Fingerprint className="w-3 h-3" />
                          <span>Use biometric login</span>
                        </div>
                      </div>
                    </div>

                    {/* No Appetize notice */}
                    {!fileName && (
                      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center gap-3 z-30 px-5">
                        <Smartphone className="w-8 h-8 text-white/20" />
                        <p className="text-center text-xs text-white/40 leading-relaxed">
                          Upload an APK to launch the live emulator, or configure Appetize.io for full device interaction.
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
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
              title="Fullscreen"
              className="w-7 h-7 rounded-full hover:bg-white/8 flex items-center justify-center text-muted-foreground hover:text-white transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <div className="w-px h-4 bg-white/8 mx-0.5" />
            <button
              onClick={() => { setShowLogcat((s) => !s); if (!showLogcat) setVisibleLogCount(0); }}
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
                {/* Device Model */}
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

                {/* OS Version */}
                <div>
                  <label className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-2 block">Android OS Version</label>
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

                {/* Appetize link */}
                {!appetizeUrl && (
                  <div className="pt-1 border-t border-white/5">
                    <p className="text-[11px] text-white/25 leading-relaxed">
                      For live device interaction,{' '}
                      <button
                        onClick={onOpenSettings}
                        className="text-primary/70 hover:text-primary underline-offset-2 hover:underline transition-colors"
                      >
                        configure Appetize.io
                      </button>{' '}
                      in API settings.
                    </p>
                  </div>
                )}

                {appetizeUrl && (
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
                )}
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
                  <span className="text-[9px] text-white/20 font-mono">com.example.app</span>
                </div>
                <button
                  onClick={() => setVisibleLogCount(0)}
                  className="text-[10px] text-white/25 hover:text-white/50 transition-colors flex items-center gap-1"
                >
                  <RefreshCw className="w-2.5 h-2.5" /> Clear
                </button>
              </div>
              <div
                ref={logRef}
                className="flex-1 overflow-y-auto p-2 font-mono text-[9px] space-y-[3px] scrollbar-none"
              >
                {LOG_ENTRIES.slice(0, visibleLogCount).map((entry, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="flex gap-1.5 leading-relaxed"
                  >
                    <span className="text-white/15 flex-shrink-0 tabular-nums">{entry.time}</span>
                    <span className={`font-bold flex-shrink-0 w-3 ${levelColor[entry.level] ?? 'text-white/40'}`}>{entry.level}</span>
                    <span className="text-white/30 flex-shrink-0 truncate max-w-[60px]">{entry.tag}</span>
                    <span className="text-white/50 break-all">{entry.msg}</span>
                  </motion.div>
                ))}
                {visibleLogCount < LOG_ENTRIES.length && (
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

      </div>
    </div>
  );
}
