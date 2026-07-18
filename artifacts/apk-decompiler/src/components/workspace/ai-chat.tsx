import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileCode2, Send, Download, Layers, Network, Loader2,
  Package, Cpu, ShieldAlert, Bot,
} from 'lucide-react';
import { parseApk, type ApkMetadata } from '@/lib/apk-parser';

interface Message {
  id: string;
  role: 'system' | 'user' | 'assistant';
  content: string | React.ReactNode;
}

function formatBytes(b: number): string {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} ك.ب`;
  return `${(b / (1024 * 1024)).toFixed(2)} م.ب`;
}

function MetadataCard({ meta }: { meta: ApkMetadata }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 pb-2 border-b-2 border-gray-100">
        <Package className="w-4 h-4 text-black" />
        <span className="text-sm font-bold text-black">تم تحليل الملف بنجاح</span>
        <span className="mr-auto text-xs font-bold text-green-700 bg-green-100 border border-green-300 px-2 py-0.5 rounded-lg">حقيقي</span>
      </div>

      {meta.packageName ? (
        <div className="rounded-xl border-2 border-black px-4 py-3 font-mono text-sm bg-gray-50">
          <span className="text-gray-500 text-xs block mb-1 font-bold">اسم الحزمة</span>
          <span className="text-black font-bold">{meta.packageName}</span>
        </div>
      ) : (
        <div className="rounded-xl border-2 border-yellow-400 px-4 py-3 text-sm text-yellow-800 bg-yellow-50 font-medium">
          تعذّر استخراج اسم الحزمة على جانب العميل — استخدم خادم خلفي للحصول على بيانات كاملة.
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: <FileCode2 className="w-4 h-4" />, label: 'الحجم', value: formatBytes(meta.fileSize) },
          { icon: <Cpu className="w-4 h-4" />, label: 'ملفات DEX', value: meta.dexFiles.length.toString() },
          { icon: <Layers className="w-4 h-4" />, label: 'إجمالي الملفات', value: meta.entryCount.toString() },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border-2 border-black px-3 py-3 text-center bg-white">
            <div className="text-black flex justify-center mb-1.5">{s.icon}</div>
            <div className="text-base font-black text-black font-mono">{s.value}</div>
            <div className="text-xs text-gray-500 font-bold mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {meta.soFiles.length > 0 && (
        <div className="rounded-xl border-2 border-black px-4 py-3 bg-white">
          <span className="text-xs text-gray-500 font-bold block mb-2">مكتبات أصلية (.so)</span>
          <div className="flex flex-wrap gap-1.5">
            {meta.soFiles.slice(0, 8).map((f) => (
              <span key={f} className="font-mono text-xs border-2 border-gray-300 px-2 py-0.5 rounded-lg text-gray-700 font-medium">
                {f.split('/').pop()}
              </span>
            ))}
            {meta.soFiles.length > 8 && (
              <span className="text-xs text-gray-400 font-medium">+{meta.soFiles.length - 8} أخرى</span>
            )}
          </div>
        </div>
      )}

      {meta.permissions.length > 0 && (
        <div className="rounded-xl border-2 border-yellow-400 px-4 py-3 bg-yellow-50">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="w-4 h-4 text-yellow-700" />
            <span className="text-xs text-yellow-800 font-bold">الصلاحيات المكتشفة</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {meta.permissions.slice(0, 10).map((p) => (
              <span key={p} className="font-mono text-xs border border-yellow-400 bg-white px-2 py-0.5 rounded-lg text-yellow-800 font-medium">
                {p.replace('android.permission.', '')}
              </span>
            ))}
          </div>
        </div>
      )}

      <p className="text-sm text-gray-500 font-medium">ماذا تريد أن تحلل أو تعدّل في هذا التطبيق؟</p>
    </div>
  );
}

interface Props {
  appState: string;
  setAppState: (s: 'initial' | 'patching' | 'patched') => void;
  fileName?: string;
  apkFile?: File | null;
  onMetaParsed?: (meta: ApkMetadata) => void;
}

export default function AiChat({ appState, setAppState, fileName, apkFile, onMetaParsed }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const parsedRef = useRef(false);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping, isParsing]);

  useEffect(() => {
    if (parsedRef.current) return;
    if (apkFile) {
      parsedRef.current = true;
      setIsParsing(true);
      setMessages([{ id: 'parse-init', role: 'system', content: `جارٍ تحليل ${apkFile.name} (${formatBytes(apkFile.size)})…` }]);
      parseApk(apkFile).then((meta) => {
        setIsParsing(false);
        onMetaParsed?.(meta);
        setMessages([{ id: 'parse-result', role: 'system', content: <MetadataCard meta={meta} /> }]);
      });
    } else if (fileName) {
      parsedRef.current = true;
      setMessages([{
        id: 'meta-fallback', role: 'system',
        content: (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-black" />
              <span className="text-sm font-bold text-black">{fileName}</span>
            </div>
            <p className="text-sm text-gray-500 font-medium">
              تم تحميل بيانات الجلسة. أعد رفع الملف للحصول على تحليل كامل.
            </p>
          </div>
        ),
      }]);
    } else {
      setMessages([{ id: 'no-file', role: 'system', content: 'لم يتم تحميل أي ملف APK. ارفع ملفاً من الصفحة الرئيسية لبدء التحليل.' }]);
    }
  }, [apkFile, fileName, onMetaParsed]);

  const handleSend = () => {
    if (!inputValue.trim()) return;
    setMessages((prev) => [...prev, { id: Date.now().toString(), role: 'user', content: inputValue }]);
    setInputValue('');
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'يتطلب مساعد الذكاء الاصطناعي مفتاح OpenAI — يمكن إضافته من إعدادات الخادم.',
      }]);
    }, 1200);
  };

  return (
    <div dir="rtl" className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="h-14 border-b-2 border-black flex items-center px-5 justify-between bg-gray-50 flex-shrink-0">
        <div className="flex items-center gap-3">
          <Bot className="w-5 h-5 text-black" />
          <span className="font-black text-black text-base">مساعد الذكاء الاصطناعي</span>
          {fileName && (
            <span className="hidden md:block text-xs font-mono text-gray-400 truncate max-w-[160px]">{fileName}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
          <span className="text-sm font-bold text-gray-600">متصل</span>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={`flex flex-col ${msg.role === 'user' ? 'items-start' : 'items-end'}`}
            >
              {msg.role === 'system' && (
                <div className="w-full flex items-center gap-3 my-1">
                  <div className="h-px flex-1 bg-gray-200" />
                  <span className="text-xs font-bold text-gray-400 px-2 py-0.5 rounded-lg border border-gray-200 bg-gray-50">نظام</span>
                  <div className="h-px flex-1 bg-gray-200" />
                </div>
              )}
              <div className={`
                max-w-[92%] rounded-2xl px-5 py-4 text-sm leading-relaxed font-medium
                ${msg.role === 'user'
                  ? 'bg-black text-white rounded-bl-sm'
                  : msg.role === 'system'
                    ? 'border-2 border-gray-200 text-gray-700 w-full bg-gray-50 rounded-2xl'
                    : 'border-2 border-black text-black bg-white rounded-br-sm'}
              `}>
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-100">
                    <Bot className="w-4 h-4 text-black" />
                    <span className="text-sm font-black text-black">مساعد الذكاء الاصطناعي</span>
                  </div>
                )}
                {msg.content}
              </div>
            </motion.div>
          ))}

          {isParsing && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 text-sm text-gray-500 font-medium"
            >
              <Loader2 className="w-4 h-4 animate-spin text-black" />
              جارٍ تحليل هيكل ملف APK…
            </motion.div>
          )}

          {isTyping && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-start">
              <div className="border-2 border-black rounded-2xl rounded-br-sm px-4 py-4 flex gap-1.5 bg-white">
                {[0, 150, 300].map((d, i) => (
                  <div key={i} className="w-2 h-2 rounded-full bg-black animate-bounce" style={{ animationDelay: `${d}ms` }} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Actions */}
      <div className="px-4 pt-3 pb-2 flex gap-2 overflow-x-auto border-t-2 border-gray-100 bg-gray-50">
        {[
          { icon: <Layers className="w-3.5 h-3.5" />, label: 'فك الضغط' },
          { icon: <FileCode2 className="w-3.5 h-3.5" />, label: 'تعديل' },
          { icon: <Download className="w-3.5 h-3.5" />, label: 'تصدير APK' },
          { icon: <Network className="w-3.5 h-3.5" />, label: 'خريطة الشبكة' },
        ].map((tool, i) => (
          <button key={i} className="whitespace-nowrap flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-black bg-white hover:bg-black hover:text-white transition-colors text-xs font-bold text-black flex-shrink-0">
            {tool.icon}
            {tool.label}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t-2 border-black flex-shrink-0">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="أدخل أمر التحليل أو التعديل…"
            className="flex-1 border-2 border-black rounded-xl px-4 py-3 text-sm font-medium text-black placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-black focus:ring-offset-1 bg-white"
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim()}
            className="px-4 py-3 rounded-xl bg-black text-white hover:bg-gray-800 flex items-center justify-center transition-colors disabled:opacity-40 border-2 border-black"
          >
            <Send className="w-4 h-4 rotate-180" />
          </button>
        </div>
      </div>
    </div>
  );
}
