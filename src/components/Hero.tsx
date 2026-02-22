import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Cloud, Shield, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import Hero3D from './Hero3D';
import { useRef } from 'react';

export default function Hero() {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  return (
    <section ref={containerRef} className="relative min-h-[100vh] flex items-center justify-center px-4 pt-20 overflow-hidden">
      <motion.div style={{ y: y1 }} className="absolute inset-0">
        <Hero3D />
      </motion.div>
      
      <motion.div 
        style={{ opacity, scale }}
        className="max-w-7xl mx-auto text-center relative z-10"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-accent-blue mb-8"
        >
          <Zap size={16} />
          <span>Next-Gen Cloud Storage is Here</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-6xl md:text-8xl font-bold mb-6 font-display leading-tight"
        >
          Secure Your <span className="text-gradient-blue">Memories</span> <br />
          In The <span className="text-gradient-orange">Future</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          MemorySaver provides a premium, encrypted, and lightning-fast home for your most important files. Experience cloud storage as it should be.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link 
            to="/signup"
            className="w-full sm:w-auto px-8 py-4 bg-white text-black font-bold rounded-2xl hover:bg-gray-200 transition-all flex items-center justify-center gap-2 group"
          >
            Start Saving for Free
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link 
            to="/login"
            className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 font-bold rounded-2xl hover:bg-white/10 transition-all"
          >
            Sign In
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-50"
        >
          <div className="flex items-center justify-center gap-2">
            <Shield size={20} />
            <span className="text-sm font-medium">End-to-End Encrypted</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Cloud size={20} />
            <span className="text-sm font-medium">1GB Free Storage</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Zap size={20} />
            <span className="text-sm font-medium">Instant Sync</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Shield size={20} />
            <span className="text-sm font-medium">GDPR Compliant</span>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
