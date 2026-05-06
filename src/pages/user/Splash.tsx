import { motion } from 'motion/react';
import { Coins } from 'lucide-react';

export default function Splash() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-bg-dark overflow-hidden">
      <motion.div
        initial={{ rotateY: 0, scale: 0.8 }}
        animate={{ rotateY: 360, scale: 1 }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        className="mb-8"
      >
        <div className="p-6 rounded-full bg-gold/10 relative">
          <Coins size={80} className="text-gold" />
          <div className="absolute inset-0 rounded-full active-glow bg-gold/20 -z-10 animate-pulse" />
        </div>
      </motion.div>
      
      <motion.h1 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-4xl font-display font-bold text-white mb-2"
      >
        TaskEarn
      </motion.h1>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-muted font-sans"
      >
        Work Smart. Earn Real.
      </motion.p>
      
      <div className="mt-12 w-48 h-1 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="h-full bg-primary"
        />
      </div>
    </div>
  );
}
