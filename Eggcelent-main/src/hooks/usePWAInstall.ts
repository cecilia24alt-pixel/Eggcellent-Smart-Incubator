import { useState, useEffect } from 'react';

export function usePWAInstall() {
  const [promptInstall, setPromptInstall] = useState<Event | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setPromptInstall(e);
    };
    
    // Check if already in standalone mode (PWA)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      return;
    }

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const install = async () => {
    if (!promptInstall) return;
    (promptInstall as any).prompt();
    const { outcome } = await (promptInstall as any).userChoice;
    if (outcome === 'accepted') {
      setPromptInstall(null);
    }
  };

  return { isInstallable: !!promptInstall, install };
}
