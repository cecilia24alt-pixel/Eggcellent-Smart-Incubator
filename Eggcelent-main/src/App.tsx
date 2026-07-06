
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { auth, rtdb } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { ref, onValue } from 'firebase/database';

import Dashboard from './pages/Dashboard';
import Onboarding from './pages/Onboarding';
import Login from './pages/Login';
import LandingPage from './pages/LandingPage';
import Reports from './pages/Reports';
import EggLoader from './components/EggLoader';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [hatchComplete, setHatchComplete] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [isSetup, setIsSetup] = useState<boolean | null>(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) {
        setDeviceId(null);
        setIsSetup(null);
        setLoading(false);
      }
    });

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(err => console.log('SW reg error:', err));
      });
    }

    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!user) return;

    const userRef = ref(rtdb, `users/${user.uid}/deviceId`);
    const unsubUser = onValue(userRef, (snapshot) => {
      const id = snapshot.val();
      setDeviceId(id);
      if (!id) {
        setIsSetup(false);
        setLoading(false);
      }
    }, (err) => {
      console.error("User profile listener error:", err);
      setLoading(false);
    });

    return () => unsubUser();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    if (!deviceId) {
      setIsSetup(false);
      setLoading(false);
      return;
    }

    const incubatorRef = ref(rtdb, `incubators/${deviceId}`);
    const unsubIncubator = onValue(incubatorRef, (incubatorSnap) => {
      setIsSetup(incubatorSnap.exists());
      setLoading(false);
    }, (err) => {
      console.error("Incubator listener error:", err);
      setLoading(false);
    });

    return () => unsubIncubator();
  }, [user, deviceId]);

  if (loading || !hatchComplete) {
    return (
      <div className="min-h-screen bg-egg-black flex items-center justify-center">
        <EggLoader isDone={!loading} onComplete={() => setHatchComplete(true)} />
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route 
          path="/login" 
          element={user ? <Navigate to="/dashboard" /> : <Login />} 
        />
        
        <Route 
          path="/dashboard" 
          element={
            user ? (
              isSetup ? <Dashboard deviceId={deviceId!} /> : <Navigate to="/onboarding" />
            ) : <Navigate to="/login" />
          } 
        />

        <Route 
          path="/reports" 
          element={
            user ? <Reports deviceId={deviceId!} /> : <Navigate to="/login" />
          } 
        />
        
        <Route 
          path="/onboarding" 
          element={
            user ? <Onboarding /> : <Navigate to="/login" />
          } 
        />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

