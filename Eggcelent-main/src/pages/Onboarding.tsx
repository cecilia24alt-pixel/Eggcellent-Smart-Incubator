import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { rtdb, auth } from '../lib/firebase';
import { ref, set, get, child } from 'firebase/database';
import { Button, Input, BrandLogo } from '../components/UI';
import { CheckCircle, ArrowLeft, ChevronRight } from 'lucide-react';
import { GuidePanel } from '../components/GuidePanel';
import { IncubatorState } from '../types';

export default function Onboarding() {
  const [name, setName] = useState('');
  const [deviceId, setDeviceId] = useState('');
  const [error, setError] = useState('');

  const [hasDevices, setHasDevices] = useState(false);
  const [devicesList, setDevicesList] = useState<{id: string, name: string}[]>([]);

  useEffect(() => {
    document.title = "Setup Your Nest | Eggcelent";
    if (auth.currentUser) {
      get(child(ref(rtdb), `users/${auth.currentUser.uid}/devices`)).then(snapshot => {
         if (snapshot.exists()) {
            const data = snapshot.val();
            const list = Object.entries(data).map(([id, name]) => ({
              id,
              name: String(name)
            }));
            setDevicesList(list);
            setHasDevices(list.length > 0);
         }
      });
    }
  }, []);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleCancelBack = async () => {
    if (loading) return;
    if (hasDevices && devicesList.length > 0) {
      setLoading(true);
      try {
        const currentActiveId = await get(ref(rtdb, `users/${auth.currentUser!.uid}/deviceId`)).then(s => s.val());
        const exists = devicesList.some(d => d.id === currentActiveId);
        if (!exists || !currentActiveId) {
          await set(ref(rtdb, `users/${auth.currentUser!.uid}/deviceId`), devicesList[0].id);
        }
        navigate('/dashboard');
      } catch (err) {
        console.error(err);
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    } else {
      await auth.signOut();
      navigate('/login');
    }
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setError('');
    
    setLoading(true);
    try {
      const dbRef = ref(rtdb);
      const incubatorPath = `incubators/${deviceId}`;
      
      const snapshot = await get(child(dbRef, incubatorPath));
      
      if (snapshot.exists()) {
        const data = snapshot.val();
        if (data.ownerId && data.ownerId !== auth.currentUser.uid) {
          setError('This device ID is already registered to another account.');
          setLoading(false);
          return;
        }
      }

      const initialState: IncubatorState = {
        id: deviceId,
        name: name,
        ownerId: auth.currentUser.uid,
        targetTemp: 37.5,
        targetHumidity: 55,
        currentTemp: 25.0,
        currentHumidity: 40,
        mode: 'auto',
        eggCount: 112,
        eggType: 'chicken',
        waterLevel: 80,
        isLocked: true,
        heatLamp: false,
        ventilation: false,
        mist: false,
        water: true,
        camera: true,
        incubationStartedAt: null,
        currentDay: 0,
        totalDays: 21,
        status: 'idle',
        hatchedCount: 0,
        yieldedCount: 0,
        pin: '1234'
      };

      await set(ref(rtdb, incubatorPath), initialState);
      
      await set(ref(rtdb, `users/${auth.currentUser.uid}/deviceId`), deviceId);
      await set(ref(rtdb, `users/${auth.currentUser.uid}/devices/${deviceId}`), name);

      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during setup.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-egg-black flex items-center justify-center p-6 md:p-12 overflow-y-auto w-full">
      <div className="flex flex-col lg:flex-row items-stretch justify-center gap-8 w-full max-w-6xl">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative w-full lg:w-[460px] glass-panel p-10 space-y-10 hatching-glow animate-fade-in md:shrink-0 text-left"
        >
        <button 
          type="button"
          onClick={handleCancelBack}
          disabled={loading}
          className="absolute top-6 left-6 text-white/40 hover:text-white transition-colors disabled:opacity-30"
          id="onboarding-back-arrow"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="text-center space-y-4">
          <BrandLogo size="lg" className="justify-center mb-6" />
          <h1 className="text-4xl font-black italic uppercase tracking-tighter">Setup Nest</h1>
          <p className="text-egg-muted text-sm px-4">Register your smart incubator device to begin.</p>
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-xs font-bold uppercase tracking-widest text-center animate-shake">
            {error}
          </div>
        )}

        <form onSubmit={handleSetup} className="space-y-6">
          <Input 
            label="Device ID (from your hardware)"
            placeholder="e.g. prototype_v1"
            value={deviceId}
            onChange={(e) => setDeviceId(e.target.value)}
            required
            autoComplete="off"
          />
          
          <Input 
            label="Chamber Custom Name"
            placeholder="Main Hatchery A1"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Button type="submit" className="w-full h-14" disabled={loading || !name || !deviceId}>
            {loading ? 'Registering Device...' : 'Begin Incubation'}
            <CheckCircle className="ml-2" size={20} />
          </Button>

          {hasDevices && (
             <Button
               type="button"
               variant="ghost"
               className="w-full h-12 border border-white/10 hover:bg-white/5"
               onClick={handleCancelBack}
               disabled={loading}
               id="onboarding-cancel"
             >
               Cancel & Return to Dashboard
             </Button>
          )}
        </form>

        {devicesList.length > 0 && (
          <div className="pt-6 border-t border-white/10 space-y-4">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-white/40 text-left">
              Or Switch to an Existing Device
            </h3>
            <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1">
              {devicesList.map(dev => (
                <button
                  key={dev.id}
                  type="button"
                  onClick={async () => {
                    if (loading) return;
                    setLoading(true);
                    try {
                      await set(ref(rtdb, `users/${auth.currentUser!.uid}/deviceId`), dev.id);
                      navigate('/dashboard');
                    } catch (err) {
                      console.error(err);
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all text-left group"
                >
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-white group-hover:text-egg-yellow transition-colors">{dev.name}</span>
                    <span className="text-[9px] text-white/40 font-mono mt-0.5">{dev.id}</span>
                  </div>
                  <ChevronRight size={14} className="text-white/20 group-hover:text-white transition-colors animate-pulse" />
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="flex-1 glass-panel p-10 space-y-8 flex flex-col justify-between border border-white/10"
      >
        <GuidePanel isCompact={true} />
      </motion.div>
    </div>
    </div>
  );
}
