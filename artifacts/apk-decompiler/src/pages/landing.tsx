import { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { FileCode2, ArrowUp, Plus, X, Upload, TerminalSquare, Layers, Code2, PlaySquare } from 'lucide-react';

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const [hasFile, setHasFile] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [prompt, setPrompt] = useState("");

  const handleLaunch = () => {
    setIsLaunching(true);
    setTimeout(() => {
      setLocation('/workspace');
    }, 1200);
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center overflow-hidden bg-circuit selection:bg-primary/30">
      {/* Background gradients */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[600px] opacity-40 blur-[120px] pointer-events-none rounded-[100%] bg-gradient-to-r from-neon-purple to-neon-blue mix-blend-screen" />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] opacity-20 blur-[100px] pointer-events-none rounded-full bg-neon-purple/50" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] opacity-20 blur-[100px] pointer-events-none rounded-full bg-neon-blue/50" />

      {/* Nav */}
      <nav className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between z-10 relative">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
            <TerminalSquare className="w-5 h-5 text-primary" />
          </div>
          <span className="font-mono text-xl font-bold tracking-tight text-white">APK<span className="text-primary">ai</span></span>
        </div>
        <div className="flex items-center gap-6 text-sm font-medium">
          <Link href="/docs" className="text-muted-foreground hover:text-white transition-colors cursor-pointer">Docs</Link>
          <Link href="/github" className="text-muted-foreground hover:text-white transition-colors cursor-pointer">GitHub</Link>
          <button className="px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 hover:shadow-[0_0_15px_rgba(124,58,237,0.3)] transition-all">
            Get Started
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <AnimatePresence>
        {!isLaunching && (
          <motion.main 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 flex flex-col items-center justify-center w-full max-w-4xl px-6 relative z-10 pb-20"
          >
            {/* Tagline */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-8 inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md"
            >
              <div className="w-2 h-2 rounded-full bg-[#10b981] shadow-[0_0_8px_#10b981] animate-pulse" />
              <span className="text-xs font-medium text-muted-foreground">Powered by Gemini Code-Agent</span>
            </motion.div>

            {/* Title */}
            <motion.h1 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-5xl md:text-7xl font-bold text-center tracking-tight leading-[1.1] mb-6"
            >
              <span className="text-white">APK AI Decompiler</span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-purple to-neon-blue">
                & Emulator
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-lg md:text-xl text-muted-foreground text-center max-w-2xl mb-12"
            >
              Upload any Android APK. Decompile. Analyze. Modify with AI. No root required.
            </motion.p>

            {/* Prompt Bar */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="w-full max-w-3xl relative group"
            >
              <div className="absolute -inset-[1px] rounded-[32px] bg-gradient-to-r from-neon-purple/50 to-neon-blue/50 opacity-20 group-hover:opacity-40 blur-sm transition-opacity duration-500" />
              
              <div className="relative w-full rounded-[32px] bg-[#0d0d1a]/80 backdrop-blur-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col transition-all duration-300 focus-within:border-primary/50 focus-within:shadow-[0_0_30px_rgba(124,58,237,0.15)]">
                
                {/* File Attachment Pill */}
                <AnimatePresence>
                  {hasFile && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: "auto", marginTop: 16 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      className="px-6 flex items-center"
                    >
                      <div className="inline-flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-xl bg-white/5 border border-white/10">
                        <FileCode2 className="w-4 h-4 text-neon-blue" />
                        <span className="text-sm font-medium text-white/90 font-mono">com.example.myapp.apk</span>
                        <span className="text-xs text-muted-foreground">— 12.4 MB</span>
                        <button 
                          onClick={() => setHasFile(false)}
                          className="w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors text-muted-foreground hover:text-white ml-2"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe what you want to modify, or just upload your APK to start..."
                  className="w-full bg-transparent text-white/90 placeholder:text-muted-foreground/60 resize-none outline-none py-6 px-6 text-lg min-h-[120px]"
                />
                
                <div className="flex items-center justify-between px-4 pb-4">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setHasFile(true)}
                      disabled={hasFile}
                      className="group/btn relative flex items-center gap-2 px-3 py-2 rounded-full hover:bg-white/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center group-hover/btn:border-primary/50 group-hover/btn:text-primary transition-colors">
                        <Plus className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-medium text-muted-foreground group-hover/btn:text-white transition-colors">Attach APK/AAB</span>
                    </button>
                  </div>

                  <button 
                    onClick={handleLaunch}
                    disabled={!hasFile && !prompt}
                    className="relative w-12 h-12 rounded-full bg-gradient-to-r from-neon-purple to-neon-blue text-white flex items-center justify-center shadow-[0_0_20px_rgba(124,58,237,0.4)] hover:shadow-[0_0_30px_rgba(124,58,237,0.6)] hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-[0_0_20px_rgba(124,58,237,0.4)] disabled:cursor-not-allowed"
                  >
                    <ArrowUp className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Feature Pills */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap items-center justify-center gap-3 mt-8"
            >
              {[
                { icon: <Upload className="w-3.5 h-3.5" />, text: "No Root Required" },
                { icon: <TerminalSquare className="w-3.5 h-3.5" />, text: "AI-Powered" },
                { icon: <PlaySquare className="w-3.5 h-3.5" />, text: "Real-time Preview" },
                { icon: <Layers className="w-3.5 h-3.5" />, text: "Export Modified APK" }
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs font-medium text-muted-foreground">
                  <span className="text-primary">{feature.icon}</span>
                  {feature.text}
                </div>
              ))}
            </motion.div>

          </motion.main>
        )}
      </AnimatePresence>

      {/* Launch Overlay Transition */}
      <AnimatePresence>
        {isLaunching && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background"
          >
            <div className="absolute inset-0 bg-circuit opacity-50" />
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className="absolute top-1/2 left-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent -translate-y-1/2 shadow-[0_0_20px_rgba(124,58,237,0.8)]"
            />
            <div className="flex flex-col items-center gap-4 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/50 flex items-center justify-center animate-pulse">
                <Code2 className="w-6 h-6 text-primary" />
              </div>
              <div className="font-mono text-sm text-primary tracking-widest uppercase">INITIALIZING WORKSPACE</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
