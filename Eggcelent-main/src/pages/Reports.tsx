import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, rtdb } from '../lib/firebase';
import { ref, onValue, query, orderByChild } from 'firebase/database';
import { IncubationCycle, CameraLog } from '../types';
import { generateBatchReport } from '../lib/reportUtils';
import { FileText, ArrowLeft, Loader2, Download } from 'lucide-react';
import { Button } from '../components/UI';

export default function Reports({ deviceId }: { deviceId: string }) {
  const navigate = useNavigate();
  const [history, setHistory] = useState<IncubationCycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [yieldLogs, setYieldLogs] = useState<any[]>([]);
  const [cameraLogs, setCameraLogs] = useState<any[]>([]);

  useEffect(() => {
    if (!auth.currentUser || !deviceId) return;

    const qHistory = query(ref(rtdb, `incubators/${deviceId}/cycles`), orderByChild('startDate'));
    const unsubHistory = onValue(qHistory, (snapshot) => {
      const records: IncubationCycle[] = [];
      snapshot.forEach(child => {
        records.push({ id: child.key, ...child.val() } as IncubationCycle);
      });
      setHistory(records.reverse());
      setLoading(false);
    });

    const qYield = ref(rtdb, `incubators/${deviceId}/yieldLogs`);
    const unsubYield = onValue(qYield, (snapshot) => {
        const records: any[] = [];
        snapshot.forEach(child => {
            records.push(child.val());
        });
        setYieldLogs(records);
    });

    const qCamera = ref(rtdb, `incubators/${deviceId}/cameraLogs`);
    const unsubCamera = onValue(qCamera, (snapshot) => {
        const records: any[] = [];
        snapshot.forEach(child => {
            records.push(child.val());
        });
        setCameraLogs(records);
    });

    return () => {
        unsubHistory();
        unsubYield();
        unsubCamera();
    };
  }, [deviceId]);

  return (
    <div className="min-h-screen bg-egg-black text-white p-8">
      <div className="max-w-4xl mx-auto">
        <Button variant="ghost" className="mb-8" onClick={() => navigate('/dashboard')}>
          <ArrowLeft className="mr-2" /> Back to Dashboard
        </Button>
        
        <h1 className="text-3xl font-black italic uppercase tracking-tighter mb-8 text-egg-yellow">Incubation Batch Reports</h1>

        {loading ? (
          <div className="flex items-center justify-center p-16">
            <Loader2 className="animate-spin text-egg-yellow" size={48} />
          </div>
        ) : (
          <div className="space-y-4">
            {history.map(cycle => (
              <div key={cycle.id} className="p-6 glass-panel bg-white/5 border border-white/10 flex justify-between items-center group">
                <div>
                   <div className="text-lg font-bold tracking-tight uppercase text-egg-green">{cycle.eggType} Batch</div>
                   <div className="text-[10px] text-white/40 tracking-widest font-mono">{new Date(cycle.startDate).toLocaleDateString()} — {new Date(cycle.endDate).toLocaleDateString()}</div>
                </div>
                <Button onClick={() => generateBatchReport(cycle, cameraLogs, yieldLogs)}>
                  <Download size={16} className="mr-2"/> Generate PDF
                </Button>
              </div>
            ))}
            {history.length === 0 && (
              <div className="text-center py-16 text-white/20">
                <FileText size={48} className="mx-auto mb-4" />
                No archived batches found.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
