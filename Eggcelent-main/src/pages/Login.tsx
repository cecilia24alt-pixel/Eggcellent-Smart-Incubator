import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { Button, Input, BrandLogo } from '../components/UI';
import { LogIn, Mail, ArrowLeft, Send } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      if (isForgotPassword) {
        await sendPasswordResetEmail(auth, email);
        setMessage('Password reset email sent. Please check your inbox.');
      } else if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-egg-black flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md glass-panel p-10 space-y-8 hatching-glow shadow-2xl"
      >
        <button 
          onClick={() => navigate('/')}
          className="absolute top-6 left-6 text-white/40 hover:text-white transition-colors"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="text-center space-y-4">
          <BrandLogo size="lg" className="justify-center mb-6" />
          <h1 className="text-4xl font-black italic uppercase tracking-tighter">
            {isForgotPassword ? 'Reset Nest' : (isSignUp ? 'Create Account' : 'Welcome Back')}
          </h1>
          <p className="text-egg-muted text-sm px-4">
            {isForgotPassword 
              ? 'Enter your email to receive a password reset link' 
              : (isSignUp ? 'Join the smart incubation community' : 'Access your smart hatchery and monitor your eggs')}
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs font-bold uppercase tracking-widest text-center">
            {error}
          </div>
        )}

        {message && (
          <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg text-green-500 text-xs font-bold uppercase tracking-widest text-center">
            {message}
          </div>
        )}

        <form onSubmit={handleEmailAuth} className="space-y-4">
          <Input 
            label="Email Address"
            type="email"
            placeholder="hatchery@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {!isForgotPassword && (
            <Input 
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          )}

          {!isForgotPassword && !isSignUp && (
            <div className="flex justify-end">
              <button 
                type="button"
                onClick={() => setIsForgotPassword(true)}
                className="text-[10px] font-bold uppercase tracking-[0.2em] text-egg-yellow/60 hover:text-egg-yellow transition-colors"
              >
                Forgot Password?
              </button>
            </div>
          )}

          <Button type="submit" className="w-full h-12" disabled={loading}>
            {loading ? 'Processing...' : (isForgotPassword ? 'Send Reset Link' : (isSignUp ? 'Sign Up' : 'Sign In'))}
            {isForgotPassword ? <Send className="ml-2" size={18} /> : <LogIn className="ml-2" size={18} />}
          </Button>
        </form>

        {isForgotPassword ? (
          <div className="text-center">
            <button 
              onClick={() => setIsForgotPassword(false)}
              className="flex items-center justify-center gap-2 mx-auto text-xs font-bold uppercase tracking-widest text-white/40 hover:text-white transition-colors"
            >
              <ArrowLeft size={14} /> Back to Sign In
            </button>
          </div>
        ) : (
          <>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-egg-black px-2 text-white/20 tracking-widest font-bold">Or continue with</span>
              </div>
            </div>

            <Button 
              variant="outline" 
              className="w-full h-12 flex items-center justify-center gap-3 bg-white/5 border-white/10 hover:bg-white/10"
              onClick={handleGoogleLogin}
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
              Google
            </Button>

            <div className="text-center">
              <button 
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-xs font-bold uppercase tracking-widest text-egg-yellow hover:text-yellow-400 transition-colors"
              >
                {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
