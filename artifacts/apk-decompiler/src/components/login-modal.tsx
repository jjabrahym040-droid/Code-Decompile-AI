import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, Loader2, AlertTriangle, FileCode2 } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  onLogin: (email: string, password: string) => Promise<{ error?: string }>;
}

export default function LoginModal({ open, onClose, onLogin }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const result = await onLogin(email.trim(), password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setEmail('');
      setPassword('');
      onClose();
    }
  };

  const handleClose = () => {
    if (loading) return;
    setError(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 24 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              dir="rtl"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-white border-2 border-black rounded-3xl overflow-hidden shadow-2xl"
            >
              {/* Header stripe */}
              <div className="h-2 bg-black w-full" />

              {/* Body */}
              <div className="p-8 space-y-6">
                {/* Logo + title */}
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-black rounded-xl flex items-center justify-center">
                        <FileCode2 className="w-5 h-5 text-white" />
                      </div>
                      <span className="font-black text-xl text-black">APKai</span>
                    </div>
                    <h2 className="text-2xl font-black text-black pt-1">إنشاء حساب</h2>
                    <p className="text-sm text-gray-500 font-medium">
                      سجّل دخولك أو أنشئ حساباً جديداً بنفس الخطوة
                    </p>
                  </div>
                  <button
                    onClick={handleClose}
                    disabled={loading}
                    className="w-9 h-9 rounded-xl border-2 border-gray-200 flex items-center justify-center hover:border-black hover:bg-gray-50 transition-colors text-gray-400 hover:text-black"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="text-sm font-black text-black block">
                      البريد الإلكتروني
                    </label>
                    <div className="relative">
                      <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setError(null); }}
                        placeholder="you@example.com"
                        required
                        disabled={loading}
                        className="w-full border-2 border-black rounded-xl pr-11 pl-4 py-3.5 text-sm font-medium text-black placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-black focus:ring-offset-1 bg-white disabled:opacity-60 transition"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="space-y-1.5">
                    <label className="text-sm font-black text-black block">
                      كلمة المرور
                    </label>
                    <div className="relative">
                      <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => { setPassword(e.target.value); setError(null); }}
                        placeholder="٦ أحرف على الأقل"
                        required
                        minLength={6}
                        disabled={loading}
                        className="w-full border-2 border-black rounded-xl pr-11 pl-4 py-3.5 text-sm font-medium text-black placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-black focus:ring-offset-1 bg-white disabled:opacity-60 transition"
                      />
                    </div>
                  </div>

                  {/* Error */}
                  <AnimatePresence>
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex items-center gap-2.5 px-4 py-3 rounded-xl border-2 border-red-400 bg-red-50 text-red-700"
                      >
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                        <span className="text-sm font-bold">{error}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading || !email || !password}
                    className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl bg-black text-white font-black text-base hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed border-2 border-black"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        جارٍ التحقق…
                      </>
                    ) : (
                      'دخول'
                    )}
                  </button>
                </form>

                <p className="text-xs text-center text-gray-400 font-medium leading-relaxed">
                  إذا كان الإيميل جديداً، سيُنشأ حسابك تلقائياً بدون أي تحقق.
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
