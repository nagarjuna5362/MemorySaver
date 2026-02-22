import { motion, useScroll, useTransform } from 'motion/react';
import { Shield, Zap, Cloud, Smartphone, Lock, Globe } from 'lucide-react';
import { useRef } from 'react';

const features = [
  {
    icon: <Shield className="text-accent-blue" />,
    title: "Military-Grade Security",
    description: "Your data is encrypted with AES-256 before it even leaves your device."
  },
  {
    icon: <Zap className="text-accent-orange" />,
    title: "Lightning Fast Sync",
    description: "Proprietary delta-sync technology ensures your files are always up to date."
  },
  {
    icon: <Cloud className="text-accent-blue" />,
    title: "Unlimited Potential",
    description: "Scalable storage solutions that grow with your digital life."
  },
  {
    icon: <Smartphone className="text-accent-orange" />,
    title: "Cross-Platform Access",
    description: "Access your memories from any device, anywhere in the world."
  },
  {
    icon: <Lock className="text-accent-blue" />,
    title: "Zero-Knowledge Privacy",
    description: "We can't see your files. Only you hold the keys to your digital vault."
  },
  {
    icon: <Globe className="text-accent-orange" />,
    title: "Global CDN",
    description: "Edge computing ensures low-latency access no matter where you are."
  }
];

export default function Features() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [-100, 100]);
  const y2 = useTransform(scrollYProgress, [0, 1], [100, -100]);

  return (
    <section ref={sectionRef} className="py-24 px-4 relative overflow-hidden">
      <motion.div 
        style={{ y: y1 }}
        className="absolute top-0 right-0 w-[400px] h-[400px] bg-accent-orange/5 blur-[100px] rounded-full -z-10" 
      />
      <motion.div 
        style={{ y: y2 }}
        className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent-blue/5 blur-[120px] rounded-full -z-10" 
      />
      
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold mb-4 font-display"
          >
            Built for the <span className="text-gradient-blue">Future</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-gray-400 max-w-2xl mx-auto"
          >
            Experience the next generation of cloud storage with features designed to protect and empower your digital presence.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="glass-panel p-8 hover:border-accent-blue/30 transition-all group"
            >
              <div className="mb-6 p-3 bg-white/5 w-fit rounded-2xl group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
