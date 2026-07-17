import { useState } from 'react';
import { motion } from 'framer-motion';
import AiChat from '@/components/workspace/ai-chat';
import AndroidEmulator from '@/components/workspace/android-emulator';

export default function WorkspacePage() {
  const [appState, setAppState] = useState<'initial' | 'patching' | 'patched'>('initial');

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex h-screen w-full overflow-hidden bg-[#050508] relative"
    >
      {/* Split layout */}
      <div className="w-1/2 h-full border-r border-white/10 flex flex-col bg-[#0a0a0f]/80 backdrop-blur-xl relative z-10">
        <AiChat appState={appState} setAppState={setAppState} />
      </div>
      
      <div className="w-1/2 h-full flex flex-col bg-[#08080c] relative z-10 overflow-hidden">
        <div className="absolute inset-0 bg-circuit opacity-30 mix-blend-screen" />
        {/* Neon backglow behind emulator */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-20 blur-[100px] pointer-events-none rounded-full bg-gradient-to-br from-neon-purple to-neon-blue" />
        
        <AndroidEmulator appState={appState} setAppState={setAppState} />
      </div>
    </motion.div>
  );
}
