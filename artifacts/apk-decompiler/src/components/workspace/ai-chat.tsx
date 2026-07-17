import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TerminalSquare, Send, Download, Layers, Play, Network, ShieldAlert } from 'lucide-react';
import { Link } from 'wouter';

interface Message {
  id: string;
  role: 'system' | 'user' | 'assistant';
  content: string | React.ReactNode;
}

export default function AiChat({ appState, setAppState, fileName }: { appState: string, setAppState: (s: any) => void, fileName?: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial system message — use real filename if available
    const pkgName = fileName
      ? fileName.replace(/\.(apk|aab)$/i, '').replace(/[^a-zA-Z0-9._-]/g, '.')
      : 'com.example.myapp';
    setTimeout(() => {
      setMessages([{
        id: '1',
        role: 'system',
        content: `APK analyzed successfully! Detected package: ${pkgName} · 47 activities · 12 connected servers · 3 hardcoded API endpoints. What would you like to modify?`
      }]);
    }, 1000);
  }, [fileName]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!inputValue.trim()) return;
    
    const newMsg: Message = { id: Date.now().toString(), role: 'user', content: inputValue };
    setMessages(prev => [...prev, newMsg]);
    setInputValue('');
    setIsTyping(true);

    if (inputValue.toLowerCase().includes('color') || inputValue.toLowerCase().includes('red') || appState === 'initial') {
      setTimeout(() => {
        setIsTyping(false);
        setAppState('patching');
        
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'assistant',
          content: (
            <div className="space-y-3">
              <p>Done! I've patched <code className="bg-white/10 px-1 py-0.5 rounded text-primary">res/layout/activity_login.xml</code> and updated the string resources. The emulator preview has been updated in real-time. Want me to also modify the server endpoints?</p>
              <div className="bg-[#050508] border border-white/10 rounded-lg p-3 font-mono text-xs overflow-x-auto text-muted-foreground">
                <div className="flex gap-2 mb-2 border-b border-white/10 pb-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
                  <span className="text-[10px] ml-2 text-white/40">activity_login.xml</span>
                </div>
                <div className="text-white/60">{'<Button'}</div>
                <div className="pl-4">
                  <span className="text-neon-blue">android:id</span>="<span className="text-[#10b981]">@+id/btnLogin</span>"<br />
                  <span className="text-neon-blue">android:layout_width</span>="<span className="text-[#10b981]">match_parent</span>"<br />
                  <span className="text-neon-blue">android:layout_height</span>="<span className="text-[#10b981]">wrap_content</span>"<br />
                  <span className="text-neon-blue">android:text</span>="<span className="text-[#10b981]">@string/access_granted</span>"<br />
                  <span className="text-neon-blue">android:backgroundTint</span>="<span className="text-[#10b981]">@color/red_destructive</span>"
                </div>
                <div className="text-white/60">{'/>'}</div>
              </div>
            </div>
          )
        }]);

        setTimeout(() => {
          setAppState('patched');
        }, 800);

      }, 2500);
    } else {
      setTimeout(() => {
        setIsTyping(false);
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'assistant',
          content: "I can help with that, but let's try the login screen modification first for this demo."
        }]);
      }, 1500);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="h-14 border-b border-white/10 flex items-center px-6 justify-between bg-black/20">
        <div className="flex items-center gap-3">
          <Link href="/" className="mr-2 hover:text-primary transition-colors cursor-pointer text-muted-foreground flex items-center gap-1">
             <div className="w-4 h-4 border-t-2 border-l-2 border-current -rotate-45" />
          </Link>
          <TerminalSquare className="w-5 h-5 text-primary" />
          <span className="font-medium text-sm text-white/90">AI Assistant · Gemini Code-Agent</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10b981] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10b981]"></span>
          </span>
          <span className="text-xs text-muted-foreground font-mono">ONLINE</span>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 flex flex-col gap-6"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div 
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              {msg.role === 'system' && (
                <div className="w-full flex items-center gap-3 my-4">
                  <div className="h-[1px] flex-1 bg-white/10" />
                  <span className="text-xs font-mono text-muted-foreground px-2 py-1 rounded bg-white/5 border border-white/10">SYSTEM INIT</span>
                  <div className="h-[1px] flex-1 bg-white/10" />
                </div>
              )}
              
              <div className={`
                max-w-[85%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed
                ${msg.role === 'user' 
                  ? 'bg-primary text-white rounded-br-sm shadow-[0_0_15px_rgba(124,58,237,0.2)]' 
                  : msg.role === 'system'
                    ? 'bg-white/5 border border-white/10 text-muted-foreground w-full font-mono text-xs'
                    : 'bg-[#151520] border border-white/10 text-white/90 rounded-bl-sm'}
              `}>
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/5">
                    <TerminalSquare className="w-3.5 h-3.5 text-primary" />
                    <span className="text-xs font-medium text-white/60">Gemini</span>
                  </div>
                )}
                {msg.content}
              </div>
            </motion.div>
          ))}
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
      <div className="p-4 bg-black/40 border-t border-white/10 backdrop-blur-xl">
        {/* Toolbar */}
        <div className="flex gap-2 mb-3 px-2 overflow-x-auto">
          {[
            { icon: <Layers className="w-3.5 h-3.5" />, label: "Decompile" },
            { icon: <TerminalSquare className="w-3.5 h-3.5" />, label: "Patch" },
            { icon: <Download className="w-3.5 h-3.5" />, label: "Export APK" },
            { icon: <Network className="w-3.5 h-3.5" />, label: "Network Map" },
          ].map((tool, i) => (
            <button key={i} className="whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 transition-colors text-xs font-medium text-muted-foreground hover:text-white">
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
            placeholder="Enter modification command..."
            className="w-full bg-[#0a0a0f] border border-white/10 focus:border-primary/50 focus:ring-1 focus:ring-primary/50 rounded-xl pl-10 pr-12 py-4 text-sm text-white font-mono placeholder:text-muted-foreground/40 outline-none transition-all"
          />
          <button 
            onClick={handleSend}
            disabled={!inputValue.trim()}
            className="absolute right-3 w-8 h-8 rounded-lg bg-primary/20 text-primary hover:bg-primary hover:text-white flex items-center justify-center transition-colors disabled:opacity-50 disabled:hover:bg-primary/20 disabled:hover:text-primary"
          >
            <Send className="w-4 h-4 ml-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
