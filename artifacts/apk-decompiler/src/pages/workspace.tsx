import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'wouter';
import { ArrowLeft, Settings2, TerminalSquare } from 'lucide-react';
import AiChat from '@/components/workspace/ai-chat';
import AndroidEmulator from '@/components/workspace/android-emulator';
import ApiConfigPanel from '@/components/workspace/api-config-panel';
import { fileStore } from '@/lib/file-store';
import type { ApkMetadata } from '@/lib/apk-parser';

interface FileInfo { name: string; size: number; }

export default function WorkspacePage() {
  const [appState, setAppState] = useState<'initial' | 'patching' | 'patched'>('initial');
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [parsedMeta, setParsedMeta] = useState<ApkMetadata | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [configVersion, setConfigVersion] = useState(0); // increment to signal emulator to refresh

  useEffect(() => {
    // In-memory File object (same session, no refresh)
    const f = fileStore.get();
    if (f) {
      setApkFile(f);
      setFileInfo({ name: f.name, size: f.size });
    } else {
      // Fallback: metadata only (after page refresh)
      try {
        const stored = localStorage.getItem('apk_file');
        if (stored) setFileInfo(JSON.parse(stored));
      } catch {}
    }
  }, []);

  const handleConfigSaved = () => setConfigVersion((v) => v + 1);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col h-screen w-full overflow-hidden bg-[#050508]"
    >
      {/* Global top bar */}
      <div className="h-10 bg-black/40 border-b border-white/[0.06] flex items-center justify-between px-4 flex-shrink-0 z-30 relative backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-white/30 hover:text-white transition-colors group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <TerminalSquare className="w-3.5 h-3.5 text-primary/70" />
            <span className="text-xs font-mono font-bold text-white/60">APK<span className="text-primary/80">ai</span></span>
          </Link>

          {fileInfo && (
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="font-mono text-primary/90 truncate max-w-[220px]">{fileInfo.name}</span>
              {parsedMeta?.packageName && (
                <span className="text-white/30 font-mono hidden sm:inline">{parsedMeta.packageName}</span>
              )}
              <span className="text-white/25 hidden sm:inline">
                {fileInfo.size >= 1024 * 1024
                  ? `${(fileInfo.size / 1024 / 1024).toFixed(1)} MB`
                  : `${(fileInfo.size / 1024).toFixed(0)} KB`}
              </span>
            </div>
          )}
        </div>

        <button
          onClick={() => setSettingsOpen(true)}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full hover:bg-white/6 text-white/30 hover:text-white transition-colors text-xs"
        >
          <Settings2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">API Config</span>
        </button>
      </div>

      {/* Split layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: AI Chat */}
        <div className="w-1/2 h-full border-r border-white/[0.07] flex flex-col bg-[#0a0a0f]/90 backdrop-blur-xl relative z-10">
          <AiChat
            appState={appState}
            setAppState={setAppState}
            fileName={fileInfo?.name}
            apkFile={apkFile}
            onMetaParsed={(meta) => setParsedMeta(meta)}
          />
        </div>

        {/* Right: Emulator */}
        <div className="w-1/2 h-full flex flex-col bg-[#08080c] relative z-10 overflow-hidden">
          <div className="absolute inset-0 bg-circuit opacity-20 mix-blend-screen" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] opacity-15 blur-[100px] pointer-events-none rounded-full bg-gradient-to-br from-neon-purple to-neon-blue" />
          <AndroidEmulator
            appState={appState}
            setAppState={setAppState}
            fileName={fileInfo?.name}
            packageName={parsedMeta?.packageName}
            onOpenSettings={() => setSettingsOpen(true)}
            onConfigSaved={configVersion > 0 ? handleConfigSaved : undefined}
          />
        </div>
      </div>

      <ApiConfigPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSaved={handleConfigSaved}
      />
    </motion.div>
  );
}
