import { useState, useEffect } from "react";
import { X, Share, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

const DISMISS_KEY = "pwa-install-dismissed-at";
const DISMISS_DAYS = 7;

function isIos() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent);
}

function isInStandaloneMode() {
  return (
    (window.navigator as any).standalone === true ||
    window.matchMedia("(display-mode: standalone)").matches
  );
}

export function PwaInstallPrompt() {
  const isMobile = useIsMobile();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showAndroid, setShowAndroid] = useState(false);
  const [showIos, setShowIos] = useState(false);

  useEffect(() => {
    if (!isMobile) return;
    if (isInStandaloneMode()) return;

    const dismissed = localStorage.getItem(DISMISS_KEY);
    if (dismissed) {
      const dismissedAt = parseInt(dismissed, 10);
      const daysSince = (Date.now() - dismissedAt) / (1000 * 60 * 60 * 24);
      if (daysSince < DISMISS_DAYS) return;
    }

    if (isIos()) {
      setShowIos(true);
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowAndroid(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, [isMobile]);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setShowAndroid(false);
    setShowIos(false);
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowAndroid(false);
      setDeferredPrompt(null);
    }
  };

  if (!showAndroid && !showIos) return null;

  return (
    <div
      className="fixed bottom-20 left-3 right-3 z-50 rounded-md border bg-card shadow-lg p-3 flex items-start gap-3"
      role="banner"
      aria-label="Install app"
    >
      <img src="/icon-192.png" alt="OmmiERP icon" className="w-10 h-10 rounded-md shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold leading-tight">Install OmmiERP</p>
        {showAndroid && (
          <p className="text-xs text-muted-foreground mt-0.5">
            Add to your home screen for quick access
          </p>
        )}
        {showIos && (
          <p className="text-xs text-muted-foreground mt-0.5">
            Tap <Share className="inline w-3 h-3 mx-0.5 align-text-bottom" /> then{" "}
            <strong>Add to Home Screen</strong>
          </p>
        )}
        {showAndroid && (
          <Button size="sm" className="mt-2 h-7 text-xs" onClick={handleInstall}>
            <Download className="w-3 h-3 mr-1" /> Install
          </Button>
        )}
      </div>
      <button
        onClick={dismiss}
        className="shrink-0 text-muted-foreground hover:text-foreground"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
