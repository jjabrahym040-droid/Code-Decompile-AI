import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TerminalSquare, Send, Download, Layers, Network, Loader2, Package, FileCode2, Cpu, ShieldAlert } from 'lucide-react';
import { parseApk, type ApkMetadata } from '@/lib/apk-parser';

interface Message {
  id: string;
  role: 'system' | 'user' | 'assistant';
  content: string | React.ReactNode;
}

function formatBytes(b: number): string {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

function MetadataCard({ meta }: { meta: ApkMetadata }) {
  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center gap-2 pb-2 border-b border-white/[0.08]">
        <Package className="w-4 h-4 text-primary" />
        <span className="text-xs font-semibold text-white/80">APK parsed successfully</span>
        <span className="ml-auto text-[10px] font-mono text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded">REAL</span>
      </div>

      {/* Package name */}
      {meta.packageName ? (
        <div className="rounded-lg bg-white/[0.03] border border-white/[0.06] px-3 py-2 font-mono text-xs">
          <span className="text-white/35 text-[10px] block mb-0.5 uppercase tracking-wider">Package name</span>
          <span className="text-primary/90">{meta.packageName}</span>
        </div>
      ) : (
        <div className="rounded-lg bg-amber-500/[0.06] border border-amber-500/15 px-3 py-2 text-xs text-amber-300/60">
          Package name not parseable client-side — configure a backend server to extract full manifest.
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: <FileCode2 className="w-3 h-3" />, label: 'File size', value: formatBytes(meta.fileSize) },
          { icon: <Cpu className="w-3 h-3" />, label: 'DEX files', value: meta.dexFiles.length.toString() },
          { icon: <Layers className="w-3 h-3" />, label: 'Total entries', value: meta.entryCount.toString() },
        ].map((s) => (
          <div key={s.label} className="rounded-lg bg-white/[0.03] border border-white/[0.06] px-2.5 py-2 text-center">
            <div className="text-white/25 flex justify-center mb-1">{s.icon}</div>
            <div className="text-sm font-bold text-white/80 font-mono">{s.value}</div>
            <div className="text-[9px] text-white/25 uppercase tracking-wider mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Native libs */}
      {meta.soFiles.length > 0 && (
        <div className="rounded-lg bg-white/[0.03] border border-white/[0.06] px-3 py-2">
          <span className="text-[10px] text-white/30 uppercase tracking-wider block mb-1.5">Native libs (.so)</span>
          <div className="flex flex-wrap gap-1.5">
            {meta.soFiles.slice(0, 8).map((f) => (
              <span key={f} className="font-mono text-[9px] bg-white/[0.04] border border-white/[0.06] px-1.5 py-0.5 rounded text-white/50 truncate max-w-[120px]">
                {f.split('/').pop()}
              </span>
            ))}
            {meta.soFiles.length > 8 && (
              <span className="text-[9px] text-white/25">+{meta.soFiles.length - 8} more</span>
            )}
          </div>
        </div>
      )}

      {/* Permissions */}
      {meta.permissions.length > 0 && (
        <div className="rounded-lg bg-white/[0.03] border border-white/[0.06] px-3 py-2">
          <div className="flex items-center gap-1.5 mb-1.5">
            <ShieldAlert className="w-3 h-3 text-amber-400" />
            <span className="text-[10px] text-white/30 uppercase tracking-wider">Detected permissions</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {meta.permissions.slice(0, 10).map((p) => (
              <span key={p} className="font-mono text-[9px] bg-amber-500/[0.06] border border-amber-500/15 px-1.5 py-0.5 rounded text-amber-300/60 truncate max-w-[200px]">
                {p.replace('android.permission.', '')}
              </span>
            ))}
          </div>
        </div>
      )}

      <p className="text-[11px] text-white/40 leading-relaxed">
        What would you like to analyze or modify?
      </p>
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
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isParsing]);

  useEffect(() => {
    if (parsedRef.current) return;

    if (apkFile) {
      // Parse real APK
      parsedRef.current = true;
      setIsParsing(true);
      setMessages([{
        id: 'parse-init',
        role: 'system',
        content: `Parsing ${apkFile.name} (${formatBytes(apkFile.size)})…`,
      }]);
      parseApk(apkFile).then((meta) => {
        setIsParsing(false);
        onMetaParsed?.(meta);
        setMessages([{
          id: 'parse-result',
          role: 'system',
          content: <MetadataCard meta={meta} />,
        }]);
      });
    } else if (fileName) {
      // File metadata from localStorage (page was refreshed) — no binary to parse
      parsedRef.current = true;
      setMessages([{
        id: 'meta-fallback',
        role: 'system',
        content: (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-primary/70" />
              <span className="text-xs font-semibold text-white/70">{fileName}</span>
            </div>
            <p className="text-[11px] text-white/35 leading-relaxed">
              File metadata loaded from session. Full parsing is available when you upload directly — refresh and re-upload your APK for complete analysis.
            </p>
          </div>
        ),
      }]);
    } else {
      // No file
      setMessages([{
        id: 'no-file',
        role: 'system',
        content: 'No APK loaded. Upload a file on the landing page to begin analysis.',
      }]);
    }
  }, [apkFile, fileName, onMetaParsed]);

  const handleSend = () => {
    if (!inputValue.trim()) return;
    const newMsg: Message = { id: Date.now().toString(), role: 'user', content: inputValue };
    setMessages((prev) => [...prev, newMsg]);
    setInputValue('');
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'AI response requires an OpenAI key — configure it via the API Config panel in the top bar.',
      }]);
    }, 1200);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="h-14 border-b border-white/10 flex items-center px-6 justify-between bg-black/20 flex-shrink-0">
        <div className="flex items-center gap-3">
          <TerminalSquare className="w-5 h-5 text-primary" />
          <span className="font-medium text-sm text-white/90">AI Assistant</span>
          {fileName && (
            <span className="hidden md:block text-[11px] font-mono text-white/25 truncate max-w-[180px]">{fileName}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10b981] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10b981]" />
          </span>
          <span className="text-xs text-muted-foreground font-mono">ONLINE</span>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              {msg.role === 'system' && (
                <div className="w-full flex items-center gap-3 my-2">
                  <div className="h-[1px] flex-1 bg-white/10" />
                  <span className="text-[10px] font-mono text-muted-foreground px-2 py-1 rounded bg-white/5 border border-white/10 uppercase tracking-wider">System</span>
                  <div className="h-[1px] flex-1 bg-white/10" />
                </div>
              )}
              <div className={`
                max-w-[90%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed
                ${msg.role === 'user'
                  ? 'bg-primary text-white rounded-br-sm shadow-[0_0_15px_rgba(124,58,237,0.2)]'
                  : msg.role === 'system'
                    ? 'bg-white/[0.03] border border-white/[0.08] text-white/70 w-full'
                    : 'bg-[#151520] border border-white/10 text-white/90 rounded-bl-sm'}
              `}>
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/5">
                    <TerminalSquare className="w-3.5 h-3.5 text-primary" />
                    <span className="text-xs font-medium text-white/60">AI Assistant</span>
                  </div>
                )}
                {msg.content}
              </div>
            </motion.div>
          ))}

          {isParsing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 text-sm text-white/40"
            >
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              Parsing APK structure…
            </motion.div>
          )}

          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start"
            >
              <div className="bg-[#151520] border border-white/10 rounded-2xl rounded-bl-sm px-4 py-4 flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input Area */}
      <div className="p-4 bg-black/40 border-t border-white/10 backdrop-blur-xl flex-shrink-0">
        <div className="flex gap-2 mb-3 px-2 overflow-x-auto">
          {[
            { icon: <Layers className="w-3.5 h-3.5" />, label: 'Decompile' },
            { icon: <TerminalSquare className="w-3.5 h-3.5" />, label: 'Patch' },
            { icon: <Download className="w-3.5 h-3.5" />, label: 'Export APK' },
            { icon: <Network className="w-3.5 h-3.5" />, label: 'Network Map' },
          ].map((tool, i) => (
            <button
              key={i}
              className="whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-colors text-xs font-medium text-muted-foreground hover:text-white"
            >
              {tool.icon}
              {tool.label}
            </button>
          ))}
        </div>

        <div className="relative flex items-center">
          <div className="absolute left-4 w-2 h-2 rounded-full bg-primary" />
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Enter modification command…"
            className="w-full bg-[#0a0a0f] border border-white/10 focus:border-primary/50 focus:ring-1 focus:ring-primary/50 rounded-xl pl-10 pr-12 py-4 text-sm text-white font-mono placeholder:text-muted-foreground/40 outline-none transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim()}
            className="absolute right-3 w-8 h-8 rounded-lg bg-primary/20 text-primary hover:bg-primary hover:text-white flex items-center justify-center transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4 ml-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
