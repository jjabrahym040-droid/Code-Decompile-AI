import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'wouter';
import { ArrowRight, FileCode2, LogOut, User } from 'lucide-react';
import AiChat from '@/components/workspace/ai-chat';
import AndroidEmulator from '@/components/workspace/android-emulator';
import { fileStore } from '@/lib/file-store';
import { useAuth } from '@/hooks/use-auth';
import type { ApkMetadata } from '@/lib/apk-parser';

interface FileInfo { name: string; size: number; }

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} ك.ب`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} م.ب`;
}

export default function WorkspacePage() {
  const [appState, setAppState] = useState<'initial' | 'patching' | 'patched'>('initial');
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [parsedMeta, setParsedMeta] = useState<ApkMetadata | null>(null);
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const f = fileStore.get();
    if (f) {
      setApkFile(f);
      setFileInfo({ name: f.name, size: f.size });
    } else {
      try {
        const stored = localStorage.getItem('apk_file');
        if (stored) setFileInfo(JSON.parse(stored));
      } catch {}
    }
  }, []);

  const displayName = user?.firstName ?? user?.email ?? null;

  return (
    <motion.div
      dir="rtl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col h-screen w-full overflow-hidden bg-gray-50"
    >
      {/* Top bar */}
      <div className="h-14 bg-white border-b-2 border-black flex items-center justify-between px-5 flex-shrink-0 z-30 relative">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-black hover:text-gray-600 transition-colors font-bold text-sm group"
          >
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            العودة
          </Link>

          <div className="h-5 w-px bg-gray-200" />

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-black rounded-lg flex items-center justify-center">
              <FileCode2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-black text-lg">APK<span className="text-gray-400">ai</span></span>
          </div>

          {fileInfo && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 border-black bg-gray-50 text-sm">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="font-bold text-black font-mono truncate max-w-[200px]">{fileInfo.name}</span>
              {parsedMeta?.packageName && (
                <span className="text-gray-500 font-mono text-xs hidden sm:inline">{parsedMeta.packageName}</span>
              )}
              <span className="text-gray-400 text-xs hidden sm:inline font-medium">{formatFileSize(fileInfo.size)}</span>
            </div>
          )}
        </div>

        {isAuthenticated && displayName && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 border-2 border-gray-200 rounded-xl bg-gray-50">
              <User className="w-4 h-4 text-black" />
              <span className="font-bold text-sm text-black">{displayName}</span>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 px-3 py-1.5 border-2 border-black rounded-xl bg-white text-black hover:bg-black hover:text-white transition-colors font-bold text-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
              خروج
            </button>
          </div>
        )}
      </div>

      {/* Split layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Right: AI Chat (rtl: right side = first column) */}
        <div className="w-1/2 h-full border-l-2 border-black flex flex-col bg-white relative z-10">
          <AiChat
            appState={appState}
            setAppState={setAppState}
            fileName={fileInfo?.name}
            apkFile={apkFile}
            onMetaParsed={(meta) => setParsedMeta(meta)}
          />
        </div>

        {/* Left: Emulator */}
        <div className="w-1/2 h-full flex flex-col bg-gray-50 relative z-10 overflow-hidden">
          <AndroidEmulator
            appState={appState}
            setAppState={setAppState}
            fileName={fileInfo?.name}
            packageName={parsedMeta?.packageName}
          />
        </div>
      </div>
    </motion.div>
  );
}
