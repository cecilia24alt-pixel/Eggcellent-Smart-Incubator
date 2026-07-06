import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { IncubationCycle, CameraLog } from '../types';

interface YieldLog {
  timestamp: string;
  count: number;
}

export const generateBatchReport = (
  cycle: IncubationCycle, 
  cameraLogs: CameraLog[] = [],
  yieldLogs: YieldLog[] = [],
  isLive: boolean = false
) => {
  const doc = new jsPDF();
  
  doc.setFontSize(18);
  doc.text(`Incubation Batch Report ${isLive ? '(Live)' : ''}`, 10, 20);
  
  doc.setFontSize(12);
  doc.text(`Egg Type: ${cycle.eggType}`, 10, 30);
  doc.text(`Batch Size: ${cycle.totalEggs}`, 10, 35);
  doc.text(`AI Hatched Count: ${cycle.hatchedCount}`, 10, 40);
  doc.text(`Yielded Count: ${cycle.totalYieldedCount}`, 10, 45);
  doc.text(`Start Date: ${new Date(cycle.startDate).toLocaleDateString()}`, 10, 50);
  if (!isLive) {
      doc.text(`End Date: ${new Date(cycle.endDate).toLocaleDateString()}`, 10, 55);
  }

  const dailyData: Record<string, { yielded: number, scanned: number }> = {};
  
  const cycleStart = new Date(cycle.startDate).getTime();
  const cycleEnd = isLive ? Date.now() : new Date(cycle.endDate).getTime();

  yieldLogs.filter(log => {
      const logTime = new Date(log.timestamp).getTime();
      return logTime >= cycleStart && logTime <= cycleEnd;
  }).forEach(log => {
      const date = new Date(log.timestamp).toLocaleDateString();
      if (!dailyData[date]) dailyData[date] = { yielded: 0, scanned: 0 };
      dailyData[date].yielded += log.count;
  });
  
  cameraLogs.filter(log => {
      const logTime = new Date(log.timestamp).getTime();
      return logTime >= cycleStart && logTime <= cycleEnd;
  }).forEach(log => {
      const date = new Date(log.timestamp).toLocaleDateString();
      if (!dailyData[date]) dailyData[date] = { yielded: 0, scanned: 0 };
      dailyData[date].scanned += (log.chickCount || 0);
  });

  const tableData = Object.entries(dailyData).map(([date, data]) => [
      date, 
      data.yielded, 
      data.scanned
  ]);

  autoTable(doc, {
    head: [['Date', 'Yielded Eggs', 'AI Scanned Chicks']],
    body: tableData,
    startY: 70,
  });

  doc.save(`report_${cycle.id || 'active'}.pdf`);
};
