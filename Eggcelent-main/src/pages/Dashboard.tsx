import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Thermometer, Droplets, Wind, RotateCw, Lightbulb, Camera, 
  Settings, LogOut, Lock, Unlock, Zap, Activity, Info, 
  History, Eye, Play, Square, Plus, Minus, Trash2, 
  ChevronRight, AlertTriangle, CheckCircle2, User, Home,
  Egg, Maximize2, X, SlidersHorizontal, ChevronDown, FileText
} from 'lucide-react';
import { auth, rtdb } from '../lib/firebase';
import { signOut, sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink } from 'firebase/auth';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ref, onValue, update, push, remove, query, orderByChild, limitToLast, set, startAt, endAt, increment } from 'firebase/database';
import { IncubatorState, IncubationCycle, CameraLog } from '../types';
import { Button, cn, Switch, BrandLogo, ConfirmationModal } from '../components/UI';
import EggLoader from '../components/EggLoader';
import { GuidePanel } from '../components/GuidePanel';
import { generateBatchReport } from '../lib/reportUtils';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download } from 'lucide-react';


const StatCard = ({ label, value, unit, colorClass, statusLabel }: any) => (
  <motion.div 
    whileHover={{ y: -5, rotate: [0, -0.5, 0.5, 0] }}
    className="flex-1 glass-panel p-4 md:p-6 flex flex-col items-center justify-center gap-2"
  >
    <span className="text-[10px] md:text-xs font-semibold text-white/40 uppercase tracking-widest">{label}</span>
    <div className={`text-3xl md:text-5xl font-black tracking-tighter ${colorClass}`}>
      {value}<span className="text-xl md:text-2xl ml-1 opacity-40 font-medium">{unit}</span>
    </div>
    {statusLabel && (
      <div className="flex items-center gap-2 mt-2">
        <div className="w-1.5 h-1.5 rounded-full bg-egg-yellow animate-pulse"></div>
        <span className="text-[10px] text-egg-yellow font-bold uppercase tracking-wider">{statusLabel}</span>
      </div>
    )}
  </motion.div>
);

const IconButton = ({ children, active, onClick, className }: any) => (
  <motion.button 
    whileHover={{ scale: 1.1, rotate: [0, -2, 2, 0] }}
    whileTap={{ scale: 0.9 }}
    onClick={onClick}
    className={cn(
      "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300",
      active 
        ? "bg-egg-yellow text-egg-black shadow-[0_0_20px_rgba(243,208,59,0.3)]" 
        : "bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/80",
      className
    )}
  >
    {children}
  </motion.button>
);

const LockZone = ({ children, isLocked, className }: { children: React.ReactNode, isLocked: boolean, className?: string }) => (
  <div className={cn("relative group", className)}>
    {children}
  </div>
);

const ControlsPanel = ({ incubator, pinInput, setPinInput, handleUnlock, updateState, toggleComponent, onResetDay, handleYieldEgg, pinError, onForgotPin, pinResetSent }: any) => {
  const [showCustomDays, setShowCustomDays] = React.useState(false);
  const [yieldAmount, setYieldAmount] = React.useState(1);
  const presets = [14, 18, 21, 24, 28, 35];

  return (
    <div className="flex flex-col gap-6">
      <div className="glass-panel p-5 bg-green-500/5 border-green-500/20 border-2">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-green-500">
            System Live & Authenticated
          </h3>
          <Unlock className="w-4 h-4 text-green-500" />
        </div>
        <p className="text-[10px] text-white/45 uppercase leading-normal tracking-wide">
          Direct hardware configuration active under owner account auth.
        </p>
      </div>

      <div className="flex flex-col gap-8">
        <div className="space-y-3">
          <span className="text-[10px] uppercase text-white/40 tracking-[0.2em] font-bold">Incubation Duration</span>
          <div className="grid grid-cols-4 gap-2">
            {presets.map(d => (
              <button
                key={d}
                disabled={incubator.isLocked}
                onClick={() => { updateState({ totalDays: d }); setShowCustomDays(false); }}
                className={cn(
                  "h-8 text-[10px] rounded-lg border transition-all font-bold",
                  incubator.totalDays === d && !showCustomDays 
                    ? "bg-egg-yellow border-egg-yellow text-egg-black" 
                    : "bg-white/5 border-white/10 text-white/40 hover:text-white"
                )}
              >
                {d}d
              </button>
            ))}
            <button
              disabled={incubator.isLocked}
              onClick={() => setShowCustomDays(true)}
              className={cn(
                "h-8 text-[10px] rounded-lg border transition-all font-bold",
                showCustomDays || !presets.includes(incubator.totalDays)
                  ? "bg-egg-yellow border-egg-yellow text-egg-black" 
                  : "bg-white/5 border-white/10 text-white/40 hover:text-white"
              )}
            >
              Custom
            </button>
          </div>
          {(showCustomDays || !presets.includes(incubator.totalDays)) && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex items-center gap-4 pt-2">
              <input 
                type="number"
                disabled={incubator.isLocked}
                value={incubator.totalDays}
                onChange={(e) => updateState({ totalDays: parseInt(e.target.value) || 0 })}
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white w-20 focus:outline-none focus:border-egg-yellow/50"
              />
              <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest">Days Total</span>
            </motion.div>
          )}
        </div>

        <LockZone isLocked={incubator.isLocked} className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase text-white/40 tracking-[0.2em] font-bold">Progression Tuning</span>
            <span className="text-sm font-black italic text-egg-yellow">DAY {incubator.currentDay}</span>
          </div>
          <div className="flex gap-2">
            <button 
              disabled={incubator.isLocked || incubator.currentDay <= 0}
              onClick={() => updateState({ currentDay: Math.max(0, incubator.currentDay - 1) })}
              className="flex-1 h-10 bg-white/5 border border-white/5 rounded-xl flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all disabled:opacity-30"
            >
              <Minus size={16} />
            </button>
            <button 
              disabled={incubator.isLocked || incubator.currentDay >= incubator.totalDays}
              onClick={() => updateState({ currentDay: incubator.currentDay + 1 })}
              className="flex-1 h-10 bg-white/5 border border-white/5 rounded-xl flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all disabled:opacity-30"
            >
              <Plus size={16} />
            </button>
            <button 
              disabled={incubator.isLocked}
              onClick={onResetDay}
              className="flex-1 h-10 bg-white/5 border border-white/5 rounded-xl flex items-center justify-center text-[10px] font-bold uppercase tracking-widest text-red-500/60 hover:text-red-500 hover:bg-red-500/10 transition-all disabled:opacity-30"
            >
              Reset
            </button>
          </div>
        </LockZone>

        <LockZone isLocked={incubator.isLocked} className="space-y-4">
           <div className="flex items-center justify-between">
             <span className="text-[10px] uppercase text-white/40 tracking-[0.15em] font-bold">Target Temp</span>
             <span className="text-sm font-medium tracking-tight">{incubator.targetTemp.toFixed(1)}°C</span>
           </div>
           <input 
              type="range" min="30" max="45" step="0.1" 
              value={incubator.targetTemp}
              disabled={incubator.isLocked}
              onChange={(e) => updateState({ targetTemp: parseFloat(e.target.value) })}
              className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-egg-yellow disabled:opacity-30 disabled:cursor-not-allowed"
            />

           <div className="flex items-center justify-between mt-6">
             <span className="text-[10px] uppercase text-white/40 tracking-[0.15em] font-bold">Target Humidity</span>
             <span className="text-sm font-medium tracking-tight">{incubator.targetHumidity}%</span>
            </div>
            <input 
               type="range" min="30" max="80" step="1" 
               value={incubator.targetHumidity}
               disabled={incubator.isLocked}
               onChange={(e) => updateState({ targetHumidity: parseInt(e.target.value) })}
               className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-egg-green disabled:opacity-30 disabled:cursor-not-allowed"
             />

             {incubator.status === 'active' && (
               <div className="mt-8 p-5 bg-egg-yellow border border-egg-black rounded-2xl relative overflow-hidden group shadow-[0_10px_30px_rgba(243,208,59,0.3)]">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform"><Egg size={64} /></div>
                  <div className="relative z-10 space-y-3">
                    <div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-egg-black opacity-60">Record Moved Chicks</h4>
                      <p className="text-[9px] text-egg-black/60 uppercase font-bold leading-tight mt-1">Have you moved hatched chicks to the nursery room? Enter the number here to update your records.</p>
                    </div>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            min="1"
                            max={incubator.eggCount}
                            value={yieldAmount}
                            onChange={(e) => setYieldAmount(parseInt(e.target.value) || 1)}
                            className="w-16 h-10 px-2 rounded-xl text-egg-black font-black text-center focus:outline-none bg-white/90"
                        />
                        <button 
                          onClick={() => handleYieldEgg(yieldAmount)}
                          disabled={incubator.isLocked || incubator.eggCount <= 0 || yieldAmount <= 0 || yieldAmount > incubator.eggCount}
                          className="flex-1 h-10 bg-egg-black text-egg-yellow rounded-xl font-black uppercase text-[10px] tracking-widest hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-30 flex items-center justify-center gap-2"
                        >
                          <Plus size={14} /> Yield
                        </button>
                    </div>
                  </div>
               </div>
             )}
             
             <div className="flex items-center justify-between mt-6">
              <span className="text-[10px] uppercase text-white/40 tracking-[0.15em] font-bold">Egg Type</span>
             </div>
             <div className="relative mt-2">
               <select 
                 value={incubator.eggType || 'chicken'}
                 disabled={incubator.isLocked || incubator.status === 'active'}
                 onChange={(e) => updateState({ eggType: e.target.value })}
                 className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs font-bold text-white uppercase tracking-widest focus:outline-none focus:border-egg-yellow disabled:opacity-30 disabled:cursor-not-allowed appearance-none"
               >
                 <option className="bg-egg-black text-white" value="chicken">Chicken</option>
                 <option className="bg-egg-black text-white" value="duck">Duck</option>
                 <option className="bg-egg-black text-white" value="quail">Quail</option>
                 <option className="bg-egg-black text-white" value="goose">Goose</option>
                 <option className="bg-egg-black text-white" value="turkey">Turkey</option>
                 <option className="bg-egg-black text-white" value="other">Other</option>
               </select>
               <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                 <ChevronDown size={14} />
               </div>
             </div>

             <div className="flex items-center justify-between mt-6">
              <span className="text-[10px] uppercase text-white/40 tracking-[0.15em] font-bold">Egg Batch Size</span>
              <span className="text-sm font-medium tracking-tight">{incubator.eggCount} / 112</span>
            </div>
            <input 
               type="range" min="0" max="112" step="1" 
               value={incubator.eggCount}
               disabled={incubator.isLocked || incubator.status === 'active'}
               onChange={(e) => updateState({ eggCount: parseInt(e.target.value) })}
               className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-egg-yellow disabled:opacity-30 disabled:cursor-not-allowed"
             />
             <p className="text-[9px] text-white/20 uppercase mt-1 tracking-tighter">* Stop cycle to adjust size or type</p>
        </LockZone>
      </div>

      <div className="p-5 glass-panel mt-auto">
        <div className="flex items-center justify-between mb-6">
           <span className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-bold">Hardware Logic</span>
           <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-tighter", incubator.mode === 'auto' ? "bg-egg-yellow/10 text-egg-yellow" : "bg-white/10 text-white")}>
             {incubator.mode}
           </span>
        </div>
        <LockZone isLocked={incubator.isLocked} className="space-y-4">
           {[
             { key: 'heatLamp' as const, label: 'Heat Lamp', icon: <Lightbulb className="w-4 h-4" /> },
             { key: 'ventilation' as const, label: 'Ventilation', icon: <Wind className="w-4 h-4" /> },
             { key: 'mist' as const, label: 'Mist Generator', icon: <Droplets className="w-4 h-4" /> },
           ].map(item => (
             <div key={item.key} className="flex items-center justify-between group">
               <div className="flex items-center gap-3">
                 <div className={cn("p-2 rounded-lg transition-colors", incubator[item.key] ? "bg-egg-yellow/10 text-egg-yellow" : "bg-white/5 text-white/20")}>
                    {item.icon}
                 </div>
                 <span className={cn("text-[10px] font-bold uppercase tracking-widest transition-colors", incubator[item.key] ? "text-white" : "text-white/40")}>
                   {item.label}
                 </span>
               </div>
               <Switch 
                 checked={incubator[item.key] as boolean}
                 disabled={incubator.isLocked || incubator.mode === 'auto'}
                 onChange={() => toggleComponent(item.key)}
               />
             </div>
           ))}
        </LockZone>
        
        <LockZone isLocked={incubator.isLocked}>
          <button 
            disabled={incubator.isLocked}
            onClick={() => updateState({ mode: incubator.mode === 'auto' ? 'manual' : 'auto' })}
            className="w-full mt-6 p-3 rounded-xl border border-white/5 bg-white/2 hover:bg-white/5 text-[10px] uppercase font-bold tracking-widest text-white/40 hover:text-white transition-all"
          >
            {incubator.mode === 'auto' ? 'Enter Manual Override' : 'Revert to Autonomous'}
          </button>
        </LockZone>
      </div>
  </div>
);
};

const SettingsPanel = ({ incubator, updateState, pinMessage, setPinMessage }: any) => {
  const [newPin, setNewPin] = useState('');
  const handleChangePin = () => {};
  const { isInstallable, install } = usePWAInstall();

  return (
    <div className="flex flex-col gap-8 max-w-2xl mx-auto py-4">
      <div className="glass-panel p-8 space-y-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-egg-yellow/10 rounded-2xl text-egg-yellow">
              <Settings size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black italic uppercase tracking-tighter">System Settings</h2>
              <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1">Manage physical hardware access & interface</p>
            </div>
          </div>
          {isInstallable && (
            <Button onClick={install} variant="primary" size="sm" className="gap-2 shrink-0">
              <Download size={14} />
              Install App
            </Button>
          )}
        </div>

        <div className="space-y-4">
          <div className="p-5 bg-white/2 rounded-2xl border border-white/5 space-y-4">
             <div className="flex items-center justify-between pointer-events-none mb-2">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest mb-1">App Installation</h4>
                  <p className="text-[10px] text-white/40 leading-relaxed uppercase">Install Eggcelent as a desktop or mobile application (PWA).</p>
                </div>
             </div>
             
             {isInstallable ? (
                <Button onClick={install} variant="primary" size="md" className="gap-2 font-bold uppercase tracking-widest w-full justify-center">
                  <Download size={16} />
                  Install App
                </Button>
             ) : (
                <div className="text-xs text-white/40 uppercase tracking-widest p-4 bg-black/20 rounded-lg text-center border border-white/5">
                  <p>App is already installed or your browser doesn't support automatic installation.</p>
                  <p className="mt-2 text-[10px] opacity-70">Tip: Check your browser's menu for "Install App" or "Add to Home Screen".</p>
                </div>
             )}
          </div>

          <div className="p-5 bg-white/2 rounded-2xl border border-white/5 space-y-4">
             <div className="flex items-center justify-between pointer-events-none mb-2">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest mb-1">Interface Theme</h4>
                  <p className="text-[10px] text-white/40 leading-relaxed uppercase">Adjust the overall color scheme of the dashboard.</p>
                </div>
             </div>
             
             <div className="grid grid-cols-3 gap-2">
                <button 
                  onClick={() => { document.documentElement.setAttribute('data-theme', 'dark'); localStorage.setItem('theme', 'dark'); }} 
                  className="h-10 rounded-lg bg-[#0F1407] text-[#e5e7eb] text-[10px] uppercase font-bold tracking-widest border border-white/10 hover:border-egg-yellow hover:text-egg-yellow transition-all"
                >Night</button>
                <button 
                  onClick={() => { document.documentElement.setAttribute('data-theme', 'light'); localStorage.setItem('theme', 'light'); }} 
                  className="h-10 rounded-lg bg-[#f0f0f0] text-[#1a1a1a] text-[10px] uppercase font-bold tracking-widest border border-black/10 hover:border-black transition-all"
                >Day</button>
                <button 
                  onClick={() => { document.documentElement.setAttribute('data-theme', 'warm'); localStorage.setItem('theme', 'warm'); }} 
                  className="h-10 rounded-lg bg-[#EAE6DB] text-[#453b32] text-[10px] uppercase font-bold tracking-widest border border-black/10 hover:border-[#453b32] transition-all"
                >Warm</button>
             </div>
          </div>

          <div className="p-5 bg-white/2 rounded-2xl border border-white/5 space-y-6 hidden">
             <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest mb-1">System Master PIN</h4>
                  <p className="text-[10px] text-white/40 leading-relaxed uppercase">Update the physical key required for manual hardware control and cycle management.</p>
                </div>
             </div>
             
             <LockZone isLocked={incubator.isLocked} className="flex items-end gap-4 max-w-sm">
                <div className="flex-1 space-y-2">
                   <span className="text-[9px] uppercase font-bold text-white/20 tracking-widest">New 4-Digit PIN</span>
                   <input 
                     type="text" 
                     maxLength={4}
                     placeholder="****"
                     value={newPin}
                     disabled={incubator.isLocked}
                     onChange={(e) => setNewPin(e.target.value.replace(/[^0-9]/g, ''))}
                     className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-2xl font-black tracking-[0.5em] text-center focus:outline-none focus:border-egg-yellow disabled:opacity-30"
                   />
                </div>
                <Button 
                  onClick={handleChangePin} 
                  disabled={incubator.isLocked || newPin.length !== 4}
                  className="h-14 px-8"
                >
                   Update
                </Button>
             </LockZone>
             {incubator.isLocked && (
               <div className="flex items-center gap-2 text-red-500/60 p-3 bg-red-500/5 rounded-lg border border-red-500/10">
                  <Lock size={12} />
                  <span className="text-[9px] font-bold uppercase tracking-widest">Unlock system in Sidebar to change PIN</span>
               </div>
             )}
             {pinMessage && <p className="text-[10px] text-egg-yellow font-bold uppercase tracking-tighter">{pinMessage}</p>}
          </div>
        </div>
      </div>
    </div>
  );
};


export default function Dashboard({ deviceId }: { deviceId: string }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [incubator, setIncubator] = useState<IncubatorState | null>(null);
  const activePanel = searchParams.get('tab') || 'control';
  
  const setActivePanel = (panel: string) => {
    setSearchParams(prev => {
      prev.set('tab', panel);
      return prev;
    });
  };

  const [pinInput, setPinInput] = useState('');
  const [history, setHistory] = useState<IncubationCycle[]>([]);
  const [cameraLogs, setCameraLogs] = useState<CameraLog[]>([]);
  
  const showFullCamera = searchParams.get('modal') === 'camera';
  const setShowFullCamera = (show: boolean) => {
    setSearchParams(prev => {
      if (show) prev.set('modal', 'camera');
      else prev.delete('modal');
      return prev;
    });
  };

  const isAbortModalOpen = searchParams.get('modal') === 'abort';
  const setIsAbortModalOpen = (show: boolean) => {
    setSearchParams(prev => {
      if (show) prev.set('modal', 'abort');
      else prev.delete('modal');
      return prev;
    });
  };

  const isResetDayModalOpen = searchParams.get('modal') === 'resetDay';
  const setIsResetDayModalOpen = (show: boolean) => {
    setSearchParams(prev => {
      if (show) prev.set('modal', 'resetDay');
      else prev.delete('modal');
      return prev;
    });
  };
  const [pinError, setPinError] = useState(false);
  const [pinResetSent, setPinResetSent] = useState(false);
  const [pinMessage, setPinMessage] = useState('');
  
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [showLockedTooltip, setShowLockedTooltip] = useState(false);
  const [myDevices, setMyDevices] = useState<{id: string, name: string}[]>([]);
  const [isDeviceMenuOpen, setIsDeviceMenuOpen] = useState(false);
  const [logDateFilter, setLogDateFilter] = useState('');

  const [verifyingLink, setVerifyingLink] = useState(false);

  useEffect(() => {
    document.title = "Dashboard | Eggcelent";
    
    if (!auth.currentUser || !deviceId) return;

    const searchParams = new URLSearchParams(window.location.search);
    if (isSignInWithEmailLink(auth, window.location.href) && searchParams.get('action') === 'reset-pin') {
      setVerifyingLink(true);
      console.log("PIN Reset link detected...");
      let email = window.localStorage.getItem('emailForSignIn');
      if (!email && auth.currentUser?.email) email = auth.currentUser.email;
      
      if (email) {
        signInWithEmailLink(auth, email, window.location.href)
          .then(() => {
            console.log("Successfully re-authenticated with link.");
            updateState({ isLocked: false }).then(() => {
              setActivePanel('settings');
              setPinMessage('Identity Verified. You can now set a new PIN below.');
              setVerifyingLink(false);
              window.history.replaceState({}, '', '/dashboard');
            });
          })
          .catch((error) => {
            console.error("Link verification failed:", error);
            setPinMessage('Verification link expired or invalid.');
            setVerifyingLink(false);
          });
      } else {
        setVerifyingLink(false);
      }
    }

    const unsubDevices = onValue(ref(rtdb, `users/${auth.currentUser.uid}/devices`), (snapshot) => {
      if (snapshot.exists()) {
        const devs: {id: string, name: string}[] = [];
        snapshot.forEach(child => {
          devs.push({ id: child.key, name: child.val() });
        });
        setMyDevices(devs);
      }
    });

    const unsubIncubator = onValue(ref(rtdb, `incubators/${deviceId}`), (snapshot) => {
      if (snapshot.exists()) setIncubator(snapshot.val() as IncubatorState);
    });

    const qHistory = query(ref(rtdb, `incubators/${deviceId}/cycles`), orderByChild('startDate'));
    const unsubHistory = onValue(qHistory, (snapshot) => {
      const records: IncubationCycle[] = [];
      snapshot.forEach(child => {
        records.push({ id: child.key, ...child.val() } as IncubationCycle);
      });
      setHistory(records.reverse());
    });

    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement;
      if (target.closest('[data-locked-zone="true"]')) {
        setShowLockedTooltip(true);
      } else {
        setShowLockedTooltip(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      unsubDevices();
      unsubIncubator();
      unsubHistory();
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [deviceId, auth.currentUser]);

  useEffect(() => {
    if (!auth.currentUser || !deviceId) return;
    
    let qLogs;
    if (logDateFilter) {
      const startOfDay = new Date(logDateFilter + 'T00:00:00').getTime();
      const endOfDay = new Date(logDateFilter + 'T23:59:59.999').getTime();
      qLogs = query(ref(rtdb, `cameraLogs/${deviceId}`), orderByChild('timestamp'), startAt(startOfDay), endAt(endOfDay));
    } else {
      qLogs = query(ref(rtdb, `cameraLogs/${deviceId}`), orderByChild('timestamp'), limitToLast(30)); 
    }

    const unsubLogs = onValue(qLogs, (snapshot) => {
      const records: CameraLog[] = [];
      snapshot.forEach(child => {
        records.push({ id: child.key, ...child.val() });
      });
      setCameraLogs(records.reverse());
    });

    return () => unsubLogs();
  }, [deviceId, logDateFilter]);

  if (verifyingLink) return (
    <div className="h-screen bg-egg-black flex flex-col items-center justify-center gap-6">
      <div className="relative">
        <div className="absolute inset-0 bg-egg-yellow/20 rounded-full blur-3xl animate-pulse" />
        <EggLoader />
      </div>
      <div className="flex flex-col items-center gap-2">
        <h2 className="text-egg-yellow font-black uppercase text-xl tracking-[0.2em] animate-bounce">Verifying Identity</h2>
        <p className="text-white/40 font-mono text-[10px] tracking-widest uppercase">Authorizing System Access...</p>
      </div>
    </div>
  );

  if (!incubator) return (
    <div className="h-screen bg-egg-black flex items-center justify-center">
      <EggLoader />
    </div>
  );

  const updateState = async (updates: Partial<IncubatorState>) => {
    if (!auth.currentUser || !deviceId) return;
    try {
      await update(ref(rtdb, `incubators/${deviceId}`), updates);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleComponent = (key: 'heatLamp' | 'ventilation' | 'mist' | 'water' | 'camera') => {
    if (incubator.isLocked) return;
    updateState({ [key]: !incubator[key] });
  };

  const handleUnlock = () => {
    if (pinInput === (incubator?.pin || '1234')) {
      updateState({ isLocked: false });
      setPinInput('');
      setPinError(false);
    } else {
      setPinError(true);
      setTimeout(() => {
        setPinInput('');
        setPinError(false);
      }, 500);
    }
  };

  const handleForgotPin = async () => {
    if (!auth.currentUser?.email) return;
    try {
      const actionCodeSettings = {
        url: window.location.origin + '/dashboard?action=reset-pin',
        handleCodeInApp: true,
      };
      
      await sendSignInLinkToEmail(auth, auth.currentUser.email, actionCodeSettings);
      window.localStorage.setItem('emailForSignIn', auth.currentUser.email);
      
      setPinResetSent(true);
      setTimeout(() => setPinResetSent(false), 5000);
    } catch (err) {
      console.error("Failed to send reset link:", err);
    }
  };

  const handleStartCycle = async () => {
    if (incubator.isLocked) return;
    const startedAt = new Date().toISOString();
    await updateState({ 
      status: 'active', 
      incubationStartedAt: startedAt,
      currentDay: 1,
      hatchedCount: 0,
      yieldedCount: 0,
      initialEggCount: incubator.eggCount
    });
  };

  const handleYieldEgg = async (amount: number) => {
    if (!incubator || incubator.isLocked || incubator.eggCount < amount || incubator.status !== 'active') return;
    
    await push(ref(rtdb, `incubators/${deviceId}/yieldLogs`), {
        timestamp: new Date().toISOString(),
        count: amount
    });

    await updateState({
      eggCount: increment(-amount) as any,
      yieldedCount: increment(amount) as any
    });
  };

  const handleStopCycle = async () => {
    if (!incubator || incubator.isLocked || !auth.currentUser || !deviceId) return;
    
    try {
      await push(ref(rtdb, `incubators/${deviceId}/cycles`), {
        startDate: incubator.incubationStartedAt || new Date().toISOString(),
        endDate: new Date().toISOString(),
        eggType: incubator.eggType || 'chicken',
        totalEggs: incubator.initialEggCount || incubator.eggCount,
        hatchedCount: incubator.hatchedCount,
        totalYieldedCount: incubator.yieldedCount || 0,
        outcome: incubator.hatchedCount > 0 ? 'Success' : 'Incomplete'
      });

      await updateState({ 
        status: 'idle', 
        incubationStartedAt: null, 
        currentDay: 0,
        hatchedCount: 0
      });
      setIsAbortModalOpen(false);
    } catch (err) {
      console.error("Failed to stop cycle:", err);
    }
  };

  const switchDevice = async (newDeviceId: string) => {
    if (!auth.currentUser) return;
    try {
      await set(ref(rtdb, `users/${auth.currentUser.uid}/deviceId`), newDeviceId);
      setIsDeviceMenuOpen(false);
    } catch(e) {
      console.error(e);
    }
  };

  const panels = [
    { id: 'control', label: 'Overview', icon: <Activity className="w-6 h-6" /> },
    { id: 'hatching', label: 'Surveillance', icon: <Camera className="w-6 h-6" /> },
    { id: 'water', label: 'Hydration', icon: <Droplets className="w-6 h-6" /> },
    { id: 'history', label: 'Archive', icon: <History className="w-6 h-6" /> },
    { id: 'guide', label: 'Help Guide', icon: <FileText className="w-6 h-6" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-6 h-6" /> },
    { id: 'mobile_controls', label: 'Controls', icon: <SlidersHorizontal className="w-6 h-6" />, mobileOnly: true },
  ];

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-egg-black">
      <AnimatePresence>
        {showLockedTooltip && incubator.isLocked && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.15 }}
            className="fixed pointer-events-none z-[9999] px-3 py-2 bg-red-500 text-white text-[10px] font-bold uppercase tracking-widest rounded-lg shadow-2xl flex items-center gap-2 border border-red-400"
            style={{ 
              left: mousePos.x + 15, 
              top: mousePos.y + 15 
            }}
          >
            <Lock size={12} /> Unlock the system first
          </motion.div>
        )}
      </AnimatePresence>
      <header className="h-20 border-b border-white/10 flex items-center justify-between px-4 md:px-8 bg-egg-black shrink-0 relative z-50">
        <BrandLogo />
        <div className="flex items-center gap-4 md:gap-6">
          <div className="relative text-right">
            <button 
              onClick={() => setIsDeviceMenuOpen(!isDeviceMenuOpen)}
              className="flex flex-col items-end group"
            >
              <div className="text-[10px] text-white/40 uppercase tracking-widest font-bold flex items-center gap-1 group-hover:text-egg-yellow transition-colors">
                <span className="hidden sm:inline">Incubator Unit</span>
                <span className="sm:hidden">Unit</span>
                <ChevronDown size={12} />
              </div>
              <div className="text-xs sm:text-sm font-medium flex items-center gap-2">
                <span className="max-w-[90px] sm:max-w-none truncate">{incubator.name}</span>
                <span className="hidden sm:inline-block text-white/40 text-[10px] font-mono tracking-tighter bg-white/5 py-0.5 px-2 rounded-full border border-white/10">
                  ID: {deviceId}
                </span>
              </div>
            </button>
            
            <AnimatePresence>
              {isDeviceMenuOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full right-0 mt-4 w-64 glass-panel border border-white/10 shadow-2xl py-2 overflow-hidden flex flex-col z-[100]"
                >
                  <div className="px-4 py-2 border-b border-white/10 text-[10px] text-white/40 font-bold uppercase tracking-widest text-left">
                    Your Registered Devices
                  </div>
                  {myDevices.map(device => (
                    <button 
                      key={device.id}
                      onClick={() => switchDevice(device.id)}
                      className={cn(
                        "text-left px-4 py-3 flex flex-col hover:bg-white/5 transition-colors",
                        device.id === deviceId ? "bg-egg-yellow/5 border-l-2 border-egg-yellow" : "border-l-2 border-transparent"
                      )}
                    >
                      <span className={cn("text-sm font-bold truncate w-full", device.id === deviceId ? 'text-egg-yellow' : 'text-white')}>{device.name}</span>
                      <span className="text-[10px] text-white/40 font-mono">{device.id}</span>
                    </button>
                  ))}
                  <div className="p-2 border-t border-white/10 mt-2">
                    <button 
                      onClick={() => navigate('/onboarding')}
                      className="w-full text-left px-3 py-2 text-xs flex items-center gap-2 text-white/60 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                    >
                      <div className="p-1 bg-white/10 rounded border border-white/10"><Plus size={10} /></div>
                      Register New Device
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="w-px h-8 bg-white/10 mx-2 hidden sm:block"></div>
          <IconButton 
            onClick={async () => {
              await signOut(auth);
              navigate('/login');
            }}
            className="w-10 h-10 bg-red-500/10 text-red-500 hover:bg-red-500/20"
          >
            <LogOut size={18} />
          </IconButton>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden relative">
        <nav className="hidden md:flex w-16 border-r border-white/10 flex-col items-center py-8 gap-6 bg-egg-black shrink-0">
          {panels.filter(p => !p.mobileOnly).map(p => (
            <IconButton 
              key={p.id} 
              active={activePanel === p.id} 
              onClick={() => setActivePanel(p.id)}
            >
              {p.icon}
            </IconButton>
          ))}
          <div className="w-8 h-px bg-white/10 my-2" />
          <IconButton onClick={() => navigate('/reports')}>
            <FileText className="w-6 h-6" />
          </IconButton>
        </nav>

        <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-egg-black/95 backdrop-blur-lg border-t border-white/10 flex items-center justify-around px-2 z-50">
          {panels.map(p => (
            <IconButton 
              key={p.id} 
              active={activePanel === p.id} 
              onClick={() => setActivePanel(p.id)}
              className="w-10 h-10"
            >
              <div className="scale-75">{p.icon}</div>
            </IconButton>
          ))}
          <IconButton 
            onClick={() => navigate('/reports')}
            className="w-10 h-10"
          >
            <div className="scale-75"><FileText /></div>
          </IconButton>
        </nav>

        <section className="flex-1 p-4 md:p-8 flex flex-col gap-6 overflow-y-auto pb-24 md:pb-8">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 shrink-0">
            <StatCard 
              label="Temperature" 
              value={incubator.currentTemp.toFixed(1)} 
              unit="°C" 
              colorClass="text-egg-yellow" 
              statusLabel={Math.abs(incubator.currentTemp - incubator.targetTemp) < 0.5 ? "Stable" : "Drifting"}
            />
            <StatCard 
              label="Humidity" 
              value={incubator.currentHumidity} 
              unit="%" 
              colorClass="text-egg-green" 
              statusLabel={Math.abs(incubator.currentHumidity - incubator.targetHumidity) < 5 ? "Optimal" : "Attention"}
            />
            <div className="col-span-2 md:col-span-1 glass-panel p-4 md:p-6 flex flex-col items-center justify-center gap-2 text-center">
              <span className="text-[10px] font-semibold text-white/40 uppercase tracking-widest">System Status</span>
              <div className="text-base font-bold tracking-wide uppercase italic">
                {incubator.status === 'active' ? 'Operational' : 'Standby'}
              </div>
              <div className="flex gap-3 mt-2">
                <div className={cn("w-2 h-2 rounded-full pulse", incubator.heatLamp ? "bg-egg-yellow" : "bg-white/10")} />
                <div className={cn("w-2 h-2 rounded-full pulse delay-75", incubator.ventilation ? "bg-egg-green" : "bg-white/10")} />
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activePanel}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="flex-1 min-h-[400px]"
            >
              {activePanel === 'control' && (
                <div className="flex flex-col gap-6 h-full">
                  <div className="md:hidden glass-panel p-4 bg-egg-yellow/5 border-egg-yellow/10 flex justify-between items-center">
                    <div>
                      <div className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Unit ID</div>
                      <div className="text-sm font-black italic">{incubator.name}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Mode</div>
                      <div className="text-sm font-black italic uppercase">{incubator.eggType}</div>
                    </div>
                  </div>

                  <div className="glass-panel p-4 md:p-8 relative overflow-hidden bg-egg-green/40 flex-1 flex flex-col min-h-[500px]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                       <h2 className="text-lg md:text-2xl font-black italic uppercase tracking-tighter">Incubation Chamber A-1</h2>
                        <Button 
                          variant={incubator.status === 'active' ? 'secondary' : 'primary'}
                          size="sm"
                          disabled={incubator.isLocked}
                          className={cn("h-12 text-[10px] px-8 shadow-2xl", incubator.status === 'active' ? "border-red-500/20 text-red-500" : "bg-egg-yellow text-egg-black")}
                          onClick={incubator.status === 'active' ? () => setIsAbortModalOpen(true) : handleStartCycle}
                        >
                          {incubator.status === 'active' ? <Square size={14} className="mr-2" /> : <Play size={14} className="mr-2 fill-current" />}
                          {incubator.status === 'active' ? 'STOP BATCH' : 'START HATCHING NOW'}
                        </Button>
                    </div>

                    <div className="flex-1 flex flex-col gap-10 overflow-y-auto custom-scrollbar pr-2">
                       {[
                         { id: 'top', label: 'Top Tray Segments', startIdx: 0 },
                         { id: 'bottom', label: 'Bottom Tray Segments', startIdx: 56 }
                       ].map((tray) => (
                         <div key={tray.id} className="space-y-4">
                           <div className="flex items-center justify-between border-b border-white/5 pb-2">
                             <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">{tray.label}</h3>
                             <div className="text-[10px] text-white/20 font-bold uppercase tracking-widest">
                               Active: {Math.min(56, Math.max(0, incubator.eggCount - tray.startIdx))} / 56 Slots
                             </div>
                           </div>
                           <LockZone isLocked={incubator.isLocked} className="grid grid-cols-7 sm:grid-cols-8 md:grid-cols-8 lg:grid-cols-14 gap-1.5 md:gap-2">
                             {Array.from({ length: 56 }).map((_, i) => {
                               const eggIdx = tray.startIdx + i;
                               const isOccupied = eggIdx < incubator.eggCount;
                               return (
                                 <motion.button 
                                   key={eggIdx}
                                   type="button"
                                   disabled={incubator.isLocked || incubator.status === 'active'}
                                   onClick={() => {
                                     if (eggIdx === incubator.eggCount - 1) {
                                       updateState({ eggCount: eggIdx });
                                     } else {
                                       updateState({ eggCount: eggIdx + 1 });
                                     }
                                   }}
                                   whileHover={{ scale: (incubator.isLocked || incubator.status === 'active') ? 1 : 1.1 }}
                                   whileTap={{ scale: (incubator.isLocked || incubator.status === 'active') ? 1 : 0.9 }}
                                   className={cn(
                                     "aspect-[3/4] egg-shape transition-all duration-300 relative overflow-hidden",
                                     isOccupied 
                                       ? "bg-gradient-to-t from-egg-shell/40 to-white shadow-xl border border-white/30" 
                                       : "bg-white/5 border border-dashed border-white/10 hover:border-white/30 hover:bg-white/10",
                                     (incubator.isLocked || incubator.status === 'active') ? "cursor-not-allowed opacity-80" : "cursor-pointer"
                                   )}
                                 >
                                   {isOccupied && (
                                     <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                        <motion.div 
                                          animate={{ scale: [1, 1.05, 1], opacity: [0.1, 0.3, 0.1] }}
                                          transition={{ repeat: Infinity, duration: 3 + Math.random() * 2, delay: i * 0.02 }}
                                          className="w-full h-full bg-egg-yellow/40 rounded-[inherit] blur-sm"
                                        />
                                     </div>
                                   )}
                                 </motion.button>
                               );
                             })}
                           </LockZone>
                         </div>
                       ))}
                    </div>
                  </div>
                </div>
              )}

              {activePanel === 'mobile_controls' && (
                <div className="glass-panel p-6 h-full overflow-y-auto">
                   <div className="mb-6 pb-4 border-b border-white/5">
                      <h2 className="text-xl font-black italic uppercase tracking-tighter text-egg-yellow">System Controller</h2>
                      <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1">Direct IO & Environmental Tuning</p>
                   </div>
                   <ControlsPanel 
                     incubator={incubator}
                     pinInput={pinInput}
                     setPinInput={setPinInput}
                     handleUnlock={handleUnlock}
                     pinError={pinError}
                     updateState={updateState}
                     toggleComponent={toggleComponent}
                     onResetDay={() => setIsResetDayModalOpen(true)}
                     handleYieldEgg={handleYieldEgg}
                     onForgotPin={handleForgotPin}
                     pinResetSent={pinResetSent}
                   />
                </div>
              )}

              {activePanel === 'hatching' && (
                <div className="grid lg:grid-cols-3 gap-6 h-full">
                  <div className="lg:col-span-2 flex flex-col gap-6">
                     <div className="glass-panel p-4 flex justify-between items-center bg-black/40">
                        <h3 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                           <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                           Surveillance Feed
                        </h3>
                        <div className="flex items-center gap-2">
                           <Button 
                             variant="ghost"
                             size="sm"
                             disabled={incubator.cameraRequest}
                             onClick={() => updateState({ cameraRequest: true })}
                             className="h-8 text-[10px] uppercase font-black text-egg-yellow border border-egg-yellow/20 md:hidden"
                           >
                             <Camera size={14} className="mr-2" />
                             {incubator.cameraRequest ? 'SENT' : 'SNAP'}
                           </Button>
                           <button onClick={() => setShowFullCamera(true)} className="text-white/40 hover:text-white p-2"><Maximize2 size={16} /></button>
                        </div>
                     </div>
                     <div className="relative aspect-video bg-black rounded-[2rem] overflow-hidden border border-white/10">
                        <img 
                          src={`https://gjfwrphhhgodjhtgwmum.supabase.co/storage/v1/object/public/photos/${deviceId}.jpg?t=${Date.now()}`}
                          alt="Feed" 
                          className="w-full h-full object-cover opacity-60"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80" />
                        <div className="absolute bottom-6 left-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                           <div className="p-3 bg-egg-yellow/10 rounded-2xl border border-egg-yellow/20 backdrop-blur-md hidden sm:block">
                             <RotateCw size={24} className={cn("text-egg-yellow", incubator.cameraRequest ? "animate-spin" : "")} />
                           </div>
                           <div>
                              <div className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Logic Engine</div>
                              <div className="text-sm font-bold uppercase italic">{incubator.cameraRequest ? "Triggering Capture..." : "Vitals Locked"}</div>
                           </div>
                        </div>
                        <div className="absolute bottom-6 right-6 flex items-center gap-2">
                           <Button 
                             variant="outline" 
                             size="sm" 
                             disabled={incubator.cameraRequest}
                             onClick={() => updateState({ cameraRequest: true })}
                             className="border-white/20 hover:border-egg-yellow text-[10px] uppercase font-bold tracking-widest"
                           >
                             <Camera size={14} className="mr-2" /> 
                             {incubator.cameraRequest ? 'Sending...' : 'Capture Photo'}
                           </Button>
                        </div>
                     </div>
                  </div>
                  <div className="glass-panel p-6 flex flex-col gap-4 overflow-hidden min-h-[300px]">
                     <div className="flex items-center justify-between border-b border-white/5 pb-3">
                       <h3 className="text-xs font-black uppercase tracking-widest opacity-40">Event Journal</h3>
                       <input 
                         type="date" 
                         value={logDateFilter}
                         onChange={(e) => setLogDateFilter(e.target.value)}
                         className="bg-transparent border border-white/10 rounded px-2 py-1 text-[10px] text-white/60 uppercase focus:outline-none focus:border-egg-yellow cursor-pointer date-picker-input-dark font-mono"
                       />
                     </div>
                     <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                        {cameraLogs.length === 0 ? (
                          <div className="text-xs text-white/30 italic text-center py-8">No logs found.</div>
                        ) : (
                          cameraLogs.map(log => {
                            const jsDate = (log.timestamp as any)?.toDate?.() || (typeof log.timestamp === 'string' || typeof log.timestamp === 'number' ? new Date(log.timestamp) : null);
                            return (
                              <div key={log.id} className="flex justify-between items-center group cursor-pointer p-3 hover:bg-white/5 rounded-xl transition-colors shrink-0 border border-transparent hover:border-white/5">
                                <div className="flex flex-col">
                                  <div className="text-xs font-bold text-egg-yellow uppercase truncate group-hover:text-white transition-colors">
                                    {log.eventType || (log.chickDetected ? 'AI: Chick Detected' : 'Capture Log')}
                                  </div>
                                  <div className="text-[10px] text-white/40 tracking-widest font-mono mt-1">
                                    {jsDate ? `${jsDate.toLocaleDateString()} ${jsDate.toLocaleTimeString()}` : "..."}
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 tabular-nums">
                                   <span className={cn("text-2xl font-black transition-colors duration-500", log.chickCount && log.chickCount > 0 ? "text-egg-yellow drop-shadow-[0_0_15px_rgba(255,200,87,0.4)]" : "text-white/20")}>
                                     {log.chickCount || 0}
                                   </span>
                                   <span className="text-[9px] text-white/40 uppercase font-black tracking-widest rotate-180" style={{ writingMode: 'vertical-rl' }}>
                                     Chicks
                                   </span>
                                </div>
                              </div>
                            );
                          })
                        )}
                     </div>
                  </div>
                </div>
              )}

              {activePanel === 'water' && (
                <div className="glass-panel p-8 h-full flex flex-col items-center justify-center min-h-[400px]">
                   <div className="relative w-40 h-64 bg-blue-500/5 border-2 border-white/5 rounded-2xl overflow-hidden mb-10 group cursor-pointer shadow-[inset_0_0_20px_rgba(59,130,246,0.1)]">
                      <motion.div 
                        initial={false}
                        animate={{ height: `${incubator.waterLevel}%` }}
                        className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-blue-600/30 to-blue-400/20 backdrop-blur-md border-t border-blue-400/50"
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                        <Droplets className="text-blue-400 opacity-60 mb-2 group-hover:scale-110 transition-transform" size={48} />
                        <div className="text-5xl font-black italic text-blue-400">{incubator.waterLevel}%</div>
                        <div className="text-[10px] uppercase font-bold text-blue-400/40 tracking-widest mt-1">Reservoir</div>
                      </div>
                   </div>
                   <div className="text-center">
                      <h3 className="text-xl md:text-2xl font-black italic uppercase tracking-tighter">Hydration Matrix</h3>

                   </div>
                </div>
              )}

              {activePanel === 'history' && (
                <div className="glass-panel p-6 h-full flex flex-col overflow-hidden min-h-[400px]">
                   <div className="flex justify-between items-center mb-6 pb-2 border-b border-white/5">
                      <h3 className="text-xs font-black uppercase opacity-40 tracking-widest">Archival Database</h3>
                      <span className="text-[10px] text-white/20 font-bold tracking-tighter">{history.length} RECORDS SECURED</span>
                   </div>
                   <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                     {incubator.status === 'active' && incubator.incubationStartedAt && (
                       <div className="p-4 glass-panel bg-egg-green/10 border-egg-green/20 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center group">
                          <div className="flex items-center gap-4">
                             <div className="p-2.5 bg-egg-green/20 rounded-xl text-egg-green"><RotateCw size={18} className="animate-spin-slow" /></div>
                             <div>
                                <div className="text-sm font-bold tracking-tight uppercase text-egg-green">{incubator.eggType || 'chicken'} Batch Execution</div>
                                <div className="text-[10px] text-egg-green/60 tracking-widest font-mono">STARTED: {new Date(incubator.incubationStartedAt).toLocaleDateString()} — IN PROGRESS</div>
                             </div>
                          </div>
                          <div className="flex items-center gap-6 w-full sm:w-auto justify-between border-t sm:border-t-0 border-egg-green/10 pt-3 sm:pt-0">
                             <div className="text-right">
                                <div className="text-sm font-bold text-egg-green italic tracking-tighter">DAY {incubator.currentDay} OF {incubator.totalDays}</div>
                                <div className="text-[10px] text-egg-green/60 font-mono tracking-tighter lowercase">{incubator.eggCount} in chamber / {incubator.initialEggCount || incubator.eggCount} batch</div>
                             </div>
                          </div>
                       </div>
                     )}
                     {history.map(cycle => (
                       <div key={cycle.id} className="p-4 glass-panel bg-white/2 border-white/5 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center hover:bg-white/5 transition-colors group">
                          <div className="flex items-center gap-4">
                             <div className="p-2.5 bg-egg-yellow/5 rounded-xl text-egg-yellow group-hover:scale-110 transition-transform"><Egg size={18} /></div>
                             <div>
                                <div className="text-sm font-bold tracking-tight uppercase">{cycle.eggType} Batch Execution</div>
                                <div className="text-[10px] text-white/40 tracking-widest font-mono">{new Date(cycle.startDate).toLocaleDateString()} — {new Date(cycle.endDate).toLocaleDateString()}</div>
                             </div>
                          </div>
                          <div className="flex items-center gap-6 w-full sm:w-auto justify-between border-t sm:border-t-0 border-white/5 pt-3 sm:pt-0">
                             <div className="text-right">
                                <div className="text-sm font-bold text-egg-yellow italic tracking-tighter">{Math.round((cycle.hatchedCount / cycle.totalEggs) * 100)}% SUCCESS RATE</div>
                                <div className="text-[10px] text-white/40 font-mono tracking-tighter lowercase">{cycle.hatchedCount} yielded / {cycle.totalEggs} original</div>
                             </div>
                             <button 
                               onClick={() => remove(ref(rtdb, `incubators/${deviceId}/cycles/${cycle.id}`)) } 
                               className="w-10 h-10 rounded-lg flex items-center justify-center text-white/10 hover:text-red-500 hover:bg-red-500/10 transition-all"
                             >
                               <Trash2 size={16} />
                             </button>
                          </div>
                       </div>
                     ))}
                     {history.length === 0 && incubator.status !== 'active' && (
                       <div className="h-full flex flex-col items-center justify-center text-white/10 py-16">
                          <History size={48} className="mb-4" />
                          <div className="text-[10px] uppercase font-bold tracking-[0.2em]">Cold Storage Empty</div>
                       </div>
                     )}
                   </div>
                </div>
              )}

              {activePanel === 'settings' && (
                <SettingsPanel 
                  incubator={incubator} 
                  updateState={updateState} 
                  pinMessage={pinMessage}
                  setPinMessage={setPinMessage}
                />
              )}
              {activePanel === 'guide' && (
                <GuidePanel isCompact={true} className="p-4" />
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        <aside className="hidden lg:flex w-80 border-l border-white/10 bg-egg-black p-6 flex flex-col gap-6 overflow-y-auto h-full shrink-0">
          <ControlsPanel 
            incubator={incubator}
            pinInput={pinInput}
            setPinInput={setPinInput}
            handleUnlock={handleUnlock}
            pinError={pinError}
            updateState={updateState}
            toggleComponent={toggleComponent}
            onResetDay={() => setIsResetDayModalOpen(true)}
            handleYieldEgg={handleYieldEgg}
            onForgotPin={handleForgotPin}
            pinResetSent={pinResetSent}
          />
        </aside>
      </main>

      <footer className="h-20 bg-egg-black border-t border-white/10 px-4 md:px-8 flex items-center gap-4 md:gap-10 shrink-0 relative z-[60] mb-16 md:mb-0">
        <div className="hidden sm:block w-32 md:w-48">
          <div className="text-[10px] uppercase text-white/40 mb-1 tracking-widest font-bold font-mono">Status Line</div>
          <div className="text-xs md:text-sm font-bold tracking-tight">
            {incubator.status === 'active' ? `Day ${incubator.currentDay} / ${incubator.totalDays}` : 'Standby Mode'}
          </div>
        </div>
        
        <div className="flex-1 h-1.5 md:h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5 relative">
          {incubator.status === 'active' && (
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(incubator.currentDay / incubator.totalDays) * 100}%` }}
              className="h-full bg-gradient-to-r from-egg-yellow to-egg-green shadow-[0_0_10px_rgba(243,208,59,0.3)]"
            />
          )}
        </div>

        <div className="flex items-center gap-4 md:gap-8">
          <div className="flex items-center gap-6">
            <div className="text-center font-mono">
              <div className="text-[8px] md:text-[10px] uppercase text-white/40 font-bold tracking-widest">Yield / Batch</div>
              <div className="text-lg md:text-xl font-black italic text-egg-yellow leading-none">
                {String(incubator.yieldedCount || 0)} / {String(incubator.initialEggCount || 0)}
              </div>
            </div>
            <button 
              onClick={handleYieldEgg}
              disabled={incubator.isLocked || incubator.eggCount <= 0 || incubator.status !== 'active'}
              className="text-center font-mono hover:scale-110 transition-transform disabled:opacity-30 disabled:cursor-not-allowed group"
            >
              <div className="text-[8px] md:text-[10px] uppercase text-white/40 font-bold tracking-widest group-hover:text-egg-yellow">AI Scan</div>
              <div className="text-lg md:text-xl font-black italic text-egg-green leading-none">
                {String(incubator.hatchedCount || 0)} / {String(incubator.yieldedCount || 0)}
              </div>
            </button>
          </div>
          <motion.div animate={{ opacity: incubator.status === 'active' ? [0.4, 1, 0.4] : 0.2 }} className="flex items-center gap-2">
             <div className="w-2.5 h-2.5 rounded-full bg-egg-yellow shadow-[0_0_10px_#f3d03b]" />
             <span className="hidden xl:inline text-[10px] font-black uppercase tracking-widest italic">Core Connected</span>
          </motion.div>
        </div>
      </footer>

      <AnimatePresence>
        {showFullCamera && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 md:p-10"
            onClick={() => setShowFullCamera(false)}
          >
            <div className="max-w-7xl w-full" onClick={e => e.stopPropagation()}>
               <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-4">
                     <Camera className="text-egg-yellow" />
                     <h2 className="text-xl md:text-2xl font-black italic uppercase tracking-tighter leading-none">Chamber Surveillance Feed</h2>
                  </div>
                  <button onClick={() => setShowFullCamera(false)} className="w-12 h-12 flex items-center justify-center bg-white/5 rounded-full border border-white/10 text-white hover:bg-white/10 transition-all">
                    <X size={20} />
                  </button>
               </div>
               <div className="relative aspect-video rounded-3xl overflow-hidden border-2 border-egg-yellow/30 shadow-2xl shadow-egg-yellow/10">
                 <img 
                   src={`https://gjfwrphhhgodjhtgwmum.supabase.co/storage/v1/object/public/photos/${deviceId}.jpg`}
                   alt="Full Feed" 
                   className="w-full h-full object-cover grayscale-[0.2]"
                   referrerPolicy="no-referrer"
                 />
                 <div className="absolute top-6 left-6 flex items-center gap-2 bg-red-500 px-3 py-1 rounded font-black text-[10px] uppercase tracking-widest text-white shadow-lg">
                   <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                   Record Active
                 </div>
               </div>
               <div className="mt-6 flex flex-col md:flex-row justify-between items-center gap-4 bg-egg-black p-6 rounded-3xl border border-white/5">
                  <div className="flex flex-col gap-1 text-center md:text-left">
                    <h3 className="text-xl font-bold tracking-tight text-egg-yellow italic">Secure Viewing Environment</h3>
                    <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Locked Feed • Night Vision Optimized • High Bitrate</p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    disabled={incubator.cameraRequest}
                    className={cn("w-full md:w-auto h-12 uppercase tracking-widest font-black transition-all", incubator.cameraRequest ? "bg-egg-yellow border-egg-yellow text-egg-black" : "")} 
                    onClick={() => updateState({ cameraRequest: true })}
                  >
                    {incubator.cameraRequest ? 'Request Sent' : 'Capture Photo'}
                  </Button>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isAbortModalOpen && (
          <ConfirmationModal 
            isOpen={isAbortModalOpen}
            onClose={() => setIsAbortModalOpen(false)}
            onConfirm={handleStopCycle}
            title="Abort Execution?"
            message="This will terminate the current incubation cycle and move all telemetry data to the archives. This action is irreversible."
            confirmText="Abort Cycle"
            cancelText="Resume Batch"
          />
        )}
        {isResetDayModalOpen && (
          <ConfirmationModal 
            isOpen={isResetDayModalOpen}
            onClose={() => setIsResetDayModalOpen(false)}
            onConfirm={() => { updateState({ currentDay: 1 }); setIsResetDayModalOpen(false); }}
            title="Reset to Day 1?"
            message="This will set the current progression back to the first day of incubation. No archival data will be created yet."
            confirmText="Restart Day"
            cancelText="Keep Progress"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
