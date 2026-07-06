import { motion, AnimatePresence } from 'motion/react';
import { Bird } from 'lucide-react';

interface EggLoaderProps {
  isDone?: boolean;
  onComplete?: () => void;
}

export default function EggLoader({ isDone = false, onComplete }: EggLoaderProps) {
  return (
    <div className="flex flex-col items-center justify-center space-y-12 h-64">
      <div className="relative w-36 h-48">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-28 h-8 bg-black/40 rounded-full blur-xl"
        />
        
        <AnimatePresence mode="popLayout">
          {!isDone ? (
            <motion.div 
              key="egg-loading"
              exit={{ scale: 1.1, opacity: 0 }}
              className="relative w-full h-full"
            >
              <motion.div 
                className="w-full h-full bg-egg-shell egg-shape relative overflow-hidden shadow-inner border border-black/5"
                animate={{ 
                  rotate: [-2, 2, -2],
                  y: [-4, 0, -4]
                }}
                transition={{ 
                  repeat: Infinity, 
                  duration: 1.5, 
                  ease: "easeInOut" 
                }}
              >
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.8, 0] }}
                  transition={{ repeat: Infinity, duration: 3, delay: 0.5 }}
                  className="absolute inset-0 flex items-center justify-center opacity-20"
                >
                  <svg viewBox="0 0 100 120" className="w-full h-full fill-none stroke-egg-black/10 stroke-1">
                    <path d="M50 20 L40 40 L60 60 L30 80" />
                    <path d="M70 30 L80 50 L60 70 L90 90" />
                  </svg>
                </motion.div>

                <motion.div 
                  animate={{ opacity: [0.05, 0.2, 0.05] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute inset-0 bg-egg-yellow mix-blend-overlay"
                />
              </motion.div>

              <motion.div 
                animate={{ 
                  y: [-20, -60], 
                  opacity: [1, 0],
                  scale: [1, 0.5]
                }}
                transition={{ repeat: Infinity, duration: 0.8, ease: "easeOut" }}
                className="absolute top-1/2 left-1/2 w-4 h-4 bg-egg-yellow rounded-full egg-shape hatching-glow z-10"
              />
            </motion.div>
          ) : (
            <motion.div 
              key="hatching-result"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.0 }}
              onAnimationComplete={() => {
                setTimeout(() => onComplete?.(), 1500);
              }}
              className="relative w-full h-full flex flex-col items-center justify-center"
            >
              <motion.div 
                initial={{ y: 0, opacity: 1 }}
                animate={{ y: -60, rotate: -30, opacity: 0 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="absolute top-0 w-full h-1/2 bg-egg-shell egg-shape z-20 overflow-hidden"
              />

              <motion.div
                initial={{ y: 20, scale: 0.5 }}
                animate={{ y: 0, scale: 1.2 }}
                transition={{ duration: 1.5, type: "spring", bounce: 0.4, delay: 0.2 }}
                className="bg-egg-yellow p-6 egg-shape shadow-2xl relative z-10"
              >
                <Bird size={48} className="text-egg-black fill-current animate-bounce" />
                
                <div className="absolute inset-0 -z-10 animate-ping">
                   <div className="absolute inset-x-0 h-full w-full bg-egg-yellow/20 rounded-full blur-2xl" />
                </div>
              </motion.div>

              <motion.div 
                initial={{ y: 0 }}
                animate={{ y: 40, rotate: 10, opacity: 0.5 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="absolute bottom-0 w-full h-1/2 bg-egg-shell/80 egg-shape z-0"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.div
        animate={isDone ? { scale: 1.1, color: '#f3d03b' } : { opacity: [0.6, 1, 0.6] }}
        className="flex flex-col items-center gap-4"
      >
        <span className="font-black uppercase tracking-[0.4em] text-sm italic">
          {isDone ? 'System Hatched!' : 'Initialising Nest'}
        </span>
        {!isDone && (
          <div className="flex gap-1.5 mt-2">
            {[0, 1, 2].map((i) => (
              <motion.div 
                key={i}
                animate={{ y: [0, -4, 0] }}
                transition={{ repeat: Infinity, duration: 1, delay: i * 0.15 }}
                className="w-2 h-2 bg-egg-yellow rounded-full shadow-[0_0_8px_rgba(243,208,59,0.5)]"
              />
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
