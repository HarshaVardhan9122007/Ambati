/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Gamepad2, Trophy, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const handleScoreChange = (newScore: number) => {
    setScore(newScore);
    if (newScore > highScore) {
      setHighScore(newScore);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-cyan-500/30 selection:text-cyan-200 overflow-x-hidden">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-cyan-500/5 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500/5 blur-[120px] rounded-full animate-pulse [animation-delay:2s]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.03)_0%,transparent_70%)]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12 flex flex-col items-center">
        {/* Header */}
        <header className="w-full mb-12 flex flex-col items-center space-y-4">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-zinc-400">Retro Fusion System v1.0</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-6xl md:text-8xl font-black tracking-tighter text-center"
          >
            NEON<span className="text-cyan-400">BEATS</span>
          </motion.h1>
          
          <p className="text-zinc-500 text-center max-w-md font-medium">
            Retro gameplay meets modern soul. Survive the grid while the rhythm flows.
          </p>
        </header>

        <main className="w-full flex flex-col items-center gap-12">
          {/* Game Section */}
          <section className="flex flex-col items-center gap-8 w-full">
            <div className="flex flex-col md:flex-row gap-6 w-full justify-center items-stretch max-w-4xl">
              {/* Stats Card */}
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex-1 bg-zinc-900/50 backdrop-blur-xl border border-white/5 rounded-3xl p-8 flex flex-col justify-between"
              >
                <div className="space-y-6">
                  <div className="flex items-center gap-3 text-cyan-400">
                    <Gamepad2 className="w-5 h-5" />
                    <h3 className="font-mono text-sm uppercase tracking-widest text-zinc-400 font-bold">Session Data</h3>
                  </div>
                  
                  <div className="space-y-1">
                    <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Current Score</p>
                    <p className="text-5xl font-black tabular-nums">{score}</p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Personal Best</p>
                    <div className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-yellow-500/50" />
                      <p className="text-3xl font-black text-white/50 tabular-nums">{highScore}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-white/5">
                  <p className="text-[10px] text-zinc-500 font-mono leading-relaxed">
                    CONTROLS:<br/>
                    ARROWS → NAVIGATE<br/>
                    SPACE → PAUSE / START
                  </p>
                </div>
              </motion.div>

              {/* Game Window */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex-[2] flex justify-center"
              >
                <SnakeGame onScoreChange={handleScoreChange} />
              </motion.div>
            </div>
          </section>

          {/* Music Section */}
          <section className="w-full">
            <MusicPlayer />
          </section>
        </main>

        {/* Footer */}
        <footer className="mt-20 w-full flex flex-col items-center gap-6 opacity-30 hover:opacity-100 transition-opacity">
          <div className="h-px w-24 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          <div className="flex items-center gap-6 text-zinc-500">
             <span className="text-xs font-mono uppercase tracking-widest">Est. 2026</span>
             <Sparkles className="w-4 h-4" />
             <span className="text-xs font-mono uppercase tracking-widest">Built with Pulse AI</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
