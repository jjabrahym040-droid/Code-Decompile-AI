import { useState, useRef } from 'react';
import { useLocation, Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { FileCode2, ArrowUp, Plus, X, TerminalSquare, Layers, Code2, PlaySquare, Upload, AlertTriangle, Settings2 } from 'lucide-react';
import { fileStore } from '@/lib/file-store';
import { loadConfig } from '@/components/workspace/api-config-panel';
import ApiConfigPanel from '@/components/workspace/api-config-panel';

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type Phase = 'uploading' | 'processing' | 'launching';

const phaseLabel: Record<Phase, string> = {
  uploading: 'Uploading APK to Appetize…',
  processing: 'Appetize is processing…',
  launching: 'Launching workspace…',
};

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState('');
  const [configOpen, setConfigOpen] = useState(false);

  // Upload state
  const [isLaunching, setIsLaunching] = useState(false);
  const [phase, setPhase] = useState<Phase>('uploading');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedBytes, setUploadedBytes] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setError(null);
    fileStore.set(file);
    localStorage.setItem('apk_file', JSON.stringify({ name: file.name, size: file.size }));
    // Clear stale publicKey from a previous upload
    localStorage.removeItem('apk_public_key');
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    fileStore.clear();
    localStorage.removeItem('apk_file');
    localStorage.removeItem('apk_public_key');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleLaunch = async () => {
    if (!selectedFile && !prompt.trim()) return;
    const cfg = loadConfig();

    // If no file or no token, go straight to workspace (setup prompt shown there)
    if (!selectedFile || !cfg.appetizeToken) {
      setLocation('/workspace');
      return;
    }

    // Real upload flow
    setIsLaunching(true);
    setError(null);
    setPhase('uploading');
    setUploadProgress(0);
    setUploadedBytes(0);

    try {
      const publicKey = await uploadToAppetize(
        selectedFile,
        cfg.appetizeToken,
        (loaded, total) => {
          setUploadedBytes(loaded);
          setUploadProgress(Math.round((loaded / total) * 100));
        },
      );
      localStorage.setItem('apk_public_key', publicKey);
      setPhase('launching');
      setTimeout(() => setLocation('/workspace'), 700);
    } catch (err) {
      setIsLaunching(false);
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const canLaunch = !!selectedFile || !!prompt.trim();

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center overflow-hidden bg-circuit selection:bg-primary/30">
      <input
        ref={fileInputRef}
        type="file"
        accept=".apk,.aab"
        className="hidden"
        onChange={handleFileChange}
      />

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
          <Link href="/docs" className="text-muted-foreground hover:text-white transition-colors">Docs</Link>
          <Link href="/github" className="text-muted-foreground hover:text-white transition-colors">GitHub</Link>
          <button
            onClick={() => setConfigOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 hover:shadow-[0_0_15px_rgba(124,58,237,0.3)] transition-all"
          >
            <Settings2 className="w-4 h-4" />
            Configure API Keys
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {!isLaunching && (
          <motion.main
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 flex flex-col items-center justify-center w-full max-w-4xl px-6 relative z-10 pb-20"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-8 inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md"
            >
              <div className="w-2 h-2 rounded-full bg-[#10b981] shadow-[0_0_8px_#10b981] animate-pulse" />
              <span className="text-xs font-medium text-muted-foreground">Real cloud Android emulation via Appetize.io</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-5xl md:text-7xl font-bold text-center tracking-tight leading-[1.1] mb-6"
            >
              <span className="text-white">APK AI Decompiler</span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-purple to-neon-blue">
                &amp; Emulator
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-lg md:text-xl text-muted-foreground text-center max-w-2xl mb-12"
            >
              Upload any Android APK. Decompile. Analyze. Run in a real cloud device — no root, no emulator install required.
            </motion.p>

            {/* Error banner */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="w-full max-w-3xl mb-4 flex items-start gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30"
                >
                  <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-red-300 font-medium">Upload failed</p>
                    <p className="text-xs text-red-400/70 mt-0.5 break-words">{error}</p>
                  </div>
                  <button onClick={() => setError(null)} className="text-red-400/50 hover:text-red-300 transition-colors flex-shrink-0">
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Prompt Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="w-full max-w-3xl relative group"
            >
              <div className="absolute -inset-[1px] rounded-[32px] bg-gradient-to-r from-neon-purple/50 to-neon-blue/50 opacity-20 group-hover:opacity-40 blur-sm transition-opacity duration-500" />

              <div className="relative w-full rounded-[32px] bg-[#0d0d1a]/80 backdrop-blur-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col transition-all duration-300 focus-within:border-primary/50 focus-within:shadow-[0_0_30px_rgba(124,58,237,0.15)]">

                <AnimatePresence>
                  {selectedFile && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      className="px-6 flex items-center"
                    >
                      <div className="inline-flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-xl bg-primary/10 border border-primary/20">
                        <FileCode2 className="w-4 h-4 text-neon-blue flex-shrink-0" />
                        <span className="text-sm font-medium text-white/90 font-mono truncate max-w-[280px]">{selectedFile.name}</span>
                        <span className="text-xs text-muted-foreground flex-shrink-0">— {formatFileSize(selectedFile.size)}</span>
                        <button
                          onClick={handleRemoveFile}
                          className="w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors text-muted-foreground hover:text-white ml-2 flex-shrink-0"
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
                  placeholder="Describe what you want to analyze, or just upload your APK to start…"
                  className="w-full bg-transparent text-white/90 placeholder:text-muted-foreground/60 resize-none outline-none py-6 px-6 text-lg min-h-[120px]"
                />

                <div className="flex items-center justify-between px-4 pb-4">
                  <motion.button
                    onClick={() => fileInputRef.current?.click()}
                    whileTap={{ scale: 0.92 }}
                    disabled={!!selectedFile}
                    className="group/btn relative flex items-center gap-2 px-3 py-2 rounded-full hover:bg-white/5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <motion.div
                      whileTap={{ scale: 0.85 }}
                      className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center group-hover/btn:border-primary/50 group-hover/btn:text-primary transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </motion.div>
                    <span className="text-sm font-medium text-muted-foreground group-hover/btn:text-white transition-colors">
                      {selectedFile ? 'File attached' : 'Attach APK/AAB'}
                    </span>
                  </motion.button>

                  <motion.button
                    onClick={handleLaunch}
                    disabled={!canLaunch}
                    whileHover={canLaunch ? { scale: 1.05 } : {}}
                    whileTap={canLaunch ? { scale: 0.95 } : {}}
                    className="relative w-12 h-12 rounded-full bg-gradient-to-r from-neon-purple to-neon-blue text-white flex items-center justify-center shadow-[0_0_20px_rgba(124,58,237,0.4)] hover:shadow-[0_0_30px_rgba(124,58,237,0.6)] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-[0_0_20px_rgba(124,58,237,0.4)]"
                  >
                    <ArrowUp className="w-5 h-5" />
                  </motion.button>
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
                { icon: <Upload className="w-3.5 h-3.5" />, text: 'No Root Required' },
                { icon: <TerminalSquare className="w-3.5 h-3.5" />, text: 'AI-Powered Analysis' },
                { icon: <PlaySquare className="w-3.5 h-3.5" />, text: 'Real Cloud Device' },
                { icon: <Layers className="w-3.5 h-3.5" />, text: 'Export Modified APK' },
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

      {/* Upload Progress Overlay */}
      <AnimatePresence>
        {isLaunching && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#050508]"
          >
            <div className="absolute inset-0 bg-circuit opacity-30" />
            <div className="relative z-10 flex flex-col items-center gap-6 w-full max-w-md px-8">
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-14 h-14 rounded-2xl bg-primary/20 border border-primary/50 flex items-center justify-center"
              >
                <Code2 className="w-7 h-7 text-primary" />
              </motion.div>

              {selectedFile && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
                  <FileCode2 className="w-4 h-4 text-neon-blue" />
                  <span className="text-sm font-mono text-white/80 truncate max-w-[280px]">{selectedFile.name}</span>
                </div>
              )}

              <motion.div
                key={phase}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-mono text-sm text-primary tracking-widest uppercase"
              >
                {phaseLabel[phase]}
              </motion.div>

              <div className="w-full space-y-2">
                <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-neon-purple to-neon-blue shadow-[0_0_10px_rgba(124,58,237,0.6)]"
                    style={{ width: `${uploadProgress}%` }}
                    transition={{ ease: 'easeOut' }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs font-mono text-white/30">
                  <span>{formatFileSize(uploadedBytes)}</span>
                  <span>{uploadProgress}%</span>
                  {selectedFile && <span>{formatFileSize(selectedFile.size)}</span>}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ApiConfigPanel isOpen={configOpen} onClose={() => setConfigOpen(false)} />
    </div>
  );
}

/**
 * Upload APK to Appetize.io via the backend proxy.
 * Returns the publicKey of the uploaded app.
 */
async function uploadToAppetize(
  file: File,
  token: string,
  onProgress: (loaded: number, total: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file, file.name);
    formData.append('token', token);

    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) onProgress(e.loaded, e.total);
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText) as { publicKey?: string; error?: string };
          if (data.publicKey) {
            resolve(data.publicKey);
          } else {
            reject(new Error(data.error ?? 'Appetize did not return a publicKey'));
          }
        } catch {
          reject(new Error('Invalid response from server'));
        }
      } else {
        let msg = `Server error ${xhr.status}`;
        try {
          const d = JSON.parse(xhr.responseText) as { error?: string; detail?: string };
          msg = d.detail ?? d.error ?? msg;
        } catch {}
        reject(new Error(msg));
      }
    });

    xhr.addEventListener('error', () => reject(new Error('Network error — could not reach the upload server')));
    xhr.addEventListener('abort', () => reject(new Error('Upload cancelled')));

    xhr.open('POST', '/api/appetize/upload');
    xhr.send(formData);
  });
}
