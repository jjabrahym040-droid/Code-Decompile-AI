import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone, RotateCw, Maximize2, Signal, Wifi, Battery, ChevronLeft, Fingerprint, Lock } from 'lucide-react';

export default function AndroidEmulator({ appState, setAppState }: { appState: string, setAppState: (s: any) => void }) {
  const [isHovered, setIsHovered] = useState(false);
  const [loginState, setLoginState] = useState<'idle' | 'loading' | 'denied'>('idle');

  const handleLoginClick = () => {
    if (appState === 'patched') return;
    
    setLoginState('loading');
    setTimeout(() => {
      setLoginState('denied');
      setTimeout(() => {
        setLoginState('idle');
      }, 2000);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <div className="h-14 border-b border-white/10 flex items-center px-6 justify-between bg-black/20 z-20 relative backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Smartphone className="w-5 h-5 text-neon-blue" />
          <span className="font-medium text-sm text-white/90">Live Emulator Preview · Android 14</span>
        </div>
        <div className="px-2.5 py-1 rounded-full bg-[#10b981]/10 border border-[#10b981]/20 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#10b981] shadow-[0_0_5px_#10b981]" />
          <span className="text-[10px] font-bold text-[#10b981] tracking-wider">RUNNING</span>
        </div>
      </div>

      {/* Emulator Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 relative z-10">
        
        {/* The Phone */}
        <motion.div 
          animate={{ 
            y: [0, -8, 0],
            rotateX: isHovered ? 5 : 0,
            rotateY: isHovered ? -5 : 0,
          }}
          transition={{ 
            y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
            rotateX: { duration: 0.3 },
            rotateY: { duration: 0.3 }
          }}
          onHoverStart={() => setIsHovered(true)}
          onHoverEnd={() => setIsHovered(false)}
          className="relative w-[320px] h-[650px] rounded-[3rem] bg-black border-[8px] border-[#1a1a24] shadow-[0_0_50px_rgba(0,0,0,0.5),inset_0_0_10px_rgba(255,255,255,0.1)] overflow-hidden flex flex-col perspective-[1000px] transform-gpu"
        >
          {/* Glare effect */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-transparent pointer-events-none z-50" />
          
          {/* Camera Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#1a1a24] rounded-b-2xl z-40 flex justify-center items-end pb-1.5">
            <div className="w-12 h-1.5 rounded-full bg-black/50" />
            <div className="absolute right-8 top-1.5 w-3 h-3 rounded-full bg-[#0a0a0f] border border-white/5" />
          </div>

          {/* Android Status Bar */}
          <div className="h-7 w-full bg-[#0f172a] text-white/90 flex items-center justify-between px-6 text-[10px] font-medium z-30">
            <span>12:47</span>
            <div className="flex items-center gap-1.5">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <Battery className="w-3 h-3" />
            </div>
          </div>

          {/* Mock App UI */}
          <div className="flex-1 bg-[#0f172a] flex flex-col relative">
            {/* Scanline overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0),rgba(255,255,255,0.03)_50%,rgba(255,255,255,0)_100%)] bg-[length:100%_4px] pointer-events-none z-20" />
            <div className="absolute w-full h-[10px] bg-primary/20 blur-sm pointer-events-none z-20 animate-[scanline_3s_linear_infinite]" />

            {/* App Header */}
            <div className="h-14 bg-[#1e293b] flex items-center px-4 shadow-md relative z-10">
              <ChevronLeft className="w-5 h-5 text-white/70" />
              <span className="ml-4 font-medium text-white">SecureVault</span>
            </div>

            {/* App Content */}
            <div className="flex-1 px-6 py-10 flex flex-col relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 mx-auto mb-6 flex items-center justify-center shadow-lg">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold text-white text-center mb-2">Welcome Back</h2>
              <p className="text-sm text-slate-400 text-center mb-8">Sign in to access your secure files</p>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-400 ml-1 mb-1 block">Username</label>
                  <input type="text" disabled value="admin_user" className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-sm text-white" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-400 ml-1 mb-1 block">Password</label>
                  <input type="password" disabled value="••••••••••••" className="w-full bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 text-sm text-white" />
                </div>
              </div>

              {/* Toast Notification */}
              <AnimatePresence>
                {loginState === 'denied' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-4 py-2 rounded-full shadow-lg whitespace-nowrap border border-slate-700"
                  >
                    Authentication failed. Try again.
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-8 flex-1 flex flex-col justify-end pb-4">
                <motion.button 
                  onClick={handleLoginClick}
                  animate={{
                    backgroundColor: appState === 'patched' ? '#ef4444' : '#3b82f6',
                    scale: loginState === 'loading' ? 0.98 : 1
                  }}
                  transition={{ duration: 0.3 }}
                  className="w-full py-3.5 rounded-xl font-medium text-white flex items-center justify-center relative overflow-hidden"
                >
                  {/* Highlight overlay */}
                  {appState === 'patching' && (
                    <motion.div 
                      initial={{ left: '-100%' }}
                      animate={{ left: '100%' }}
                      transition={{ duration: 1.5, ease: "easeInOut", repeat: Infinity }}
                      className="absolute top-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12"
                    />
                  )}
                  
                  {loginState === 'loading' ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <span>{appState === 'patched' ? 'ACCESS GRANTED' : 'LOGIN'}</span>
                  )}
                </motion.button>

                <div className="mt-6 flex items-center justify-center gap-1 text-xs text-slate-400">
                  <Fingerprint className="w-3.5 h-3.5" />
                  <span>Use biometric login</span>
                </div>
              </div>
            </div>

            {/* Android Navigation Bar */}
            <div className="h-10 bg-black w-full flex items-center justify-around px-12 z-30 pb-2">
              <div className="w-3 h-3 rounded-sm bg-white/40" />
              <div className="w-10 h-1.5 rounded-full bg-white/40" />
              <div className="w-3 h-3 border-2 border-white/40 rounded-sm" />
            </div>
          </div>
        </motion.div>

        {/* Emulator Controls */}
        <div className="mt-8 flex items-center gap-4 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
          <button className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-muted-foreground hover:text-white transition-colors">
            <RotateCw className="w-4 h-4" />
          </button>
          <button className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-muted-foreground hover:text-white transition-colors">
            <Maximize2 className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-white/10 mx-2" />
          <span className="text-xs font-mono text-muted-foreground">720x1600 · 320dpi</span>
        </div>

      </div>
    </div>
  );
}
