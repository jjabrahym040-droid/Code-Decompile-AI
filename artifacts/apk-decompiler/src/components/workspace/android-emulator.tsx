import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Smartphone, RotateCw, Maximize2, Signal, Wifi, Battery,
  Terminal, Monitor, ChevronDown, RefreshCw, ExternalLink, Upload,
} from 'lucide-react';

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
  D: 'text-gray-500',
  I: 'text-green-700',
  W: 'text-yellow-700',
  E: 'text-red-700',
};

interface Props {
  appState: string;
  setAppState: (s: 'initial' | 'patching' | 'patched') => void;
  fileName?: string;
  packageName?: string | null;
}

type EmulatorState = 'ready' | 'live';
function getEmulatorState(publicKey: string): EmulatorState { return publicKey ? 'live' : 'ready'; }

export default function AndroidEmulator({ appState, setAppState, fileName, packageName }: Props) {
  const [publicKey, setPublicKey] = useState('');
  const [device, setDevice] = useState<typeof DEVICES[number]>(DEVICES[0]);
  const [osVersion, setOsVersion] = useState<typeof OS_VERSIONS[number]>(OS_VERSIONS[0]);
  const [showDeviceSettings, setShowDeviceSettings] = useState(false);
  const [showLogcat, setShowLogcat] = useState(false);
  const [logEntries, setLogEntries] = useState<string[]>([]);
  const [isRotated, setIsRotated] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  const refresh = () => { setPublicKey(localStorage.getItem('apk_public_key') ?? ''); };
  useEffect(() => { refresh(); }, []);
  useEffect(() => { window.addEventListener('storage', refresh); return () => window.removeEventListener('storage', refresh); }, []);

  useEffect(() => {
    if (!showLogcat) return;
    const pkg = packageName ?? (fileName ? fileName.replace(/\.(apk|aab)$/i, '') : 'com.example.app');
    const entries = [
      `I/ActivityManager: Start proc ${pkg} for activity`,
      `D/ViewRootImpl: handleAppVisibility mAppVisible=true`,
      `I/ActivityManager: Displayed ${pkg}/.MainActivity: +312ms`,
      `W/NetworkSecConfig: No Network Security Config specified`,
      `D/OpenGLRenderer: Swap behavior 1`,
      `W/Choreographer: Skipped 28 frames! Too much work on main thread`,
      `E/SQLiteLog: no such table: user_sessions (code 1)`,
      `W/SSLSocket: SSL handshake aborted: I/O error`,
      `I/System.out: [HARDCODED STRING] API_ENDPOINT found in ${pkg}`,
      `E/API_CLIENT: HTTP 401 Unauthorized at /auth/token`,
      `W/Analytics: Failed to send event batch: network unavailable`,
      `D/APKai: Decompilation complete — ${pkg}`,
    ];
    let i = 0;
    const id = setInterval(() => { if (i >= entries.length) { clearInterval(id); return; } setLogEntries((p) => [...p, entries[i++]]); }, 500);
    return () => clearInterval(id);
  }, [showLogcat, packageName, fileName]);

  useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [logEntries]);

  const buildEmbedUrl = () => {
    if (!publicKey) return '';
    return `https://appetize.io/embed/${publicKey}?${new URLSearchParams({
      platform: 'android', device: device.appetize, osVersion: osVersion.id,
      orientation: isRotated ? 'landscape' : 'portrait', scale: 'auto', embed: 'true',
    })}`;
  };

  const buildDirectUrl = () => {
    if (!publicKey) return '';
    return `https://appetize.io/app/${publicKey}?${new URLSearchParams({
      platform: 'android', device: device.appetize, osVersion: osVersion.id,
    })}`;
  };

  const emulatorState: EmulatorState = getEmulatorState(publicKey);
  const embedUrl = buildEmbedUrl();
  const directUrl = buildDirectUrl();
  const osNumber = osVersion.label.split(' ')[1];

  return (
    <div dir="rtl" className="flex flex-col h-full bg-gray-50">
      {/* Panel Header */}
      <div className="h-14 border-b-2 border-black flex items-center px-5 justify-between bg-white flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Smartphone className="w-5 h-5 text-black flex-shrink-0" />
          <div className="min-w-0">
            <span className="font-black text-black text-base">المحاكي الحي · Android {osNumber}</span>
            {fileName && (
              <span className="mr-2 text-xs text-gray-400 font-mono truncate hidden lg:inline">{fileName}</span>
            )}
          </div>
        </div>
        <div className={`px-3 py-1.5 rounded-xl border-2 flex items-center gap-2 ${
          emulatorState === 'live' ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50'
        }`}>
          <div className={`w-2 h-2 rounded-full ${emulatorState === 'live' ? 'bg-green-500' : 'bg-gray-300'}`} />
          <span className={`text-xs font-black tracking-wider ${emulatorState === 'live' ? 'text-green-700' : 'text-gray-400'}`}>
            {emulatorState === 'live' ? 'مباشر' : 'جاهز'}
          </span>
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 flex flex-col items-center justify-center py-6 px-4 relative z-10 overflow-y-auto">
        <AnimatePresence mode="wait">

          {/* STATE: READY */}
          {emulatorState === 'ready' && (
            <motion.div key="ready" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="w-full max-w-sm">
              <div className="rounded-2xl border-2 border-black bg-white shadow-sm overflow-hidden">
                <div className="h-2 bg-black" />
                <div className="p-8 space-y-6">
                  <div className="flex flex-col items-center gap-4 text-center">
                    <div className="w-16 h-16 rounded-2xl border-2 border-black bg-gray-50 flex items-center justify-center">
                      <Upload className="w-8 h-8 text-black" />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-black">ارفع ملف APK للتشغيل</h2>
                      <p className="text-sm text-gray-500 font-medium mt-1">جهاز أندرويد سحابي حقيقي داخل المتصفح</p>
                    </div>
                  </div>

                  <div className="border-2 border-gray-200 rounded-xl p-5 space-y-3 bg-gray-50">
                    <p className="text-sm font-bold text-black">كيف يعمل</p>
                    <ol className="space-y-2">
                      {[
                        'ارجع وارفع ملف .apk أو .aab',
                        'يُرسل الملف إلى Appetize عبر خادمنا',
                        'يعمل جهاز أندرويد حقيقي هنا — تفاعلي بالكامل',
                      ].map((step, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-gray-600 font-medium">
                          <span className="w-6 h-6 rounded-full border-2 border-black bg-white flex items-center justify-center text-xs font-black text-black flex-shrink-0 mt-0.5">{i + 1}</span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>

                  <a href="/" className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border-2 border-black bg-black text-white hover:bg-gray-800 transition-colors font-bold text-sm">
                    <Upload className="w-4 h-4" />
                    رفع ملف APK
                  </a>

                  <a href="https://appetize.io" target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1 text-sm text-gray-400 hover:text-black transition-colors font-medium"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    إدارة التطبيقات على Appetize.io
                  </a>
                </div>
              </div>
            </motion.div>
          )}

          {/* STATE: LIVE */}
          {emulatorState === 'live' && (
            <motion.div key="live" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center w-full">

              {/* Phone Frame */}
              <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} className="relative flex-shrink-0">
                <div
                  className="relative rounded-[2.8rem] shadow-2xl"
                  style={{ width: 275, height: 575, border: '8px solid #111', background: '#111', overflow: 'hidden' }}
                >
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-[#111] rounded-b-2xl z-40 flex justify-center items-end pb-1.5">
                    <div className="w-10 h-1.5 rounded-full bg-black/60" />
                    <div className="absolute right-7 top-1.5 w-2.5 h-2.5 rounded-full bg-[#0a0a0a] border border-white/5" />
                  </div>
                  <div className="h-6 w-full bg-black/80 text-white flex items-center justify-between px-5 text-[9px] font-bold z-30 relative">
                    <span>12:47</span>
                    <div className="flex items-center gap-1">
                      <Signal className="w-2.5 h-2.5" /><Wifi className="w-2.5 h-2.5" /><Battery className="w-2.5 h-2.5" />
                    </div>
                  </div>
                  <div className="absolute top-6 bottom-8 left-0 right-0 bg-black overflow-hidden">
                    <iframe
                      src={embedUrl}
                      className="w-full h-full border-0 block"
                      allow="camera; microphone; clipboard-write"
                      sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-downloads"
                      title={`محاكي أندرويد — ${fileName ?? 'APK'}`}
                    />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 h-8 bg-black/90 flex items-center justify-around px-10 z-30 pb-1">
                    <div className="w-2.5 h-2.5 rounded-sm bg-white/30" />
                    <div className="w-8 h-1 rounded-full bg-white/30" />
                    <div className="w-2.5 h-2.5 border-[1.5px] border-white/30 rounded-sm" />
                  </div>
                  <div className="absolute right-[-11px] top-[96px] w-[4px] h-12 bg-[#222] rounded-r" />
                  <div className="absolute left-[-11px] top-[80px] w-[4px] h-8 bg-[#222] rounded-l" />
                  <div className="absolute left-[-11px] top-[120px] w-[4px] h-8 bg-[#222] rounded-l" />
                </div>
              </motion.div>

              {/* Controls */}
              <div className="mt-5 flex items-center gap-2.5 flex-shrink-0 flex-wrap justify-center">
                <div className="flex items-center gap-1 bg-white border-2 border-black px-2.5 py-1.5 rounded-xl">
                  <button onClick={() => setIsRotated((r) => !r)} title="تدوير الجهاز"
                    className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-black transition-colors">
                    <RotateCw className="w-4 h-4" />
                  </button>
                  <button onClick={() => window.open(embedUrl.replace('embed=true&', ''), '_blank')} title="ملء الشاشة"
                    className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-black transition-colors">
                    <Maximize2 className="w-4 h-4" />
                  </button>
                  <div className="w-px h-5 bg-gray-200 mx-0.5" />
                  <button onClick={() => { setShowLogcat((s) => !s); if (!showLogcat) setLogEntries([]); }}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${showLogcat ? 'text-green-700 bg-green-50' : 'text-black hover:bg-gray-100'}`}>
                    <Terminal className="w-3.5 h-3.5" />
                    Logcat
                  </button>
                </div>

                <button onClick={() => setShowDeviceSettings((s) => !s)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border-2 transition-all ${showDeviceSettings ? 'border-black bg-black text-white' : 'border-black bg-white text-black hover:bg-gray-50'}`}>
                  <Monitor className="w-3.5 h-3.5" />
                  إعدادات الجهاز
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDeviceSettings ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {/* Fallback open button */}
              <a href={directUrl} target="_blank" rel="noopener noreferrer"
                className="mt-3 flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-black bg-white text-black hover:bg-black hover:text-white transition-colors text-sm font-bold"
              >
                <ExternalLink className="w-4 h-4" />
                تشغيل المحاكي في صفحة مستقلة
              </a>

              {/* Device Settings Dropdown */}
              <AnimatePresence>
                {showDeviceSettings && (
                  <motion.div initial={{ opacity: 0, y: -8, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, y: -8, height: 0 }}
                    className="mt-3 w-[275px] bg-white border-2 border-black rounded-2xl overflow-hidden flex-shrink-0">
                    <div className="p-4 space-y-4">
                      <div>
                        <label className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2 block">نوع الجهاز</label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {DEVICES.map((d) => (
                            <button key={d.id} onClick={() => setDevice(d)}
                              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border-2 ${device.id === d.id ? 'border-black bg-black text-white' : 'border-gray-200 text-gray-600 hover:border-black hover:text-black'}`}>
                              {d.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2 block">إصدار Android</label>
                        <div className="grid grid-cols-4 gap-1.5">
                          {OS_VERSIONS.map((v) => (
                            <button key={v.id} onClick={() => setOsVersion(v)}
                              className={`px-2 py-2 rounded-xl text-xs font-bold transition-all border-2 ${osVersion.id === v.id ? 'border-black bg-black text-white' : 'border-gray-200 text-gray-600 hover:border-black hover:text-black'}`}>
                              {v.label.split(' ')[1]}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="pt-1 border-t-2 border-gray-100">
                        <a href="https://appetize.io" target="_blank" rel="noopener noreferrer"
                          className="text-sm text-gray-500 hover:text-black flex items-center gap-1.5 transition-colors font-medium">
                          <ExternalLink className="w-3.5 h-3.5" />
                          إدارة على Appetize.io
                        </a>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Logcat */}
              <AnimatePresence>
                {showLogcat && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 220 }} exit={{ opacity: 0, height: 0 }}
                    className="mt-3 w-[275px] bg-gray-900 border-2 border-black rounded-2xl overflow-hidden flex-shrink-0 flex flex-col">
                    <div className="flex items-center justify-between px-3 py-2 border-b border-gray-700 flex-shrink-0">
                      <div className="flex items-center gap-2">
                        <Terminal className="w-3.5 h-3.5 text-green-400" />
                        <span className="text-xs font-mono font-bold text-gray-300">Logcat</span>
                        {packageName && <span className="text-[9px] text-gray-500 font-mono truncate max-w-[90px]">{packageName}</span>}
                      </div>
                      <button onClick={() => setLogEntries([])} className="text-xs text-gray-500 hover:text-gray-300 transition-colors flex items-center gap-1 font-medium">
                        <RefreshCw className="w-2.5 h-2.5" /> مسح
                      </button>
                    </div>
                    <div ref={logRef} className="flex-1 overflow-y-auto p-2 font-mono text-[9px] space-y-[3px]">
                      {logEntries.map((entry, i) => {
                        const level = entry.match(/^([DIWE])\//)?.[1] ?? 'D';
                        return (
                          <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-1.5 leading-relaxed">
                            <span className={`font-bold flex-shrink-0 w-3 ${levelColor[level] ?? 'text-gray-400'}`}>{level}</span>
                            <span className="text-gray-300 break-all">{entry.replace(/^[DIWE]\//, '')}</span>
                          </motion.div>
                        );
                      })}
                      {logEntries.length === 0 && (
                        <div className="flex gap-1 pt-1">
                          {[0, 100, 200].map((d, i) => (
                            <div key={i} className="w-1 h-1 rounded-full bg-green-400 animate-bounce" style={{ animationDelay: `${d}ms` }} />
                          ))}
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
