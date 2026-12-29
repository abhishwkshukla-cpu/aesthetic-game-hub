import React from 'react';
import { motion } from 'framer-motion';
import { Globe, Bot, Hash } from 'lucide-react';

export default function LandingPage({ onSelectAction }) {
  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center pt-16 sm:pt-20 pb-8 px-5">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full flex flex-col items-center text-center"
      >
        {/* Title & Subtitle Pushed Slightly Lower */}
        <h1 className="text-4xl font-bold tracking-tight text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.8)]">
          Game Hub
        </h1>
        <p className="text-xs text-slate-200/90 mt-1.5 mb-8 [text-shadow:0_1px_6px_rgba(0,0,0,0.85)]">
          Uno, Chess &amp; Memory Dice
        </p>

        {/* 3 Vertically Stacked Glass Buttons */}
        <div className="flex flex-col gap-3 w-full">
          <button
            type="button"
            onClick={() => onSelectAction('online')}
            className="w-full rounded-2xl p-4 bg-white/[0.08] backdrop-blur-[3px] border border-white/15 hover:bg-white/20 active:bg-white/25 hover:border-white/40 hover:shadow-[0_0_24px_rgba(255,255,255,0.16)] transition duration-150 flex items-center gap-3.5 text-left active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white leading-tight [text-shadow:0_1px_4px_rgba(0,0,0,0.8)]">
                Play Online
              </h2>
              <p className="text-[11px] text-slate-200/85 mt-0.5 [text-shadow:0_1px_4px_rgba(0,0,0,0.8)]">
                Play with friends
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectAction('ai')}
            className="w-full rounded-2xl p-4 bg-white/[0.08] backdrop-blur-[3px] border border-white/15 hover:bg-white/20 active:bg-white/25 hover:border-white/40 hover:shadow-[0_0_24px_rgba(255,255,255,0.16)] transition duration-150 flex items-center gap-3.5 text-left active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white leading-tight [text-shadow:0_1px_4px_rgba(0,0,0,0.8)]">
                Play with Bot
              </h2>
              <p className="text-[11px] text-slate-200/85 mt-0.5 [text-shadow:0_1px_4px_rgba(0,0,0,0.8)]">
                Solo practice
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectAction('join')}
            className="w-full rounded-2xl p-4 bg-white/[0.08] backdrop-blur-[3px] border border-white/15 hover:bg-white/20 active:bg-white/25 hover:border-white/40 hover:shadow-[0_0_24px_rgba(255,255,255,0.16)] transition duration-150 flex items-center gap-3.5 text-left active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <Hash className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white leading-tight [text-shadow:0_1px_4px_rgba(0,0,0,0.8)]">
                Join with Invite Code
              </h2>
              <p className="text-[11px] text-slate-200/85 mt-0.5 [text-shadow:0_1px_4px_rgba(0,0,0,0.8)]">
                Enter a room code
              </p>
            </div>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
