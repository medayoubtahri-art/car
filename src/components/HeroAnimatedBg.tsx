import React, { useEffect, useState } from "react";

interface FlagIcon {
  id: number;
  top: number;
  left: number;
  rotation: number;
  scale: number;
}

const HeroAnimatedBg: React.FC = () => {
  const [flags, setFlags] = useState<FlagIcon[]>([]);

  // Initialize 20 flags with random positions
  useEffect(() => {
    const initialFlags = Array.from({ length: 20 }).map((_, i) => ({
      id: i,
      top: Math.random() * 100,
      left: Math.random() * 100,
      rotation: Math.random() * 360,
      scale: 0.8 + Math.random() * 0.4,
    }));
    setFlags(initialFlags);

    // Update positions every 2 seconds
    const interval = setInterval(() => {
      setFlags((prevFlags) =>
        prevFlags.map((flag) => ({
          ...flag,
          top: Math.random() * 100,
          left: Math.random() * 100,
          rotation: Math.random() * 360,
        }))
      );
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Optional map grid pattern */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
      
      {flags.map((flag) => (
        <div
          key={flag.id}
          className="absolute transition-all duration-[2000ms] ease-in-out opacity-10"
          style={{
            top: `${flag.top}%`,
            left: `${flag.left}%`,
            transform: `rotate(${flag.rotation}deg) scale(${flag.scale})`,
          }}
        >
          <span className="text-2xl md:text-4xl">🇹🇳</span>
        </div>
      ))}
    </div>
  );
};

export default HeroAnimatedBg;
