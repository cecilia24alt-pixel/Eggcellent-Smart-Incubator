import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Thermometer, Smartphone, ChevronRight, Menu, X, Egg, AlertTriangle, Download } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Button, BrandLogo } from '../components/UI';
import { GuidePanel } from '../components/GuidePanel';
import { usePWAInstall } from '../hooks/usePWAInstall';

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isInstallable, install } = usePWAInstall();

  useEffect(() => {
    document.title = "Eggcelent - Smart Incubation Simplified";
  }, []);

  return (
    <div className="min-h-screen bg-egg-black overflow-x-hidden">
      <header className="fixed top-0 left-0 right-0 z-50 bg-egg-black/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 h-24 flex items-center justify-between">
          <BrandLogo size="md" />

          <nav className="hidden md:flex items-center gap-10">
            <Link to="/dashboard">
              <Button size="sm" className="rounded-lg h-11 px-8">
                Open Dashboard <ChevronRight className="ml-1 w-4 h-4" />
              </Button>
            </Link>
          </nav>

          <button className="md:hidden text-white" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-24 left-0 right-0 bg-egg-black p-6 md:hidden flex flex-col gap-4 text-center border-b border-egg-green"
          >
            <Link to="/dashboard" className="text-lg py-2 text-egg-yellow">Open Dashboard</Link>
          </motion.div>
        )}
      </header>

      <section className="pt-56 pb-24 px-4 text-center">
        <div className="max-w-5xl mx-auto space-y-10">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] text-white"
          >
            Smart Incubation, <br />
            Simplified.
          </motion.h1>
          
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <p className="text-lg md:text-xl text-egg-muted max-w-3xl mx-auto leading-relaxed">
              Welcome to Eggcelent, the smart IoT dashboard for monitoring your egg incubator. 
              Keep track of temperature, humidity, and more, all from one place.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <Link to="/dashboard">
              <Button size="lg" className="h-14 px-12 group rounded-lg shadow-xl shadow-egg-yellow/5">
                Launch System
                <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <div className="text-center mb-16 px-4">
        <motion.h2 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-4xl md:text-5xl font-black tracking-tight mb-4"
        >
          Total Control at Your Fingertips
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-egg-muted"
        >
          All the essential features for a successful hatch.
        </motion.p>
      </div>

      <section className="pb-32 px-4">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
          {[
            { 
              icon: <Thermometer className="text-egg-yellow" size={48} strokeWidth={1.5} />, 
              title: "Real-time Monitoring", 
              desc: "Live data streams for temperature and humidity ensure optimal conditions." 
            },
            { 
              icon: <AlertTriangle className="text-egg-yellow" size={48} strokeWidth={1.5} />, 
              title: "Smart Alerts", 
              desc: "Receive critical and warning alerts if conditions deviate from the ideal range." 
            },
            { 
              icon: <Smartphone className="text-egg-yellow" size={48} strokeWidth={1.5} />, 
              title: "Mobile Ready", 
              desc: "Install Eggcelent as a PWA on your phone for a native app experience." 
            }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="p-12 glass-panel flex flex-col items-center text-center group hover:bg-egg-green/40 hover:border-egg-yellow/20 transition-all duration-500"
            >
              <div className="mb-10 transform group-hover:scale-110 transition-transform duration-500">
                {feature.icon}
              </div>
              <h3 className="text-2xl font-black mb-6 tracking-tight">{feature.title}</h3>
              <p className="text-egg-muted leading-relaxed text-sm md:text-base">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="py-24 px-4 bg-white/[0.01] border-y border-white/[0.05]">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <h2 className="text-4xl md:text-5xl font-black tracking-tight uppercase italic text-white">
              Simple Hatching Roadmap
            </h2>
            <p className="text-white/60 text-sm md:text-base leading-relaxed">
              No complex setup guides or thick manuals. Here is exactly how your smart incubation cycles operate from day one to yield.
            </p>
          </div>
          <div className="p-8 md:p-12 glass-panel border border-white/5 relative overflow-hidden">
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-egg-yellow/5 rounded-full blur-3xl pointer-events-none" />
            <GuidePanel isCompact={false} />
          </div>
        </div>
      </section>

      <section className="py-24 px-4 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, rotate: -5 }}
            whileInView={{ opacity: 1, rotate: 0 }}
            className="relative"
          >
            <div className="absolute -inset-4 bg-egg-yellow/20 blur-3xl rounded-full" />
            <img 
              src="https://picsum.photos/seed/egg-app/600/800" 
              alt="Eggcelent App" 
              className="rounded-3xl shadow-2xl relative z-10 border border-egg-green"
              referrerPolicy="no-referrer"
            />
          </motion.div>
          <div className="space-y-8">
            <h2 className="text-4xl font-bold uppercase italic">Install on Mobile</h2>
            <p className="text-gray-400 text-lg">
              Enjoy a native experience without cluttering your storage. 
              Install Eggcelent directly to your home screen.
            </p>
            {isInstallable ? (
              <Button onClick={install} size="lg" className="gap-2 font-bold uppercase tracking-widest mt-4">
                <Download size={20} />
                Install App
              </Button>
            ) : (
              <div className="space-y-6">
                {[
                  "Open browser settings on mobile",
                  "Look for 'Add to Home Screen' or 'Install App'",
                  "Tap to launch directly from your apps list"
                ].map((step, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <span className="w-8 h-8 flex items-center justify-center rounded-full bg-egg-yellow text-egg-black font-bold">
                      {i + 1}
                    </span>
                    <span className="text-lg">{step}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="py-12 border-t border-egg-green text-center text-egg-muted/50">
        <p>© 2026 Eggcelent. All rights reserved.</p>
      </footer>
    </div>
  );
}
