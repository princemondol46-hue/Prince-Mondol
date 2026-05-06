import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, X, Coins, Sparkles } from 'lucide-react';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../lib/AuthContext';
import confetti from 'canvas-confetti';
import { cn } from '../../lib/utils';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DailyBonusModal({ isOpen, onClose }: ModalProps) {
  const { userData, settings } = useAuth();
  const [claiming, setClaiming] = useState(false);

  const rewards = settings?.dailyBonusDays || [10, 20, 30, 40, 50, 75, 100];
  const today = new Date().toISOString().split('T')[0];
  const hasClaimedToday = userData?.lastBonusDate === today;

  const handleClaim = async () => {
    if (!userData || hasClaimedToday) return;
    setClaiming(true);
    try {
      const reward = rewards[userData.streakDay % 7];
      await updateDoc(doc(db, 'users', userData.uid), {
        balance: increment(reward),
        totalEarned: increment(reward),
        streakDay: increment(1),
        lastBonusDate: today
      });
      confetti({ particleCount: 100, spread: 70 });
      alert(`Claimed ${reward} coins!`);
      onClose();
    } catch (err) {
      alert('Failed to claim bonus.');
    } finally {
      setClaiming(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            className="bg-surface-dark border-t border-white/10 rounded-t-[40px] w-full max-w-[430px] p-8 space-y-8 relative z-10 overflow-hidden"
          >
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16" />
             
             <div className="flex justify-between items-center">
               <h2 className="text-xl font-display font-black text-white">Daily Bonus 🎁</h2>
               <button onClick={onClose} className="p-2 text-muted hover:text-white"><X size={24} /></button>
             </div>

             <div className="grid grid-cols-4 gap-3">
               {rewards.map((reward, idx) => (
                 <div 
                   key={idx} 
                   className={cn(
                     "aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 border transition-all",
                     (userData?.streakDay || 0) > idx ? "bg-primary/20 border-primary/40 text-primary" : (userData?.streakDay || 0) === idx ? "bg-white/5 border-primary active-glow text-white" : "bg-white/5 border-white/5 text-muted"
                   )}
                 >
                   <span className="text-[10px] font-black uppercase">Day {idx + 1}</span>
                   <Coins size={16} className={idx === 6 ? 'text-gold' : ''} />
                   <span className="text-xs font-bold">{reward}</span>
                 </div>
               ))}
             </div>

             <button
               onClick={handleClaim}
               disabled={hasClaimedToday || claiming}
               className="w-full btn-gradient py-4 rounded-2xl text-white font-black tracking-widest uppercase text-sm shadow-xl shadow-primary/20 disabled:opacity-50"
             >
               {hasClaimedToday ? "Already Claimed" : claiming ? "Claiming..." : "Claim Today's Bonus"}
             </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function SpinWheelModal({ isOpen, onClose }: ModalProps) {
  const { userData } = useAuth();
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<number | null>(null);

  const options = [5, 10, 20, 50, 2, 15, 30, 100];
  const arc = 360 / options.length;

  const handleSpin = async () => {
    if (spinning) return;
    
    // Check if claimed today
    const today = new Date().toISOString().split('T')[0];
    if (userData?.lastSpinDate === today) {
       alert('You have already used your spin for today!');
       return;
    }

    setSpinning(true);
    const randomIndex = Math.floor(Math.random() * options.length);
    const extraRotations = 10;
    const finalRotation = rotation + (360 * extraRotations) + (randomIndex * arc);
    
    setRotation(finalRotation);

    setTimeout(async () => {
      const reward = options[(options.length - randomIndex) % options.length];
      setResult(reward);
      setSpinning(false);
      
      try {
        await updateDoc(doc(db, 'users', userData!.uid), {
          balance: increment(reward),
          totalEarned: increment(reward),
          lastSpinDate: today
        });
        confetti({ particleCount: 150, spread: 80 });
      } catch (e) {}
    }, 4000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/90 backdrop-blur-md" />
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-surface-dark border border-white/10 rounded-[40px] w-full max-w-sm p-8 space-y-8 relative z-10 text-center"
          >
             <h2 className="text-xl font-display font-black text-white">Spin & Win 🎡</h2>

             <div className="relative mx-auto w-64 h-64 bg-primary/20 rounded-full border-8 border-white/10 flex items-center justify-center overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -mt-4 z-20 text-gold scale-x-150">▼</div>
                <motion.div 
                  animate={{ rotate: rotation }}
                  transition={{ duration: 4, ease: [0.17, 0.67, 0.12, 0.99] }}
                  className="w-full h-full rounded-full relative"
                >
                  {options.map((val, i) => (
                    <div 
                      key={i} 
                      className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[32px] border-l-transparent border-r-[32px] border-r-transparent border-t-[128px] origin-bottom"
                      style={{ 
                        transform: `rotate(${i * arc}deg) translateY(-128px)`,
                        borderTopColor: i % 2 === 0 ? '#7C3AED' : '#4C1D95'
                      }}
                    >
                       <span className="absolute -top-[120px] left-1/2 -translate-x-1/2 text-white font-black text-xs rotate-180 mb-4">{val}</span>
                    </div>
                  ))}
                </motion.div>
                <div className="absolute inset-0 m-auto w-10 h-10 bg-white rounded-full z-10 shadow-xl border-4 border-primary" />
             </div>

             <button
               onClick={handleSpin}
               disabled={spinning}
               className="w-full btn-gradient py-4 rounded-2xl text-white font-black tracking-widest uppercase text-sm shadow-xl shadow-primary/20 disabled:opacity-50"
             >
               {spinning ? 'SPINNING...' : 'SPIN FOR 1 COIN'}
             </button>

             {result !== null && !spinning && (
               <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-xl font-display font-black text-gold">
                 CONGRATS! YOU WON {result} 🪙
               </motion.div>
             )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ScratchCardModal({ isOpen, onClose }: ModalProps) {
  const { userData } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scratched, setScratched] = useState(false);
  const [reward, setReward] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setScratched(false);
      setReward(Math.floor(Math.random() * 45) + 5);
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Fill gray
      ctx.fillStyle = '#4B5563';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Add text pattern
      ctx.font = 'bold 16px Sora';
      ctx.fillStyle = '#6B7280';
      for(let i=0; i<300; i+=60) {
        for(let j=0; j<160; j+=40) {
          ctx.fillText('SCRATCH', i+5, j+25);
        }
      }
    }
  }, [isOpen]);

  const scratch = (e: any) => {
    if (scratched) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches[0].clientX) - rect.left;
    const y = (e.clientY || e.touches[0].clientY) - rect.top;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();

    // Check percentage loosely
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] === 0) transparent++;
    }
    
    if (transparent / (canvas.width * canvas.height) > 0.6) {
      revealAll();
    }
  };

  const revealAll = async () => {
    setScratched(true);
    const today = new Date().toISOString().split('T')[0];
    try {
      await updateDoc(doc(db, 'users', userData!.uid), {
        balance: increment(reward),
        totalEarned: increment(reward),
        lastScratchDate: today
      });
      confetti({ particleCount: 50, spread: 40 });
    } catch (e) {}
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/90 backdrop-blur-md" />
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="bg-surface-dark border border-white/10 rounded-[40px] w-full max-w-sm p-8 space-y-8 relative z-10 text-center overflow-hidden"
          >
             <h2 className="text-xl font-display font-black text-white">Scratch & Win 🎟️</h2>
             
             <div className="relative mx-auto w-full max-w-[300px] h-40 bg-white/5 rounded-2xl flex items-center justify-center overflow-hidden border border-white/10">
                <div className="text-center space-y-2">
                   <Sparkles className="mx-auto text-gold" size={32} />
                   <p className="text-3xl font-display font-black text-white">🪙 {reward}</p>
                   <p className="text-[10px] font-black uppercase text-accent tracking-widest">You Won!</p>
                </div>
                <canvas 
                  ref={canvasRef}
                  width={300}
                  height={160}
                  onMouseMove={scratch}
                  onTouchMove={scratch}
                  className={cn("absolute inset-0 transition-opacity duration-1000", scratched && "opacity-0")}
                />
             </div>

             <div className="text-muted text-xs font-medium">Scratch 60% of the surface to reveal your reward!</div>

             <button
               onClick={onClose}
               className="w-full glass border-white/10 py-4 rounded-2xl text-white font-bold tracking-widest uppercase text-xs active:scale-95 transition-all"
             >
               Close Modal
             </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
