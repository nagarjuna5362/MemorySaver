import { motion } from 'motion/react';
import { Mail, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function VerificationScreen() {
  const { verificationEmail, setNeedsVerification } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-grid">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel p-8 w-full max-w-md text-center neon-glow-blue"
      >
        <div className="w-20 h-20 bg-accent-blue/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Mail className="text-accent-blue" size={40} />
        </div>
        
        <h2 className="text-3xl font-bold mb-4 font-display">Verify Your Email</h2>
        <p className="text-gray-400 mb-8 leading-relaxed">
          We have sent you a verification email to <span className="text-white font-medium">{verificationEmail}</span>. 
          Please verify and log in.
        </p>

        <button 
          onClick={() => setNeedsVerification(null)}
          className="w-full bg-accent-blue hover:bg-sky-600 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          Back to Login
        </button>
      </motion.div>
    </div>
  );
}
