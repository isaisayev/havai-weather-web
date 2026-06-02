'use client';
import React, { useState, useCallback, useRef } from 'react';

interface PerspectiveState { rotateX: number; rotateY: number; }

interface SpotlightConfig {
  spotlightSize?: number;
  overlayOpacity?: number;
  className?: string;
}

interface ImageSpotlightProps {
  src: string;
  alt: string;
  orientation?: 'landscape' | 'portrait';
  width?: number;
  height?: number;
  config?: SpotlightConfig;
}

export default function ImageSpotlight({
  src, alt, orientation = 'landscape', width, height, config = {},
}: ImageSpotlightProps) {
  const defaultConfig: Required<SpotlightConfig> = {
    spotlightSize: 80,
    overlayOpacity: 0.6,
    className: '',
  };
  const finalConfig = { ...defaultConfig, ...config };

  const [perspective, setPerspective] = useState<PerspectiveState>({ rotateX: 0, rotateY: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    containerRef.current.style.setProperty('--mouse-x', `${x}%`);
    containerRef.current.style.setProperty('--mouse-y', `${y}%`);
    setPerspective({
      rotateY: ((x - 50) / 50) * 8,
      rotateX: ((50 - y) / 50) * 8,
    });
  }, []);

  const getDimensions = (): React.CSSProperties => {
    if (width && height) return { width: `${width}px`, height: `${height}px`, maxWidth: '100%' };
    return orientation === 'landscape'
      ? { width: '800px', height: '450px', maxWidth: '100%' }
      : { width: '450px', height: '600px', maxWidth: '100%' };
  };

  const inner = finalConfig.spotlightSize * 0.4;
  const outer = finalConfig.spotlightSize * 1.6;
  const maskReveal = `radial-gradient(circle at var(--mouse-x,50%) var(--mouse-y,50%), black ${inner}px, transparent ${outer}px)`;
  const maskHide   = `radial-gradient(circle at var(--mouse-x,50%) var(--mouse-y,50%), transparent ${inner}px, black ${outer}px)`;

  return (
    <div className="flex items-center justify-center">
      <div
        ref={containerRef}
        className={`relative overflow-hidden cursor-none rounded-2xl shadow-md border ${finalConfig.className}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setPerspective({ rotateX: 0, rotateY: 0 })}
        role="img"
        aria-label={alt}
        style={{
          ...getDimensions(),
          '--mouse-x': '50%',
          '--mouse-y': '50%',
          transform: `perspective(1000px) rotateX(${perspective.rotateX}deg) rotateY(${perspective.rotateY}deg)`,
          transformStyle: 'preserve-3d',
          transition: 'transform 0.2s ease-out',
        } as React.CSSProperties}
      >
        {/* blurred base */}
        <img src={src} alt={alt} draggable={false}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ filter: 'blur(5px)' }} />

        {/* sharp layer — revealed only at spotlight */}
        <img src={src} alt="" draggable={false}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ maskImage: maskReveal, WebkitMaskImage: maskReveal, zIndex: 2 }} />

        {/* dark overlay — hides everything outside spotlight */}
        <div
          className="absolute inset-0 bg-black will-change-[mask-position] transition-all duration-100 ease-out"
          style={{
            opacity: finalConfig.overlayOpacity,
            maskImage: maskHide,
            WebkitMaskImage: maskHide,
            zIndex: 10,
          }}
        />
      </div>
    </div>
  );
}
