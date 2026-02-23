import { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, ArrowRight, Loader2, User as UserIcon, Github, Facebook } from 'lucide-react';
import { auth } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup,
  FacebookAuthProvider,
  updateProfile,
  sendEmailVerification,
  signOut,
  sendPasswordResetEmail,
  browserPopupRedirectResolver
} from 'firebase/auth';
import { useAuth } from '../contexts/AuthContext';

interface AuthFormProps {
  type: 'login' | 'register';
  onSuccess: () => void;
}

export default function AuthForm({ type, onSuccess }: AuthFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const { setNeedsVerification, error: syncError, clearSyncError } = useAuth();

  const displayError = error || syncError;

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Please enter your email address first.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccessMessage('');
    try {
      await sendPasswordResetEmail(auth, email);
      setSuccessMessage('Password reset email sent! Check your inbox.');
    } catch (err: any) {
      console.error('Reset error', err);
      setError('Failed to send reset email. Please check the email address.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (providerName: 'google' | 'facebook') => {
    setLoading(true);
    setError('');
    clearSyncError();
    try {
      let provider;
      if (providerName === 'google') {
        provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
      } else {
        provider = new FacebookAuthProvider();
      }
      
      // Using browserPopupRedirectResolver helps with iframe/cross-origin issues
      const result = await signInWithPopup(auth, provider, browserPopupRedirectResolver);
      
      if (result.user && !result.user.emailVerified && providerName !== 'google') {
        await sendEmailVerification(result.user);
        setNeedsVerification(result.user.email);
        await signOut(auth);
      } else {
        onSuccess();
      }
    } catch (err: any) {
      console.error(`${providerName} login error`, err);
      if (err.code === 'auth/account-exists-with-different-credential') {
        setError('An account already exists with the same email address but different sign-in credentials. Please sign in using your original provider.');
      } else if (err.code === 'auth/popup-closed-by-user') {
        setError('Login window was closed. Please try again.');
      } else if (err.code === 'auth/popup-blocked') {
        setError('Login popup was blocked by your browser. Please allow popups for this site.');
      } else if (err.code === 'auth/cancelled-popup-request') {
        // Ignore
      } else if (err.code === 'auth/network-request-failed') {
        setError('Network error. Please check your connection.');
      } else {
        setError(`${providerName} authentication failed: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    clearSyncError();

    try {
      if (type === 'login') {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        if (!userCredential.user.emailVerified) {
          setNeedsVerification(userCredential.user.email);
          await signOut(auth);
        } else {
          onSuccess();
        }
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (name) {
          await updateProfile(userCredential.user, { displayName: name });
        }
        await sendEmailVerification(userCredential.user);
        setNeedsVerification(userCredential.user.email);
        await signOut(auth);
      }
    } catch (err: any) {
      console.error('Auth error', err);
      let message = 'Authentication failed';
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        message = 'Invalid email or password';
      } else if (err.code === 'auth/email-already-in-use') {
        message = 'Email already in use';
      } else if (err.code === 'auth/weak-password') {
        message = 'Password should be at least 6 characters';
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel p-8 w-full max-w-md neon-glow-blue relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent-blue/10 blur-3xl -z-10" />
      
      <h2 className="text-3xl font-bold mb-2 font-display">
        {type === 'login' ? 'Welcome Back' : 'Create Account'}
      </h2>
      <p className="text-gray-400 mb-8 text-sm">
        {type === 'login' ? 'Enter your credentials to access your vault.' : 'Join MemorySaver and secure your digital life.'}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {useAuth().firebaseUser && !useAuth().user && (
          <div className="bg-accent-blue/10 border border-accent-blue/20 p-3 rounded-xl flex items-center gap-3 mb-4">
            <Loader2 className="animate-spin text-accent-blue" size={18} />
            <span className="text-sm text-accent-blue font-medium">Finalizing your secure session...</span>
          </div>
        )}
        {type === 'register' && (
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Full Name</label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input 
                type="text" 
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-accent-blue transition-colors"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>
        )}

        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input 
              type="email" 
              required
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-accent-blue transition-colors"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input 
              type="password" 
              required
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-accent-blue transition-colors"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {type === 'login' && (
            <div className="flex justify-start">
              <button 
                type="button"
                onClick={handleForgotPassword}
                className="text-xs text-accent-blue hover:text-sky-400 transition-colors"
              >
                Forgot Password?
              </button>
            </div>
          )}
        </div>

        {displayError && (
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-400 text-sm bg-red-400/10 p-3 rounded-lg border border-red-400/20"
          >
            {displayError}
          </motion.p>
        )}

        {successMessage && (
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-green-400 text-sm bg-green-400/10 p-3 rounded-lg border border-green-400/20"
          >
            {successMessage}
          </motion.p>
        )}

        <button 
          disabled={loading}
          className="w-full bg-gradient-to-r from-accent-blue to-blue-600 hover:from-sky-400 hover:to-blue-500 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <>
              {type === 'login' ? 'Sign In' : 'Get Started'}
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8">
        <div className="relative flex items-center justify-center mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/10"></div>
          </div>
          <span className="relative px-4 bg-black text-xs text-gray-500 uppercase tracking-widest">Or continue with</span>
        </div>

        <div className="space-y-3">
          <button 
            type="button"
            onClick={() => handleSocialLogin('google')}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3 bg-white text-black rounded-xl hover:bg-gray-100 transition-all disabled:opacity-50 font-bold"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M12 5.04c1.9 0 3.53.66 4.87 1.92l3.64-3.64C18.29 1.19 15.38 0 12 0 7.31 0 3.25 2.69 1.25 6.63l4.22 3.27C6.44 7.16 9 5.04 12 5.04z"/>
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.76 2.91c2.2-2.02 3.66-5 3.66-8.73z"/>
              <path fill="#FBBC05" d="M5.47 14.91c-.24-.72-.37-1.49-.37-2.28s.13-1.56.37-2.28L1.25 7.08C.45 8.68 0 10.28 0 12s.45 3.32 1.25 4.92l4.22-3.01z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.97-1.07 7.96-2.91l-3.76-2.91c-1.1.74-2.51 1.18-4.2 1.18-3.24 0-5.99-2.18-6.97-5.12l-4.22 3.27C3.25 21.31 7.31 24 12 24z"/>
            </svg>
            Continue with Google
          </button>
          
          <button 
            type="button"
            onClick={() => handleSocialLogin('facebook')}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3 bg-[#1877F2] text-white rounded-xl hover:bg-[#166fe5] transition-all disabled:opacity-50 font-bold"
          >
            <Facebook size={20} />
            Continue with Facebook
          </button>
        </div>
      </div>
    </div>
  );
}
