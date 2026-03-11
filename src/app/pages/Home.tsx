import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { Clock, Play, Square, MessageSquare, LogOut, Calendar } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  // State variables for timer and UI management
  const [isRunning, setIsRunning] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalToday, setTotalToday] = useState(0);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isSyncing, setIsSyncing] = useState(true);
  
  const startTimeRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  const API_URL = 'https://timetracker.simao-azeitona.workers.dev';

  /**
   * 1. 100% DYNAMIC HYDRATION
   * Asks the Cloudflare Worker for the real DB state across all devices
   */
  useEffect(() => {
    const syncWithServer = async () => {
      if (!user?.email) return;

      try {
        const response = await fetch(`${API_URL}/api/status?userId=${user.email}`);
        if (response.ok) {
          const data = await response.json();
          
          // Set the aggregated total for today straight from the database
          setTotalToday(data.todayTotalMs || 0);

          // If there's an active session, resume the timer locally
          if (data.activeTimer) {
            const serverStartTime = new Date(data.activeTimer.start_time).getTime();
            startTimeRef.current = serverStartTime;
            setIsRunning(true);
            setCurrentTime(Date.now() - serverStartTime);
          }
        }
      } catch (error) {
        console.error("Failed to sync with API:", error);
      } finally {
        setIsSyncing(false);
      }
    };

    syncWithServer();
  }, [user]);

  /**
   * 2. TIMER ENGINE
   * Updates the UI every 100ms when the timer is running.
   */
  useEffect(() => {
    if (isRunning && startTimeRef.current) {
      intervalRef.current = window.setInterval(() => {
        setCurrentTime(Date.now() - startTimeRef.current!);
      }, 100);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  /**
   * Prompts the browser for the user's current GPS coordinates.
   */
  const getRealLocation = (): Promise<{ latitude: number, longitude: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by your browser.'));
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude });
        },
        (error) => {
          console.warn("GPS Warning:", error.message);
          resolve({ latitude: 38.7223, longitude: -9.1393 }); // Default: Lisbon fallback
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    });
  };

  /**
   * Handles the Play/Stop button click.
   */
  const handlePlayStop = async () => {
    setIsLoadingLocation(true);
    const action = isRunning ? 'stop' : 'play';
    
    try {
      const location = await getRealLocation();

      const response = await fetch(`${API_URL}/api/timer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: action,
          userId: user?.email || 'user@demo.com',
          latitude: location.latitude,
          longitude: location.longitude
        })
      });

      if (!response.ok) throw new Error('Failed to synchronize with Cloudflare server');

      if (action === 'stop') {
        // Accurately add the completed session to the day's total
        setTotalToday(prev => prev + currentTime);
        setIsRunning(false);
        setCurrentTime(0);
        startTimeRef.current = null;
      } else {
        setIsRunning(true);
        startTimeRef.current = Date.now();
      }
    } catch (error) {
      console.error("Cloudflare API Communication Error:", error);
      alert("Error recording time. Please check your connection.");
    } finally {
      setIsLoadingLocation(false);
    }
  };

  /**
   * Formats milliseconds into an HH:MM:SS string.
   */
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#051020] p-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto">
        <motion.header initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }} className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F38020] to-[#ff9d4d] flex items-center justify-center shadow-lg shadow-[#F38020]/20">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl text-white">TimeTracker</h1>
              <p className="text-[#FAFAFA]/60 text-sm">Hello, {user?.name || 'User'}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-[#FAFAFA]/80 hover:text-white transition-all duration-300">
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Logout</span>
          </button>
        </motion.header>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2, duration: 0.5 }} className="bg-[#0a1a2e] rounded-3xl p-8 md:p-12 shadow-2xl border border-white/5 mb-6">
          <div className="flex items-center gap-2 text-[#FAFAFA]/60 mb-8">
            <Calendar className="w-4 h-4" />
            <span className="text-sm">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>

          <div className="text-center mb-12">
            <motion.div key={isRunning ? 'running' : 'stopped'} initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mb-4">
              <motion.div animate={{ scale: isRunning ? [1, 1.02, 1] : 1 }} transition={{ duration: 2, repeat: isRunning ? Infinity : 0, ease: "easeInOut" }} className="text-7xl md:text-8xl font-mono text-white tracking-wider">
                {formatTime(currentTime)}
              </motion.div>
            </motion.div>
            <AnimatePresence mode="wait">
              {isRunning && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex items-center justify-center gap-2 text-[#F38020]">
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1.5, repeat: Infinity }} className="w-2 h-2 rounded-full bg-[#F38020]" />
                  <span className="text-sm">Synced via Cloudflare Edge</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex justify-center mb-8">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handlePlayStop}
              disabled={isLoadingLocation || isSyncing}
              className={`
                w-32 h-32 rounded-full flex items-center justify-center
                transition-all duration-500 shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed
                ${isRunning ? 'bg-gradient-to-br from-red-500 to-red-600 shadow-red-500/30' : 'bg-gradient-to-br from-[#F38020] to-[#ff9d4d] shadow-[#F38020]/30'}
              `}
            >
              <AnimatePresence mode="wait">
                {isSyncing ? (
                   <span className="text-white text-sm font-medium">Syncing...</span>
                ) : isLoadingLocation ? (
                   <span className="text-white text-sm font-medium">Reading GPS...</span>
                ) : isRunning ? (
                  <motion.div key="stop" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.3 }}>
                    <Square className="w-12 h-12 text-white fill-white" />
                  </motion.div>
                ) : (
                  <motion.div key="play" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.3 }}>
                    <Play className="w-12 h-12 text-white fill-white ml-1" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
          
          <div className="text-center">
            <p className="text-[#FAFAFA]/60 text-sm mb-2">Today's Total</p>
            <p className="text-3xl text-white font-mono">{formatTime(totalToday + (isRunning ? currentTime : 0))}</p>
          </div>
        </motion.div>

        <motion.button
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3, duration: 0.5 }}
          whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/consulta')}
          className="w-full bg-[#0051C3] hover:bg-[#0046a8] text-white py-4 rounded-2xl transition-all duration-300 flex items-center justify-center gap-3 shadow-lg shadow-[#0051C3]/20"
        >
          <MessageSquare className="w-5 h-5" />
          <span className="font-medium">Consult Cloudflare AI Assistant</span>
        </motion.button>
      </motion.div>
    </div>
  );
}