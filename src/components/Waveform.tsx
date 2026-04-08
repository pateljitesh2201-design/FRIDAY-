/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";

interface WaveformProps {
  status: 'disconnected' | 'connecting' | 'connected' | 'listening' | 'speaking';
  frequencyData?: Uint8Array;
}

export function Waveform({ status, frequencyData }: WaveformProps) {
  const isActive = status === 'listening' || status === 'speaking';
  const bars = Array.from({ length: 20 });

  return (
    <div className="flex items-center justify-center gap-1 h-24">
      {bars.map((_, i) => {
        // Use frequency data if available, otherwise fallback to random
        const freqValue = frequencyData && frequencyData.length > 0 
          ? frequencyData[i % frequencyData.length] / 255 
          : 0;
        
        const height = isActive 
          ? (status === 'speaking' 
              ? 10 + freqValue * 100 
              : 10 + freqValue * 60)
          : 4;

        return (
          <motion.div
            key={i}
            animate={{ height }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 20,
              mass: 0.5
            }}
            className={`w-1 rounded-full transition-colors duration-300 ${
              status === 'speaking' ? 'bg-purple-500' : 'bg-cyan-500'
            } opacity-50`}
          />
        );
      })}
    </div>
  );
}
