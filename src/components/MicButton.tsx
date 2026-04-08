/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { Mic, Power, Loader2 } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface MicButtonProps {
  status: 'disconnected' | 'connecting' | 'connected' | 'listening' | 'speaking';
  onClick: () => void;
}

export function MicButton({ status, onClick }: MicButtonProps) {
  const isInactive = status === 'disconnected';
  const isConnecting = status === 'connecting';
  const isActive = !isInactive && !isConnecting;

  return (
    <div className="relative flex items-center justify-center">
      {/* Outer Glow Rings */}
      {isActive && (
        <>
          <motion.div
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
            className="absolute w-48 h-48 rounded-full bg-cyan-500/20 blur-xl"
          />
          <motion.div
            initial={{ scale: 1, opacity: 0.3 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
            className="absolute w-48 h-48 rounded-full bg-purple-500/10 blur-2xl"
          />
        </>
      )}

      {/* Main Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClick}
        className={cn(
          "relative z-10 w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl overflow-hidden",
          isInactive ? "bg-zinc-800 text-zinc-500 border-2 border-zinc-700" : 
          isConnecting ? "bg-zinc-800 text-cyan-400 border-2 border-cyan-500/50" :
          "bg-black text-white border-2 border-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.4)]"
        )}
      >
        {/* Background Animation for Active State */}
        {isActive && (
          <motion.div
            animate={{
              rotate: 360,
              background: [
                "conic-gradient(from 0deg, #06b6d4, #8b5cf6, #06b6d4)",
                "conic-gradient(from 120deg, #06b6d4, #8b5cf6, #06b6d4)",
                "conic-gradient(from 240deg, #06b6d4, #8b5cf6, #06b6d4)",
                "conic-gradient(from 360deg, #06b6d4, #8b5cf6, #06b6d4)",
              ]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 opacity-20"
          />
        )}

        <div className="relative z-20">
          {isInactive && <Power className="w-12 h-12" />}
          {isConnecting && <Loader2 className="w-12 h-12 animate-spin" />}
          {isActive && (
            <motion.div
              animate={status === 'speaking' ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              <Mic className={cn("w-12 h-12", status === 'speaking' ? "text-purple-400" : "text-cyan-400")} />
            </motion.div>
          )}
        </div>
      </motion.button>

      {/* Status Text */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute -bottom-12 text-zinc-400 font-mono text-xs tracking-widest uppercase"
      >
        {status}
      </motion.div>
    </div>
  );
}
