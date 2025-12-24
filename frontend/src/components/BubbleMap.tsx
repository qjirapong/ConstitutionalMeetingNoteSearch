"use client";

import React, { useEffect, useState } from 'react';

// Life-centric topics mapping to constitutional keywords
const BUBBLES = [


  { id: 5, label: "สิทธิเสรีภาพ\n(Rights)", query: "สิทธิและเสรีภาพ", size: 150, color: "from-violet-400 to-purple-600", delay: "1.5s", top: "45%", left: "45%" },
  { id: 6, label: "คอร์รัปชัน\n(Corruption)", query: "การป้องกันการทุจริต", size: 120, color: "from-red-500 to-rose-600", delay: "3s", top: "15%", left: "75%" },

  { id: 8, label: "เลือกตั้ง\n(Election)", query: "การเลือกตั้ง", size: 135, color: "from-sky-400 to-cyan-500", delay: "1.2s", top: "10%", left: "10%" },
];

const SHADOW_BUBBLES = [
  { id: 1, label: "นายกฯ คนนอก\n(Outsider PM)", query: "นายกรัฐมนตรีคนนอก ที่มานายกรัฐมนตรี", size: 145, color: "from-red-900 to-slate-900", delay: "0s", top: "20%", left: "20%" },
  { id: 2, label: "อำนาจ สว.\n(Senate Power)", query: "ที่มาและอำนาจหน้าที่ของสมาชิกวุฒิสภา", size: 155, color: "from-slate-800 to-black", delay: "1s", top: "50%", left: "50%" },
  { id: 3, label: "ยุทธศาสตร์ชาติ\n(20-Year Plan)", query: "ยุทธศาสตร์ชาติ 20 ปี และการปฏิรูปประเทศ", size: 135, color: "from-gray-700 to-slate-800", delay: "2s", top: "25%", left: "70%" },
  { id: 4, label: "องค์กรอิสระ\n(Independent Orgs)", query: "ที่มาและอำนาจองค์กรอิสระ", size: 130, color: "from-neutral-700 to-stone-800", delay: "0.5s", top: "75%", left: "30%" },
  { id: 5, label: "นิรโทษกรรม\n(Amnesty)", query: "การนิรโทษกรรม คสช.", size: 140, color: "from-red-950 to-black", delay: "1.5s", top: "60%", left: "80%" },
  { id: 6, label: "สืบทอดอำนาจ\n(Retention of Power)", query: "บทเฉพาะกาล การสืบทอดอำนาจ", size: 125, color: "from-zinc-800 to-neutral-900", delay: "3s", top: "15%", left: "50%" },
];

interface BubbleMapProps {
  onSelectTopic: (topic: string) => void;
  mode?: 'normal' | 'shadow';
}

export default function BubbleMap({ onSelectTopic, mode = 'normal' }: BubbleMapProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-50 dark:bg-[#000000]">

      {/* Animated Background Layer */}
      <div className={`absolute inset-0 z-0 pointer-events-none transition-colors duration-1000 ${mode === 'shadow' ? 'bg-black' : 'opacity-30 dark:opacity-20'}`}>
        {mode === 'normal' ? (
          <>
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
            <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-yellow-400 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-[-20%] left-[20%] w-[40%] h-[40%] bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>
          </>
        ) : (
          <>
            <div className="absolute top-[-10%] left-[20%] w-[50%] h-[50%] bg-red-900 rounded-full mix-blend-difference filter blur-[100px] opacity-40 animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[10%] w-[40%] h-[40%] bg-slate-900 rounded-full mix-blend-normal filter blur-[80px] opacity-60"></div>
          </>
        )}
      </div>

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 transition-all duration-500">
        <h2 className={`text-3xl md:text-5xl font-bold select-none text-center px-4 ${mode === 'shadow' ? 'text-red-700 font-serif tracking-widest uppercase drop-shadow-[0_0_15px_rgba(255,0,0,0.5)]' : 'text-slate-300 dark:text-[#262626] opacity-30'}`}>
          {mode === 'shadow' ? (
            <>
              THE HIDDEN AGENDA
              <br />
              <span className="text-sm md:text-lg font-mono font-normal opacity-70 tracking-normal text-red-500">Uncover what lies beneath</span>
            </>
          ) : (
            <>
              What matters to you?
              <br />
              <span className="text-lg md:text-xl font-normal opacity-70">Click a bubble to explore</span>
            </>
          )}
        </h2>
      </div>

      {(mode === 'shadow' ? SHADOW_BUBBLES : BUBBLES).map((bubble) => (
        <button
          key={bubble.id}
          onClick={() => onSelectTopic(bubble.query)}
          className={`absolute flex flex-col items-center justify-center rounded-full shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer hover:scale-110 active:scale-95 bg-gradient-to-br ${bubble.color} text-white font-bold text-center leading-tight z-20 animate-float opacity-90 hover:opacity-100 hover:z-30 ${mode === 'shadow' ? 'border border-red-900/30 shadow-[0_0_30px_rgba(255,0,0,0.2)]' : ''}`}
          style={{
            width: `${bubble.size}px`,
            height: `${bubble.size}px`,
            top: bubble.top,
            left: bubble.left,
            animationDelay: bubble.delay,
            fontSize: `${bubble.size / 6}px`, // Dynamic font size
          }}
        >
          <span className="whitespace-pre-line pointer-events-none">{bubble.label}</span>
        </button>
      ))}

      {/* Add Floating Animation to Global Styles or here via Box */}
      <style jsx global>{`
        @keyframes float {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(2deg); }
          100% { transform: translateY(0px) rotate(0deg); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}
