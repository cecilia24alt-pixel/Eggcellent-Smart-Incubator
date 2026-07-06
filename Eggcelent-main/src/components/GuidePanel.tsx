import React from 'react';
import { Egg, Maximize2, Plus, FileText } from 'lucide-react';

interface GuidePanelProps {
  className?: string;
  isCompact?: boolean;
}

export const GuidePanel: React.FC<GuidePanelProps> = ({ className = '', isCompact = false }) => {
  const steps = [
    {
      title: "Step 1: Set Up Your Batch",
      desc: "Go to Controls and enter the number of eggs placed in the incubator. Select your egg type (like Chicken or Duck) to dynamically configure the optimal heat/humidity cycles.",
      icon: <Egg className="text-egg-yellow animate-bounce" size={isCompact ? 20 : 24} />
    },
    {
      title: "Step 2: Dual Monitoring",
      desc: "Watch live sensor telemetry on the dashboard. The system will keep climate variables perfectly in range while you inspect individual chicks through the live stream stream page.",
      icon: <Maximize2 className="text-egg-yellow" size={isCompact ? 20 : 24} />
    },
    {
      title: "Step 3: Moving Chicks (Yielding)",
      desc: "Once a chick successfully hatches, use the 'Yield Count' controls to log when you safely transfer them to the nursery room. This updates your live tracking database.",
      icon: <Plus className="text-egg-yellow" size={isCompact ? 20 : 24} />
    },
    {
      title: "Step 4: Get Your Report",
      desc: "When the incubation duration concludes, access the 'Report' center at the top to compile a full PDF summary, with charts showing batch hatch efficiency.",
      icon: <FileText className="text-egg-yellow" size={isCompact ? 20 : 24} />
    }
  ];

  return (
    <div className={`flex flex-col gap-6 ${className}`}>
      <div className="space-y-1 text-left">
        <h3 className="text-xl font-black italic uppercase tracking-tight text-egg-yellow">
          Easy Start Guide
        </h3>
        <p className="text-[10px] text-white/40 uppercase font-bold tracking-wider">
          Follow these simple steps for a successful hatch
        </p>
      </div>
      
      <div className={`grid gap-4 ${isCompact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'}`}>
        {steps.map((step, idx) => (
          <div 
            key={idx} 
            className="group relative bg-white/5 hover:bg-white/[0.08] hover:border-egg-yellow/30 border border-white/10 rounded-2xl p-5 flex flex-col md:flex-row gap-4 items-start transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-egg-yellow/5"
          >
            <div className="w-12 h-12 rounded-xl bg-egg-yellow/10 group-hover:bg-egg-yellow/20 flex items-center justify-center shrink-0 transition-all duration-300">
              {step.icon}
            </div>
            <div className="space-y-1.5 text-left">
              <h4 className="font-bold text-white uppercase text-xs tracking-wide group-hover:text-egg-yellow transition-colors">
                {step.title}
              </h4>
              <p className="text-white/60 text-[11px] leading-relaxed">
                {step.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-egg-yellow/10 rounded-2xl border border-egg-yellow/20 shadow-inner">
        <p className="text-[10px] text-egg-yellow uppercase font-black text-center tracking-wide leading-tight animate-pulse">
          🥚 Pro Tip: Keep the incubator door closed as much as possible to maintain heat!
        </p>
      </div>
    </div>
  );
};
