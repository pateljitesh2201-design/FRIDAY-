/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AudioStreamer } from "./lib/audio-streamer";
import { LiveSession } from "./lib/live-session";
import { MicButton } from "./components/MicButton";
import { Waveform } from "./components/Waveform";
import { Sparkles, Shield, Zap } from "lucide-react";

type AppStatus = 'disconnected' | 'connecting' | 'connected' | 'listening' | 'speaking';

export default function App() {
  const [status, setStatus] = useState<AppStatus>('disconnected');
  const [error, setError] = useState<string | null>(null);
  const [frequencyData, setFrequencyData] = useState<Uint8Array>(new Uint8Array(0));
  
  const audioStreamerRef = useRef<AudioStreamer | null>(null);
  const liveSessionRef = useRef<LiveSession | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const updateFrequencyData = useCallback(() => {
    if (audioStreamerRef.current) {
      setFrequencyData(audioStreamerRef.current.getFrequencyData());
    }
    animationFrameRef.current = requestAnimationFrame(updateFrequencyData);
  }, []);

  const handleAudioInput = useCallback((base64Data: string) => {
    if (liveSessionRef.current) {
      liveSessionRef.current.sendAudio(base64Data);
    }
  }, []);

  const toggleSession = async () => {
    if (status === 'disconnected') {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        setError("Missing API Key. Please configure GEMINI_API_KEY in secrets.");
        return;
      }

      try {
        audioStreamerRef.current = new AudioStreamer(handleAudioInput);
        liveSessionRef.current = new LiveSession(apiKey, {
          onAudioOutput: (data) => audioStreamerRef.current?.playAudioChunk(data),
          onInterruption: () => {
            // Logic to stop current playback if needed
          },
          onStatusChange: (newStatus) => setStatus(newStatus as AppStatus),
          onError: (err) => {
            console.error("Live Session Error:", err);
            setError("Connection lost. Try again?");
          }
        });

        await audioStreamerRef.current.start();
        await liveSessionRef.current.connect();
        updateFrequencyData();
      } catch (err) {
        console.error("Initialization Error:", err);
        setError("Failed to start audio or connect to AI.");
        setStatus('disconnected');
      }
    } else {
      liveSessionRef.current?.disconnect();
      audioStreamerRef.current?.stop();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      setStatus('disconnected');
      setFrequencyData(new Uint8Array(0));
    }
  };

  useEffect(() => {
    return () => {
      liveSessionRef.current?.disconnect();
      audioStreamerRef.current?.stop();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [updateFrequencyData]);

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-between p-8 overflow-hidden font-sans selection:bg-cyan-500/30">
      {/* Background Grid/Atmosphere */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(6,182,212,0.05),transparent_70%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* Header */}
      <header className="relative z-10 w-full max-w-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center border border-cyan-500/30">
            <Shield className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tighter uppercase">Friday OS</h1>
            <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">v3.1.0-LIVE</p>
          </div>
        </div>
        <div className="flex gap-4">
          <Zap className="w-4 h-4 text-zinc-700" />
          <Sparkles className="w-4 h-4 text-zinc-700" />
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center w-full max-w-md gap-12">
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-0 w-full p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center"
            >
              {error}
              <button onClick={() => setError(null)} className="ml-2 underline">Dismiss</button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="text-center space-y-2">
          <motion.h2 
            animate={{ opacity: status === 'disconnected' ? 1 : 0.5 }}
            className="text-4xl font-bold tracking-tighter"
          >
            FRIDAY
          </motion.h2>
          <p className="text-zinc-500 text-sm font-medium">
            {status === 'disconnected' ? "Tap to wake me up" : 
             status === 'connecting' ? "Initializing neural link..." :
             status === 'speaking' ? "Speaking..." : "I'm listening, sugar"}
          </p>
        </div>

        <MicButton status={status} onClick={toggleSession} />

        <div className="w-full">
          <Waveform status={status} frequencyData={frequencyData} />
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-md flex flex-col items-center gap-4">
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-zinc-800 to-transparent" />
        <div className="flex justify-between w-full px-4 text-[10px] text-zinc-600 font-mono uppercase tracking-widest">
          <span>Neural Net Active</span>
          <span>Encrypted Session</span>
        </div>
      </footer>
    </div>
  );
}

