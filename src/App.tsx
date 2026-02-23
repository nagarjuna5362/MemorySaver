import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import AuthForm from './components/AuthForm';
import Dashboard from './components/Dashboard';
import VerificationScreen from './components/VerificationScreen';
import ResetPasswordScreen from './components/ResetPasswordScreen';
import { motion } from 'motion/react';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, needsVerification } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-accent-blue border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (needsVerification) return <VerificationScreen />;
  if (!user) return <Navigate to="/login" />;
  return <>{children}</>;
}

function LandingPage() {
  const { needsVerification } = useAuth();
  if (needsVerification) return <VerificationScreen />;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <Hero />
      <div id="features">
        <Features />
      </div>
      <section id="pricing" className="py-24 px-4 text-center">
        <div className="max-w-3xl mx-auto glass-panel p-12 border-accent-orange/20 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-accent-orange/10 blur-[100px] rounded-full" />
          <h2 className="text-4xl font-bold mb-4 font-display">Simple, <span className="text-gradient-orange">Transparent</span> Pricing</h2>
          <p className="text-gray-400 mb-8">Start with 1GB for free. Upgrade as you grow.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 bg-white/5 rounded-2xl border border-white/10">
              <h3 className="text-xl font-bold mb-2">Free</h3>
              <p className="text-3xl font-bold mb-4">$0<span className="text-sm font-normal text-gray-500">/mo</span></p>
              <ul className="text-sm text-gray-400 space-y-2 mb-8 text-left">
                <li>✓ 1GB Secure Storage</li>
                <li>✓ Standard Support</li>
                <li>✓ All File Types</li>
              </ul>
              <button className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors">Current Plan</button>
            </div>
            <div className="p-8 bg-white/5 rounded-2xl border border-accent-blue/30 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-accent-blue text-[10px] font-bold uppercase rounded-full">Popular</div>
              <h3 className="text-xl font-bold mb-2">Pro</h3>
              <p className="text-3xl font-bold mb-4">$9.99<span className="text-sm font-normal text-gray-500">/mo</span></p>
              <ul className="text-sm text-gray-400 space-y-2 mb-8 text-left">
                <li>✓ 1TB Secure Storage</li>
                <li>✓ Priority Support</li>
                <li>✓ Advanced Analytics</li>
              </ul>
              <button className="w-full py-3 bg-accent-blue hover:bg-sky-600 rounded-xl transition-colors font-bold">Upgrade Now</button>
            </div>
          </div>
        </div>
      </section>
      <footer className="py-12 border-t border-white/5 text-center text-gray-500 text-sm">
        <p>© 2026 MemorySaver. All rights reserved. Built for the future.</p>
      </footer>
    </motion.div>
  );
}

function AuthPage({ type }: { type: 'login' | 'register' }) {
  const { user, loading, needsVerification } = useAuth();
  
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-accent-blue border-t-transparent rounded-full animate-spin" />
    </div>
  );
  
  if (needsVerification) return <VerificationScreen />;
  if (user) return <Navigate to="/dashboard" />;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-20 bg-grid">
      <AuthForm type={type} onSuccess={() => {}} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-black text-white selection:bg-accent-blue/30">
          <Navbar />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<AuthPage type="login" />} />
            <Route path="/signup" element={<AuthPage type="register" />} />
            <Route path="/reset-password" element={<ResetPasswordScreen />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <div className="pt-24 min-h-screen bg-grid">
                    <Dashboard />
                  </div>
                </ProtectedRoute>
              } 
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}
