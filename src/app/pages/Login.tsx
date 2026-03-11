import { useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { Clock, AlertCircle } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { loginWithGoogleToken } = useAuth(); 
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Initializes the native Google OAuth popup flow.
   * On success, it passes the token to our AuthContext to fetch the user profile.
   */
  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse: any) => {
      try {
        setIsLoading(true);
        setError(null);
        await loginWithGoogleToken(tokenResponse.access_token);
        navigate('/');
      } catch (err) {
        setError("Failed to retrieve profile from Google.");
        setIsLoading(false);
      }
    },
    onError: () => {
      setError("Google Sign-In was closed or failed.");
      setIsLoading(false);
    },
  });

  const handleLoginClick = () => {
    setIsLoading(true);
    triggerGoogleLogin();
  };

  return (
    <div className="min-h-screen bg-[#051020] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] bg-[#F38020] rounded-full mix-blend-screen filter blur-[150px] opacity-10 animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-[#0051C3] rounded-full mix-blend-screen filter blur-[150px] opacity-10 animate-pulse" style={{ animationDelay: '2s' }} />

      <motion.div 
        initial={{ opacity: 0, y: 30 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo and Branding Header */}
        <div className="flex flex-col items-center mb-10">
          <motion.div 
            initial={{ scale: 0 }} 
            animate={{ scale: 1 }} 
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
            className="w-20 h-20 rounded-full bg-gradient-to-br from-[#F38020] to-[#ff9d4d] flex items-center justify-center shadow-lg shadow-[#F38020]/20 mb-6"
          >
            <Clock className="w-10 h-10 text-white" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ delay: 0.4 }}
            className="text-4xl font-bold text-white tracking-tight mb-2"
          >
            TimeTracker
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ delay: 0.5 }}
            className="text-[#FAFAFA]/60 text-center text-sm"
          >
            AI-powered time management for modern professionals.
          </motion.p>
        </div>

        {/* Login Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} 
          animate={{ opacity: 1, scale: 1 }} 
          transition={{ delay: 0.6, duration: 0.4 }}
          className="bg-[#0a1a2e] rounded-3xl p-8 shadow-2xl border border-white/5"
        >
          <h2 className="text-xl text-white font-medium mb-6 text-center">
            Sign in to your account
          </h2>

          {/* Error Message Alert */}
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }} 
              animate={{ opacity: 1, height: 'auto' }} 
              className="mb-6 bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-200">{error}</p>
            </motion.div>
          )}

          {/* Real Native Google Auth Button */}
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLoginClick}
            disabled={isLoading}
            className="w-full bg-[#FAFAFA] hover:bg-white text-[#404040] py-4 px-6 rounded-2xl transition-all duration-300 flex items-center justify-center gap-3 shadow-lg disabled:opacity-70"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-[#404040]/30 border-t-[#404040] rounded-full animate-spin" />
            ) : (
              <>
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                <span className="font-medium">Continue with Google</span>
              </>
            )}
          </motion.button>
          
          <div className="mt-8 text-center">
            <p className="text-xs text-[#FAFAFA]/40">
              By continuing, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}