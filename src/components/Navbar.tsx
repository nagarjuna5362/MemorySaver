import { Link, useLocation } from 'react-router-dom';
import { Cloud, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';

export default function Navbar() {
  const { user, firebaseUser, logout } = useAuth();
  const location = useLocation();

  const displayName = firebaseUser?.displayName || user?.email?.split('@')[0] || 'User';

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 py-4">
      <div className="max-w-7xl mx-auto glass-panel px-6 py-3 flex items-center justify-between backdrop-blur-md">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="p-2 bg-accent-blue rounded-xl group-hover:rotate-12 transition-transform">
            <Cloud className="text-white" size={24} />
          </div>
          <span className="text-xl font-bold font-display tracking-tight">MemorySaver</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link to="/" className={`text-sm font-medium transition-colors ${location.pathname === '/' ? 'text-accent-blue' : 'text-gray-400 hover:text-white'}`}>Home</Link>
          <a href="#features" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Features</a>
          <a href="#pricing" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Pricing</a>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <Link to="/dashboard" className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all">
                <UserIcon size={18} className="text-accent-blue" />
                <span className="text-sm font-medium hidden sm:inline">
                  {displayName}
                </span>
              </Link>
              <button 
                onClick={logout}
                className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors">Login</Link>
              <Link to="/signup" className="px-5 py-2 bg-accent-blue hover:bg-sky-600 text-white text-sm font-bold rounded-xl transition-all neon-glow-blue">
                Join Now
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
