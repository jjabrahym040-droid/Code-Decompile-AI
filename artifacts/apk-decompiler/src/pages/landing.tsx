import { useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileCode2, ArrowUp, Plus, X, Upload, AlertTriangle,
  LogIn, LogOut, User, Clock, Play, Loader2, ChevronDown, ChevronUp,
} from 'lucide-react';
import { fileStore } from '@/lib/file-store';
import { useAuth } from '@/hooks/use-auth';
import { useProjects, type Project } from '@/hooks/use-projects';
import LoginModal from '@/components/login-modal';

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} ك.ب`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} م.ب`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
}

type Phase = 'uploading' | 'processing' | 'launching';
const phaseLabel: Record<Phase, string> = {
  uploading: 'جارٍ رفع الملف إلى Appetize…',
  processing: 'Appetize تعالج الملف…',
  launching: 'جارٍ تشغيل بيئة العمل…',
};

function ProjectsPanel({ projects, isLoading, onLaunch }: {
  projects: Project[];
  isLoading: boolean;
  onLaunch: (p: Project) => void;
}) {
  const [open, setOpen] = useState(true);

  return (
    <div className="w-full max-w-3xl border-2 border-black rounded-2xl overflow-hidden bg-white shadow-sm">
      <button
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between px-6 py-4 bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-black" />
          <span className="text-base font-bold text-black">سجل المشاريع السابقة</span>
          {projects.length > 0 && (
            <span className="bg-black text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {projects.length}
            </span>
          )}
        </div>
        {open ? <ChevronUp className="w-5 h-5 text-black" /> : <ChevronDown className="w-5 h-5 text-black" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-3 py-8 text-gray-500">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="font-medium">جارٍ التحميل…</span>
              </div>
            ) : projects.length === 0 ? (
              <div className="py-8 text-center text-gray-400 font-medium">
                لا توجد مشاريع محفوظة بعد — ارفع ملف APK لتبدأ
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {projects.map((p) => (
                  <div key={p.id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
                    <FileCode2 className="w-5 h-5 text-black flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-black text-sm truncate">{p.fileName}</p>
                      <p className="text-xs text-gray-500 mt-0.5 font-medium">
                        {formatDate(p.uploadedAt)} · {formatFileSize(p.fileSizeBytes)}
                      </p>
                    </div>
                    <button
                      onClick={() => onLaunch(p)}
                      className="flex items-center gap-2 px-4 py-2 border-2 border-black rounded-xl bg-black text-white hover:bg-gray-800 transition-colors font-bold text-sm flex-shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" />
                      تشغيل
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isLaunching, setIsLaunching] = useState(false);
  const [phase, setPhase] = useState<Phase>('uploading');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedBytes, setUploadedBytes] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { user, isLoading: authLoading, isAuthenticated, login, logout } = useAuth();
  const { projects, isLoading: projectsLoading, saveProject } = useProjects(isAuthenticated);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setError(null);
    fileStore.set(file);
    localStorage.setItem('apk_file', JSON.stringify({ name: file.name, size: file.size }));
    localStorage.removeItem('apk_public_key');
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    fileStore.clear();
    localStorage.removeItem('apk_file');
    localStorage.removeItem('apk_public_key');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleLaunchProject = (p: Project) => {
    localStorage.setItem('apk_public_key', p.publicKey);
    localStorage.setItem('apk_file', JSON.stringify({ name: p.fileName, size: p.fileSizeBytes }));
    setLocation('/workspace');
  };

  const handleLaunch = async () => {
    if (!selectedFile && !prompt.trim()) return;
    if (!selectedFile) { setLocation('/workspace'); return; }

    setIsLaunching(true);
    setError(null);
    setPhase('uploading');
    setUploadProgress(0);
    setUploadedBytes(0);

    try {
      const publicKey = await uploadToAppetize(selectedFile, (loaded, total) => {
        setUploadedBytes(loaded);
        setUploadProgress(Math.round((loaded / total) * 100));
      });
      localStorage.setItem('apk_public_key', publicKey);

      // Save to database if authenticated
      if (isAuthenticated) {
        await saveProject({
          fileName: selectedFile.name,
          fileSizeBytes: selectedFile.size,
          publicKey,
        });
      }

      setPhase('launching');
      setTimeout(() => setLocation('/workspace'), 700);
    } catch (err) {
      setIsLaunching(false);
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const canLaunch = !!selectedFile || !!prompt.trim();
  const displayName = user?.email ?? 'المستخدم';

  return (
    <div dir="rtl" className="min-h-screen w-full flex flex-col bg-white">
      <LoginModal
        open={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLogin={login}
      />
      <input ref={fileInputRef} type="file" accept=".apk,.aab" className="hidden" onChange={handleFileChange} />

      {/* Nav */}
      <nav className="w-full border-b-2 border-black px-8 py-4 flex items-center justify-between bg-white sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center">
            <FileCode2 className="w-6 h-6 text-white" />
          </div>
          <span className="font-black text-2xl text-black tracking-tight">APK<span className="text-gray-500">ai</span></span>
        </div>
        <div className="flex items-center gap-4">
          {authLoading ? (
            <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
          ) : isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2 border-2 border-gray-200 rounded-xl bg-gray-50">
                <User className="w-4 h-4 text-black" />
                <span className="font-bold text-sm text-black">{displayName}</span>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 border-2 border-black rounded-xl bg-white text-black hover:bg-black hover:text-white transition-colors font-bold text-sm"
              >
                <LogOut className="w-4 h-4" />
                تسجيل الخروج
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowLoginModal(true)}
              className="flex items-center gap-2 px-5 py-2.5 border-2 border-black rounded-xl bg-black text-white hover:bg-gray-800 transition-colors font-bold text-sm"
            >
              <LogIn className="w-4 h-4" />
              تسجيل الدخول
            </button>
          )}
        </div>
      </nav>

      <AnimatePresence>
        {!isLaunching && (
          <motion.main
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.03, filter: 'blur(8px)' }}
            transition={{ duration: 0.4 }}
            className="flex-1 flex flex-col items-center justify-center w-full px-6 py-16 gap-10"
          >
            {/* Hero */}
            <div className="text-center space-y-5 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 border-black bg-gray-50 mb-2">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                <span className="text-sm font-bold text-black">محاكاة أندرويد حقيقية عبر Appetize.io</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-black text-black leading-tight">
                محلل ومحاكي<br />
                <span className="underline decoration-4 decoration-black underline-offset-4">ملفات APK</span>
              </h1>
              <p className="text-xl text-gray-600 font-medium leading-relaxed">
                ارفع أي تطبيق أندرويد، حلّله بالذكاء الاصطناعي، وشغّله على جهاز سحابي حقيقي — دون تثبيت أي شيء.
              </p>
            </div>

            {/* Error banner */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="w-full max-w-3xl flex items-start gap-3 px-5 py-4 rounded-2xl border-2 border-red-500 bg-red-50"
                >
                  <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-bold text-red-700">فشل الرفع</p>
                    <p className="text-sm text-red-600 mt-0.5 break-words">{error}</p>
                  </div>
                  <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 flex-shrink-0">
                    <X className="w-5 h-5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Upload Box */}
            <div className="w-full max-w-3xl border-2 border-black rounded-2xl bg-white shadow-sm overflow-hidden">
              <AnimatePresence>
                {selectedFile && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-b-2 border-black px-6 py-4 bg-gray-50"
                  >
                    <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl border-2 border-black bg-white">
                      <FileCode2 className="w-5 h-5 text-black flex-shrink-0" />
                      <span className="font-bold text-black font-mono truncate max-w-[280px]">{selectedFile.name}</span>
                      <span className="text-sm text-gray-500 font-medium flex-shrink-0">— {formatFileSize(selectedFile.size)}</span>
                      <button
                        onClick={handleRemoveFile}
                        className="w-7 h-7 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors text-gray-500 hover:text-black flex-shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="صِف ما تريد تحليله، أو ارفع ملف APK مباشرة للبدء…"
                className="w-full bg-white text-black placeholder:text-gray-400 resize-none outline-none py-6 px-6 text-lg font-medium min-h-[130px]"
              />

              <div className="flex items-center justify-between px-4 pb-4 border-t-2 border-gray-100 pt-4">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={!!selectedFile}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-black bg-white hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed font-bold text-sm text-black"
                >
                  <Plus className="w-4 h-4" />
                  {selectedFile ? 'تم الإرفاق' : 'إرفاق ملف APK/AAB'}
                </button>

                <button
                  onClick={handleLaunch}
                  disabled={!canLaunch}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-black text-white hover:bg-gray-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed font-bold text-base"
                >
                  <ArrowUp className="w-5 h-5" />
                  تحليل وتشغيل
                </button>
              </div>
            </div>

            {/* Feature pills */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {[
                { icon: <Upload className="w-4 h-4" />, text: 'بدون صلاحيات Root' },
                { icon: <FileCode2 className="w-4 h-4" />, text: 'تحليل بالذكاء الاصطناعي' },
                { icon: <Play className="w-4 h-4" />, text: 'جهاز سحابي حقيقي' },
                { icon: <Clock className="w-4 h-4" />, text: 'سجل المشاريع' },
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-black bg-white text-sm font-bold text-black">
                  {f.icon}
                  {f.text}
                </div>
              ))}
            </div>

            {/* Projects History Panel */}
            {isAuthenticated && (
              <ProjectsPanel
                projects={projects}
                isLoading={projectsLoading}
                onLaunch={handleLaunchProject}
              />
            )}

            {!isAuthenticated && !authLoading && (
              <div className="w-full max-w-3xl border-2 border-dashed border-gray-300 rounded-2xl px-6 py-6 text-center">
                <p className="text-gray-500 font-medium text-base">
                  <button onClick={() => setShowLoginModal(true)} className="font-bold text-black underline underline-offset-2 hover:text-gray-700 transition-colors">
                    سجّل دخولك
                  </button>
                  {' '}لحفظ مشاريعك وإعادة تشغيلها بنقرة واحدة
                </p>
              </div>
            )}
          </motion.main>
        )}
      </AnimatePresence>

      {/* Upload Progress Overlay */}
      <AnimatePresence>
        {isLaunching && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-white"
          >
            <div className="flex flex-col items-center gap-8 w-full max-w-md px-8">
              <div className="w-20 h-20 border-4 border-black rounded-2xl flex items-center justify-center">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                >
                  <Loader2 className="w-10 h-10 text-black" />
                </motion.div>
              </div>

              {selectedFile && (
                <div className="flex items-center gap-3 px-4 py-3 border-2 border-black rounded-xl">
                  <FileCode2 className="w-5 h-5 text-black" />
                  <span className="font-bold text-black font-mono truncate max-w-[280px] text-sm">{selectedFile.name}</span>
                </div>
              )}

              <motion.p
                key={phase}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-bold text-black text-lg text-center"
              >
                {phaseLabel[phase]}
              </motion.p>

              <div className="w-full space-y-3">
                <div className="w-full h-3 rounded-full border-2 border-black bg-gray-100 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-black"
                    style={{ width: `${uploadProgress}%` }}
                    transition={{ ease: 'easeOut' }}
                  />
                </div>
                <div className="flex items-center justify-between text-sm font-bold text-gray-600">
                  <span>{formatFileSize(uploadedBytes)}</span>
                  <span className="text-black text-lg">{uploadProgress}٪</span>
                  {selectedFile && <span>{formatFileSize(selectedFile.size)}</span>}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

async function uploadToAppetize(
  file: File,
  onProgress: (loaded: number, total: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file, file.name);
    const xhr = new XMLHttpRequest();
    xhr.upload.addEventListener('progress', (e) => { if (e.lengthComputable) onProgress(e.loaded, e.total); });
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText) as { publicKey?: string; error?: string; detail?: string };
          if (data.publicKey) resolve(data.publicKey);
          else reject(new Error(data.detail ?? data.error ?? 'لم يتم الحصول على publicKey من Appetize'));
        } catch { reject(new Error('استجابة غير صالحة من الخادم')); }
      } else {
        let msg = `خطأ في الخادم ${xhr.status}`;
        try { const d = JSON.parse(xhr.responseText) as { error?: string; detail?: string }; msg = d.detail ?? d.error ?? msg; } catch {}
        reject(new Error(msg));
      }
    });
    xhr.addEventListener('error', () => reject(new Error('خطأ في الشبكة — تعذّر الوصول إلى الخادم')));
    xhr.addEventListener('abort', () => reject(new Error('تم إلغاء الرفع')));
    xhr.open('POST', '/api/appetize/upload');
    xhr.send(formData);
  });
}
