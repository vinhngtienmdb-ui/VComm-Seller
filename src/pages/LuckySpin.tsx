import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Trophy, Coins, RotateCcw, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const PRIZES = [
  { id: 1, label: "100 V-Xu", color: "bg-red-500", value: 100 },
  { id: 2, label: "Voucher 10k", color: "bg-orange-500", value: 10000 },
  { id: 3, label: "500 V-Xu", color: "bg-yellow-500", value: 500 },
  { id: 4, label: "Chúc bạn may mắn", color: "bg-green-500", value: 0 },
  { id: 5, label: "1000 V-Xu", color: "bg-blue-500", value: 1000 },
  { id: 6, label: "Free Ship", color: "bg-indigo-500", value: 15000 },
  { id: 7, label: "50 V-Xu", color: "bg-purple-500", value: 50 },
  { id: 8, label: "Voucher 50k", color: "bg-pink-500", value: 50000 },
];

const LuckySpin = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<typeof PRIZES[0] | null>(null);
  const [spinsLeft, setSpinsLeft] = useState(3);

  const spin = () => {
    if (isSpinning || spinsLeft <= 0) return;

    setIsSpinning(true);
    setResult(null);
    const newRotation = rotation + 1800 + Math.floor(Math.random() * 360);
    setRotation(newRotation);
    setSpinsLeft(prev => prev - 1);

    setTimeout(() => {
      setIsSpinning(false);
      const actualRotation = newRotation % 360;
      const prizeIndex = Math.floor((360 - (actualRotation % 360)) / 45);
      setResult(PRIZES[prizeIndex]);
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-[#ee4d2d] pb-10">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-md sticky top-0 z-50 p-4 flex items-center text-white">
        <Link to="/" className="p-2 hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="flex-1 text-center font-black text-xl tracking-wider">VÒNG QUAY MAY MẮN</h1>
        <div className="w-10" />
      </div>

      <div className="max-w-md mx-auto px-4 mt-8 flex flex-col items-center">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 w-full mb-8">
          <div className="bg-white/20 backdrop-blur-lg rounded-2xl p-4 border border-white/30 text-white text-center">
            <p className="text-xs font-bold opacity-80 uppercase">Lượt quay còn lại</p>
            <p className="text-3xl font-black">{spinsLeft}</p>
          </div>
          <div className="bg-white/20 backdrop-blur-lg rounded-2xl p-4 border border-white/30 text-white text-center">
            <p className="text-xs font-bold opacity-80 uppercase">V-Xu của bạn</p>
            <div className="flex items-center justify-center gap-2">
              <Coins size={20} className="text-yellow-300" />
              <p className="text-3xl font-black">1.250</p>
            </div>
          </div>
        </div>

        {/* The Wheel */}
        <div className="relative w-[320px] h-[320px] md:w-[380px] md:h-[380px] mb-12">
          {/* Outer Ring */}
          <div className="absolute inset-0 rounded-full border-[12px] border-yellow-400 shadow-[0_0_50px_rgba(255,255,0,0.3)] z-10" />
          
          {/* Wheel Content */}
          <motion.div
            animate={{ rotate: rotation }}
            transition={{ duration: 4, ease: [0.13, 0, 0, 1] }}
            className="w-full h-full rounded-full overflow-hidden relative border-8 border-white bg-white shadow-2xl"
          >
            {PRIZES.map((prize, idx) => (
              <div
                key={prize.id}
                className={`absolute top-0 right-0 w-1/2 h-1/2 origin-bottom-left flex items-start justify-center pt-8 ${prize.color}`}
                style={{
                  transform: `rotate(${idx * 45}deg)`,
                  clipPath: "polygon(0 0, 100% 0, 100% 100%)",
                }}
              >
                <span className="text-white font-black text-[10px] transform rotate-45 text-center px-2">
                  {prize.label}
                </span>
              </div>
            ))}
          </motion.div>

          {/* Pointer */}
          <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 z-20">
            <div className="w-8 h-10 bg-white clip-path-pointer shadow-lg" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }} />
          </div>

          {/* Center Button */}
          <button
            onClick={spin}
            disabled={isSpinning || spinsLeft <= 0}
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full z-30 shadow-2xl flex flex-col items-center justify-center border-4 border-white transition-transform active:scale-90
              ${isSpinning ? 'bg-gray-400' : 'bg-yellow-400 hover:bg-yellow-300'}
            `}
          >
            <span className="text-red-600 font-black text-sm">QUAY</span>
            <RotateCcw size={16} className={`text-red-600 mt-1 ${isSpinning ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Result Notification */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5, y: 20 }}
              className="bg-white rounded-3xl p-6 shadow-2xl text-center border-4 border-yellow-400 w-full"
            >
              <Trophy size={48} className="text-yellow-500 mx-auto mb-2" />
              <h2 className="text-2xl font-black text-gray-900 mb-1">CHÚC MỪNG!</h2>
              <p className="text-gray-600 font-medium mb-4">Bạn vừa nhận được:</p>
              <div className="bg-yellow-50 py-3 rounded-2xl border-2 border-yellow-100 flex items-center justify-center gap-3 mb-4">
                <Sparkles className="text-yellow-500" size={20} />
                <span className="text-xl font-black text-yellow-600 uppercase tracking-tight">{result.label}</span>
                <Sparkles className="text-yellow-500" size={20} />
              </div>
              <button
                onClick={() => setResult(null)}
                className="w-full bg-[#ee4d2d] text-white py-3 rounded-xl font-black shadow-lg"
              >
                NHẬN THƯỞNG
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Rules */}
        <div className="mt-12 w-full bg-black/10 backdrop-blur-sm rounded-3xl p-6 text-white text-sm border border-white/10">
          <h3 className="font-black text-lg mb-4 flex items-center gap-2">
            <Sparkles size={20} className="text-yellow-300" />
            THỂ LỆ CHƯƠNG TRÌNH
          </h3>
          <ul className="space-y-3 opacity-90 font-medium">
            <li className="flex gap-2">1. Mỗi ngày bạn có 3 lượt quay miễn phí.</li>
            <li className="flex gap-2">2. V-Xu nhận được sẽ cộng trực tiếp vào ví.</li>
            <li className="flex gap-2">3. Voucher có thời hạn sử dụng trong vòng 24h.</li>
            <li className="flex gap-2">4. Mọi quyết định cuối cùng thuộc về VComm.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default LuckySpin;
