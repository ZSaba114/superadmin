import { useEffect, useState } from "react";
import { useLoading } from "@/contexts/LoadingContext";

export default function GlobalLoader() {
  const { isLoading: contextLoading } = useLoading();
  const [hidden, setHidden] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  useEffect(() => {
    // Handle initial app load
    const timer = setTimeout(() => {
      setHidden(true);
      setInitialLoad(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  // Show loader when context loading is true (but not during initial load)
  useEffect(() => {
    if (!initialLoad) {
      setHidden(!contextLoading);
    }
  }, [contextLoading, initialLoad]);

  return (
    <div
      className={`fixed inset-0 flex items-center justify-center bg-background z-[9999] transition-all duration-700 ease-in-out
        ${hidden ? "opacity-0 invisible" : "opacity-100 visible"}`}
    >
      <div className="relative w-[140px] h-[140px]">
        {/* Outer ring */}
        <div
          className="absolute inset-0 rounded-full border-4 border-transparent
          border-t-primary border-r-primary animate-spin"
        />

        {/* Inner ring (reverse) */}
        <div
          className="absolute rounded-full border-[3px] border-transparent
            border-b-accent border-l-accent opacity-60"
          style={{
            width: 110,
            height: 110,
            top: 15,
            left: 15,
            animation: "spinReverse 1.6s linear infinite",
          }}
        />

        {/* Center dot */}
        <div
          className="absolute top-1/2 left-1/2 w-[14px] h-[14px] bg-primary rounded-full
            shadow-[0_0_15px_var(--primary)] -translate-x-1/2 -translate-y-1/2"
          style={{
            animation: "pulse 1.5s infinite",
            boxShadow: "0 0 15px var(--primary)",
          }}
        />
      </div>

      {/* Keyframes for non-Tailwind animations */}
      <style>{`
        @keyframes spinReverse {
          from { transform: rotate(360deg); }
          to   { transform: rotate(0deg); }
        }
        @keyframes pulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1); }
          50%       { transform: translate(-50%, -50%) scale(1.4); }
        }
      `}</style>
    </div>
  );
}
