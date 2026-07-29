"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Navigation, X, Loader2 } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { fadeIn, springSlideUp, fadeFast, slideUpIn } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function LocationPrompt() {
  const { hasPrompted, setLocation } = useLocation();
  const [open, setOpen] = useState(false);
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!hasPrompted) {
      const t = setTimeout(() => setOpen(true), 800);
      return () => clearTimeout(t);
    }
  }, [hasPrompted]);

  function handleManual() {
    const trimmed = city.trim();
    if (!trimmed) {
      setError("Please enter your city");
      return;
    }
    setLocation({ city: trimmed, source: "manual" });
    setOpen(false);
  }

  function handleGPS() {
    if (!navigator.geolocation) {
      setError("Geolocation not supported by your browser");
      return;
    }
    setLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`,
          );
          const data = await res.json();
          const cityName =
            data?.address?.city ||
            data?.address?.town ||
            data?.address?.village ||
            data?.address?.county ||
            "Your area";
          const stateName = data?.address?.state || "";
          setLocation({ city: cityName, state: stateName, source: "gps" });
          setOpen(false);
        } catch {
          setError("Could not detect city. Please type it manually.");
          setLoading(false);
        }
      },
      () => {
        setError("Location access denied. Please type your city manually.");
        setLoading(false);
      },
      { timeout: 10000 },
    );
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="loc-backdrop"
            variants={fadeIn}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={fadeFast}
            className="fixed inset-0 z-[100] bg-black/50"
          />

          <motion.div
            key="loc-modal"
            variants={slideUpIn}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={springSlideUp}
            className="fixed inset-x-4 top-[15vh] z-[100] mx-auto max-w-md rounded-2xl border border-border bg-background p-6 shadow-2xl safe-padding-x"
          >
            <button
              type="button"
              onClick={() => {
                setLocation({ city: "Mumbai", source: "manual" });
                setOpen(false);
              }}
              className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-accent"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>

            <div className="mb-5 flex size-12 items-center justify-center rounded-full bg-primary/10 mx-auto">
              <MapPin className="size-6 text-primary" />
            </div>

            <h2 className="text-center text-lg font-bold text-foreground">
              Where do you want your delivery?
            </h2>
            <p className="mt-1 text-center text-sm text-muted-foreground">
              Enter your city or use your current location
            </p>

            <div className="mt-5 space-y-3">
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleManual()}
                  placeholder="Enter your city name"
                  className="w-full rounded-xl border border-border bg-surface py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  autoFocus
                />
              </div>

              {error && (
                <p className="text-xs text-destructive text-center">{error}</p>
              )}

              <button
                type="button"
                onClick={handleManual}
                className="flex h-12 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground active:scale-[0.97] transition-transform"
              >
                Confirm Location
              </button>

              <div className="relative flex items-center gap-3 py-1">
                <div className="h-px flex-1 bg-border" />
                <span className="text-[11px] text-muted-foreground">or</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <button
                type="button"
                onClick={handleGPS}
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface text-sm font-medium text-foreground hover:border-primary/50 active:scale-[0.97] transition-transform disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Navigation className="size-4 text-primary" />
                )}
                {loading ? "Detecting location…" : "Use my current location"}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
