"use client";

import React from 'react';
import { Quote, Search } from 'lucide-react';

const HIGHLIGHTS = [
    {
        id: 1,
        text: "รัฐธรรมนูญนี้ขี้โกง... ขี้โกงเฉพาะคนที่ทุจริต แต่สำหรับคนสุจริต รัฐธรรมนูญนี้คุ้มครอง",
        author: "นายมีชัย ฤชุพันธุ์",
        role: "ประธานกรรมการร่างรัฐธรรมนูญ",
        topic: "การปราบปรามการทุจริต",
        query: "คำกล่าวที่ว่า 'รัฐธรรมนูญนี้ขี้โกง' หมายความว่าอย่างไรและพูดเมื่อไหร่",
        color: "from-rose-400 to-red-500"
    },
    {
        id: 2,
        text: "เราต้องการเห็นการปฏิรูปที่เกิดขึ้นจริง ไม่ใช่แค่เขียนไว้ในกฎหมายแต่ไม่มีผลในทางปฏิบัติ",
        author: "กรรมการร่างรัฐธรรมนูญ",
        role: "ที่ประชุม",
        topic: "การปฏิรูปประเทศ",
        query: "การอภิปรายเรื่อง 'การปฏิรูปที่เกิดขึ้นจริง' ในที่ประชุม",
        color: "from-sky-400 to-blue-500"
    },
    {
        id: 3,
        text: "สิทธิเสรีภาพของปวงชนชาวไทยต้องได้รับการคุ้มครองอย่างแท้จริง ไม่ใช่เพียงแค่ตัวอักษร",
        author: "คณะอนุกรรมการ",
        role: "ด้านสิทธิและเสรีภาพ",
        topic: "สิทธิและเสรีภาพ",
        query: "การคุ้มครองสิทธิเสรีภาพ 'อย่างแท้จริง' ในการร่างรัฐธรรมนูญ",
        color: "from-violet-400 to-purple-500"
    },
    {
        id: 4,
        text: "การเลือกตั้งต้องบริสุทธิ์และยุติธรรม กลไกการตรวจสอบต้องเข้มแข็ง",
        author: "นายมีชัย ฤชุพันธุ์",
        role: "ประธานกรรมการร่างรัฐธรรมนูญ",
        topic: "ระบบการเลือกตั้ง",
        query: "คำกล่าวของนายมีชัยเรื่อง 'การเลือกตั้งต้องบริสุทธิ์และยุติธรรม'",
        color: "from-emerald-400 to-green-500"
    },
    {
        id: 5,
        text: "ต้องให้ความสำคัญกับเด็กเล็กและการศึกษาตั้งแต่วัยก่อนเรียน",
        author: "คณะกรรมการปฏิรูป",
        role: "ด้านการศึกษา",
        topic: "การศึกษา",
        query: "ข้อเสนอเรื่อง 'การศึกษาตั้งแต่วัยก่อนเรียน' ในที่ประชุม",
        color: "from-amber-400 to-orange-500"
    },
    {
        id: 6,
        text: "ศาลรัฐธรรมนูญต้องเป็นที่พึ่งสุดท้ายที่ประชาชนเชื่อมั่นได้",
        author: "ที่ประชุม",
        role: "ด้านกระบวนการยุติธรรม",
        topic: "ศาลรัฐธรรมนูญ",
        query: "ความเห็นที่ว่า 'ศาลรัฐธรรมนูญต้องเป็นที่พึ่งสุดท้าย'",
        color: "from-indigo-400 to-blue-600"
    },
    {
        id: 7,
        text: "การกระจายอำนาจสู่ท้องถิ่นต้องเป็นไปอย่างมีประสิทธิภาพและตรวจสอบได้",
        author: "อนุกรรมการท้องถิ่น",
        role: "การปกครองท้องถิ่น",
        topic: "การกระจายอำนาจ",
        query: "การอภิปรายเรื่อง 'การกระจายอำนาจสู่ท้องถิ่น' และการตรวจสอบ",
        color: "from-teal-400 to-emerald-600"
    },
    {
        id: 8,
        text: "ระบบสาธารณสุขต้องครอบคลุมและเท่าเทียมสำหรับประชาชนทุกคน",
        author: "กรรมาธิการสังคม",
        role: "ด้านสาธารณสุข",
        topic: "สาธารณสุข",
        query: "ข้อเสนอเรื่อง 'ระบบสาธารณสุขที่เท่าเทียม' สำหรับทุกคน",
        color: "from-cyan-400 to-blue-500"
    },
    {
        id: 9,
        text: "การศึกษาต้องสร้างพลเมืองที่มีคุณภาพและเคารพในกฎหมาย",
        author: "ที่ประชุม",
        role: "เป้าหมายการศึกษา",
        topic: "พลเมือง",
        query: "แนวคิดเรื่อง 'การศึกษาสร้างพลเมืองที่มีคุณภาพ'",
        color: "from-yellow-400 to-orange-500"
    }

];

const SHADOW_HIGHLIGHTS = [
    {
        id: 1,
        text: "ทำไมต้องมี สว. มาจากการแต่งตั้ง? เพื่อควบคุมรัฐบาลเลือกตั้งใช่หรือไม่?",
        author: "สมาชิก สปท.",
        role: "ผู้เสนอความเห็น",
        topic: "อำนาจ สว.",
        query: "ที่มาและอำนาจของ สว. 250 คน",
        color: "from-red-600 to-black"
    },
    {
        id: 2,
        text: "มาตรา นี้อาจเปิดช่องให้นายกฯ ไม่ต้องมาจาก สส. ... เป็นการสืบทอดอำนาจทางอ้อม",
        author: "กรรมาธิการร่างฯ",
        role: "ข้อสังเกต",
        topic: "นายกฯ คนนอก",
        query: "นายกรัฐมนตรีคนนอก บัญชีรายชื่อ",
        color: "from-red-900 to-slate-900"
    },
    {
        id: 3,
        text: "ยุทธศาสตร์ชาติ 20 ปี จะเป็นโซ่ตรวนผูกมัดรัฐบาลในอนาคต",
        author: "นักวิชาการ",
        role: "ความเห็นประกอบ",
        topic: "ยุทธศาสตร์ชาติ",
        query: "ผลผูกพันของยุทธศาสตร์ชาติ 20 ปี",
        color: "from-gray-600 to-slate-800"
    },
    {
        id: 4,
        text: "นิรโทษกรรม คสช. เป็นการลบล้างความผิดทั้งหมดที่ผ่านมา... ชอบธรรมหรือไม่?",
        author: "ที่ประชุม",
        role: "บทเฉพาะกาล",
        topic: "นิรโทษกรรม",
        query: "การนิรโทษกรรมคำสั่ง คสช.",
        color: "from-red-950 to-black"
    },
    {
        id: 5,
        text: "องค์กรอิสระมีอำนาจมากเกินไป จนสามารถชี้เป็นชี้ตายรัฐบาลได้",
        author: "สมาชิกสภาฯ",
        role: "การตรวจสอบ",
        topic: "องค์กรอิสระ",
        query: "อำนาจการตรวจสอบขององค์กรอิสระ",
        color: "from-stone-700 to-neutral-900"
    },
    {
        id: 6,
        text: "การแก้ไขรัฐธรรมนูญทำได้ยากจนแทบเป็นไปไม่ได้ เป็นฉบับแก้ยากที่สุด",
        author: "กรรมาธิการ",
        role: "การแก้ไข รธน.",
        query: "หลักเกณฑ์การแก้ไขเพิ่มเติมรัฐธรรมนูญ",
        color: "from-zinc-700 to-slate-900"
    },
    {
        id: 7,
        text: "ระบบเลือกตั้งแบบจัดสรรปันส่วนผสมนี้ ออกแบบมาเพื่อไม่ให้พรรคใดได้เสียงข้างมากใช่หรือไม่?",
        author: "นักวิชาการ",
        role: "ข้อสังเกต",
        topic: "ระบบเลือกตั้ง",
        query: "เจตนารมณ์ของระบบเลือกตั้งแบบจัดสรรปันส่วนผสม",
        color: "from-red-800 to-slate-900"
    },
    {
        id: 8,
        text: "การคงอำนาจตามมาตรา 44 ไว้จนกว่าจะมีคณะรัฐมนตรีใหม่ เป็นเรื่องที่น่ากังวลอย่างยิ่ง",
        author: "ผู้แทนภาคประชาชน",
        role: "บทเฉพาะกาล",
        topic: "อำนาจ คสช.",
        query: "การใช้อำนาจตามมาตรา 44 ในบทเฉพาะกาล",
        color: "from-rose-900 to-black"
    },
    {
        id: 9,
        text: "กกต. ชุดใหม่ที่จะสรรหา มีความยึดโยงกับผู้มีอำนาจปัจจุบันมากน้อยเพียงใด?",
        author: "ฝ่ายค้าน",
        role: "องค์กรอิสระ",
        topic: "กกต.",
        query: "ที่มาและอำนาจของคณะกรรมการการเลือกตั้ง",
        color: "from-neutral-800 to-stone-900"
    },
    {
        id: 10,
        text: "เราเขียนกฎหมายให้ 'คนดี' มาปกครอง แต่ใครจะเป็นคนตัดสินว่าใครคือคนดี?",
        author: "สมาชิก สปท.",
        role: "ข้อสังเกต",
        topic: "คนดี",
        query: "แนวคิดเรื่องคนดีในการร่างรัฐธรรมนูญ",
        color: "from-indigo-950 to-slate-900"
    },
    {
        id: 11,
        text: "ทำไมห้ามรณรงค์รับหรือไม่รับร่างรัฐธรรมนูญ? ประชาชนไม่มีสิทธิแสดงความเห็นหรือ?",
        author: "กลุ่มประชาธิปไตย",
        role: "การทำประชามติ",
        topic: "ประชามติ",
        query: "การปิดกั้นเสรีภาพในช่วงประชามติร่างรัฐธรรมนูญ",
        color: "from-rose-950 to-red-950"
    },
    {
        id: 12,
        text: "บัตรใบเดียวเลือกทั้งคนทั้งพรรค... มันบิดเบือนเจตนารมณ์ของประชาชนหรือไม่?",
        author: "นักวิชาการรัฐศาสตร์",
        role: "ระบบเลือกตั้ง",
        topic: "บัตรใบเดียว",
        query: "ปัญหาของระบบเลือกตั้งแบบบัตรใบเดียว",
        color: "from-slate-900 to-black"
    }
];

interface QuoteGalleryProps {
    onQuoteClick: (query: string) => void;
    mode?: 'normal' | 'shadow';
}

export default function QuoteGallery({ onQuoteClick, mode = 'normal' }: QuoteGalleryProps) {
    const highlights = mode === 'shadow' ? SHADOW_HIGHLIGHTS : HIGHLIGHTS;

    return (
        <div className={`w-full h-full overflow-y-auto p-4 md:p-8 transition-colors duration-500 ${mode === 'shadow' ? 'bg-[#0a0a0a]' : 'bg-transparent'}`}>
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-10 animate-fade-in-up">
                    <h2 className={`text-3xl md:text-4xl font-bold mb-2 transition-colors ${mode === 'shadow' ? 'text-red-600 tracking-widest font-serif uppercase drop-shadow-[0_0_10px_rgba(220,38,38,0.5)]' : 'text-slate-800 dark:text-white'}`}>
                        {mode === 'shadow' ? 'THE SILENCED VOICES' : 'Voices of the Constitution'}
                    </h2>
                    <p className={`transition-colors ${mode === 'shadow' ? 'text-red-400 font-mono tracking-wide' : 'text-slate-500 dark:text-slate-400'}`}>
                        {mode === 'shadow' ? 'What they warned us about...' : 'Key insights and highlights from the drafting committee'}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {highlights.map((item, index) => (
                        <div
                            key={item.id}
                            onClick={() => onQuoteClick(item.query)}
                            className={`group relative rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer hover:-translate-y-1 ${mode === 'shadow' ? 'bg-black border border-red-900/40 hover:border-red-600/60 shadow-[0_0_15px_rgba(0,0,0,0.5)]' : 'bg-white dark:bg-[#1a1a1a] border border-slate-100 dark:border-[#333]'}`}
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${item.color} opacity-10 rounded-bl-[100px] rounded-tr-2xl group-hover:opacity-20 transition-opacity`} />

                            <Quote className={`w-8 h-8 mb-4 text-transparent bg-clip-text bg-gradient-to-br ${item.color} opacity-50`} strokeWidth={0} fill="currentColor" />

                            <p className="text-lg md:text-xl font-medium text-slate-700 dark:text-[#dbdbdb] mb-6 leading-relaxed relative z-10 font-serif italic">
                                "{item.text}"
                            </p>

                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${item.color} flex items-center justify-center text-white text-xs font-bold shadow-md`}>
                                    {item.author.charAt(0)}
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                                        {item.author} <span className="font-normal text-slate-500 dark:text-gray-400">({item.role})</span>
                                    </h4>
                                </div>
                            </div>

                            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-[#333] flex justify-between items-center text-xs">
                                <span className={`px-2 py-1 rounded-md  font-medium ${mode === 'shadow' ? 'bg-red-950/30 text-red-500' : 'bg-slate-100 dark:bg-[#262626] text-slate-600 dark:text-gray-400'}`}>
                                    {item.topic}
                                </span>
                                <span className={`flex items-center gap-1 text-sm font-bold bg-clip-text text-transparent bg-gradient-to-r ${item.color} group-hover:underline underline-offset-4 decoration-current transition-all`}>
                                    Explore Discussion <Search className="w-3 h-3 text-current inline-block" />
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
