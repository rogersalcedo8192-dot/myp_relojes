/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { useClock } from '../../context/ClockContext';
import { ClockDirection } from '../../types';
import { Sparkles, Navigation, RotateCcw } from 'lucide-react';

interface MercuryParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  targetX: number;
  targetY: number;
  color: string;
}

export default function GravityLiquid() {
  const { currentTime, direction } = useClock();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Tilt vectors
  const [gravityX, setGravityX] = useState(0);
  const [gravityY, setGravityY] = useState(0.8);
  const [manualTiltMode, setManualTiltMode] = useState<'hover' | 'button'>('hover');

  // Load and listen to accelerometer tilt if available
  useEffect(() => {
    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma !== null && event.beta !== null) {
        const gx = (event.gamma / 90) * 2;
        const gy = (event.beta / 90) * 2;
        setGravityX(gx);
        setGravityY(gy);
      }
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, []);

  // Frame animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 320;
    canvas.width = size;
    canvas.height = size;

    const particlesCount = 42;
    const particles: MercuryParticle[] = [];

    // Initialize liquid metallic globules
    for (let i = 0; i < particlesCount; i++) {
      particles.push({
        x: Math.random() * size,
        y: Math.random() * size,
        vx: 0,
        vy: 0,
        radius: 4.5 + Math.random() * 5.5,
        targetX: size / 2,
        targetY: size / 2,
        color: 'rgba(247, 249, 255, 0.85)', // default soft white
      });
    }

    const isReverse = direction === ClockDirection.REVERSE;
    const scale = isReverse ? -1 : 1;

    let animId: number;

    const updatePhysics = () => {
      const hours = currentTime.getHours();
      const minutes = currentTime.getMinutes();
      const seconds = currentTime.getSeconds();
      const ms = currentTime.getMilliseconds();

      const secRad = (((seconds * 6) + (ms * 0.006)) * scale - 90) * (Math.PI / 180);
      const minRad = (((minutes * 6) + (seconds * 0.1)) * scale - 90) * (Math.PI / 180);
      const hourRad = ((((hours % 12) * 30) + (minutes * 0.5)) * scale - 90) * (Math.PI / 180);

      const rSec = 110;
      const rMin = 85;
      const rHour = 60;

      particles.forEach((p, index) => {
        // Group particles into Seconds (20), Minutes (14), Hours (8)
        if (index < 20) {
          // SECONDS GLIDE LINE - Soft brand blue-white beads
          const frac = index / 19;
          p.targetX = size / 2 + (rSec * frac) * Math.cos(secRad);
          p.targetY = size / 2 + (rSec * frac) * Math.sin(secRad);
          p.color = 'rgba(166, 176, 211, 0.85)';
        } else if (index < 34) {
          // MINUTES GLIDE LINE - Luxury sapphire brand blue beads
          const frac = (index - 20) / 13;
          p.targetX = size / 2 + (rMin * frac) * Math.cos(minRad);
          p.targetY = size / 2 + (rMin * frac) * Math.sin(minRad);
          p.color = 'rgba(57, 160, 255, 0.92)';
        } else {
          // HOURS GLIDE LINE - Hyper neon fuchsia beads
          const frac = (index - 34) / 7;
          p.targetX = size / 2 + (rHour * frac) * Math.cos(hourRad);
          p.targetY = size / 2 + (rHour * frac) * Math.sin(hourRad);
          p.color = 'rgba(255, 63, 180, 0.95)';
        }

        // Apply spring-like tracking cohesion
        const springK = 0.045;
        const ax = (p.targetX - p.x) * springK;
        const ay = (p.targetY - p.y) * springK;

        // Apply tilt gravity vectors
        const gravityWeight = 0.55; 
        p.vx += ax + gravityX * gravityWeight;
        p.vy += ay + gravityY * gravityWeight;

        // Viscous fluid dampening
        const friction = 0.88;
        p.vx *= friction;
        p.vy *= friction;

        p.x += p.vx;
        p.y += p.vy;

        // Border circular containment physics
        const dx = p.x - size / 2;
        const dy = p.y - size / 2;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = size / 2 - p.radius - 8;

        if (dist > maxDist) {
          const ratio = maxDist / dist;
          p.x = size / 2 + dx * ratio;
          p.y = size / 2 + dy * ratio;

          p.vx *= -0.4;
          p.vy *= -0.4;
        }

        // Liquid coalescence pull
        for (let j = index + 1; j < particlesCount; j++) {
          const pj = particles[j];
          const pdx = pj.x - p.x;
          const pdy = pj.y - p.y;
          const pdist = Math.sqrt(pdx * pdx + pdy * pdy);
          const minMergeDistance = p.radius + pj.radius + 6;

          if (pdist < minMergeDistance && pdist > 0) {
            const pull = (minMergeDistance - pdist) * 0.012;
            p.vx -= (pdx / pdist) * pull;
            p.vy -= (pdy / pdist) * pull;
            pj.vx += (pdx / pdist) * pull;
            pj.vy += (pdy / pdist) * pull;
          }
        }
      });

      // Render canvas
      ctx.clearRect(0, 0, size, size);

      // Glass guidelines
      ctx.strokeStyle = 'rgba(57, 160, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 4, 0, 2 * Math.PI);
      ctx.stroke();

      // Hours tick marks
      ctx.fillStyle = 'rgba(57, 160, 255, 0.25)';
      for (let clockTick = 0; clockTick < 12; clockTick++) {
        const tickRad = (clockTick * 30 - 90) * (Math.PI / 180);
        const tickX = size / 2 + (size / 2 - 14) * Math.cos(tickRad);
        const tickY = size / 2 + (size / 2 - 14) * Math.sin(tickRad);
        ctx.beginPath();
        ctx.arc(tickX, tickY, 2, 0, 2 * Math.PI);
        ctx.fill();
      }

      // Draw shiny mercury droplets
      particles.forEach((p) => {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, 2 * Math.PI);
        ctx.fill();

        // High gloss specular highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(p.x - p.radius * 0.35, p.y - p.radius * 0.35, p.radius * 0.28, 0, 2 * Math.PI);
        ctx.fill();
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.beginPath();
        ctx.arc(p.x + p.radius * 0.3, p.y + p.radius * 0.3, p.radius * 0.2, 0, 2 * Math.PI);
        ctx.fill();
      });

      // Inside dial texts
      ctx.fillStyle = 'rgba(57, 160, 255, 0.25)';
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('M&P', size / 2, size / 2 - 18);
      
      ctx.font = '7px sans-serif';
      ctx.fillStyle = 'rgba(166, 176, 211, 0.5)';
      ctx.fillText('Creamos el futuro del marketing.', size / 2, size / 2 - 4);
      
      const hs = currentTime.getHours().toString().padStart(2, '0');
      const msStr = currentTime.getMinutes().toString().padStart(2, '0');
      ctx.fillStyle = 'rgba(57, 160, 255, 0.35)';
      ctx.font = 'bold 24px monospace';
      ctx.fillText(`${hs}:${msStr}`, size / 2, size / 2 + 18);

      animId = requestAnimationFrame(updatePhysics);
    };

    updatePhysics();

    return () => cancelAnimationFrame(animId);
  }, [currentTime, gravityX, gravityY, direction]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (manualTiltMode !== 'hover') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const gx = ((x / rect.width) - 0.5) * 4.2;
    const gy = ((y / rect.height) - 0.5) * 4.2;
    setGravityX(gx);
    setGravityY(gy);
  };

  const handleMouseLeave = () => {
    if (manualTiltMode !== 'hover') return;
    setGravityX(0);
    setGravityY(0.85);
  };

  const applyPresetTilt = (gx: number, gy: number) => {
    setManualTiltMode('button');
    setGravityX(gx);
    setGravityY(gy);
  };

  const resetTilt = () => {
    setGravityX(0);
    setGravityY(0.85);
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-8 w-full max-w-4xl mx-auto select-none font-mono">
      {/* Upper gravity indicators controls */}
      <div className="flex flex-wrap items-center justify-between w-full max-w-md bg-[#0B1024] border border-mp-blue/15 rounded-xl px-4 py-2.5 mb-8 shadow-2xl text-mp-muted text-xs">
        <div className="flex items-center space-x-1.5">
          <Navigation className="w-3.5 h-3.5 text-mp-blue animate-pulse" />
          <span className="uppercase text-[10px] tracking-wider text-mp-blue font-bold">GRAVITATIONAL CORE:</span>
        </div>

        <div className="flex items-center space-x-1 mt-1 sm:mt-0">
          <button 
            id="tilt-left-btn"
            onClick={() => applyPresetTilt(-3.5, 0)}
            className="px-1.5 py-0.5 rounded border border-mp-blue/15 text-[8px] font-bold hover:border-mp-fuchsia/45 text-mp-muted bg-mp-bg/40 cursor-pointer transition-all active:scale-95"
          >
            ← IZQ
          </button>
          <button 
            id="tilt-right-btn"
            onClick={() => applyPresetTilt(3.5, 0)}
            className="px-1.5 py-0.5 rounded border border-mp-blue/15 text-[8px] font-bold hover:border-mp-fuchsia/45 text-mp-muted bg-mp-bg/40 cursor-pointer transition-all active:scale-95"
          >
            DER →
          </button>
          <button 
            id="tilt-up-btn"
            onClick={() => applyPresetTilt(0, -3.5)}
            className="px-1.5 py-0.5 rounded border border-mp-blue/15 text-[8px] font-bold hover:border-mp-fuchsia/45 text-mp-muted bg-mp-bg/40 cursor-pointer transition-all active:scale-95"
          >
            ↑ ARB
          </button>
          <button 
            id="tilt-down-btn"
            onClick={() => applyPresetTilt(0, 3.5)}
            className="px-1.5 py-0.5 rounded border border-mp-blue/15 text-[8px] font-bold hover:border-mp-fuchsia/45 text-mp-muted bg-mp-bg/40 cursor-pointer transition-all active:scale-95"
          >
            ↓ ABJ
          </button>
          <button 
            id="tilt-reset-btn"
            onClick={resetTilt}
            className="px-1.5 py-0.5 rounded border border-mp-fuchsia/25 text-[8px] font-bold bg-mp-fuchsia/10 text-mp-fuchsia hover:bg-mp-fuchsia/20 cursor-pointer transition-all"
          >
            <RotateCcw className="w-2.5 h-2.5 inline" />
          </button>
        </div>
      </div>

      {/* Viscous fluid container block */}
      <div 
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative w-[340px] h-[340px] md:w-[380px] md:h-[380px] rounded-full overflow-hidden border-4 border-mp-blue/15 bg-gradient-to-tr from-[#050816] via-[#0B1024] to-[#050816] shadow-[0_15px_45px_rgba(57,160,255,0.06)] flex items-center justify-center cursor-crosshair group"
      >
        {/* Shiny glass bubble reflection overlay */}
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_40%_40%,rgba(255,255,255,0.08)_0%,transparent_60%)] pointer-events-none" />

        {/* Physics drawing canvas */}
        <canvas ref={canvasRef} className="absolute inset-[8px] rounded-full bg-[#050816] shadow-inner border border-mp-blue/5" />

        {/* Floating digital tilt vectors overlay */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center space-x-3 text-[8px] text-mp-muted tracking-wider">
          <span>GX: {gravityX.toFixed(2)}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-mp-fuchsia/50 animate-ping" />
          <span>GY: {gravityY.toFixed(2)}</span>
        </div>

        {/* Help tooltip on mouse target */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[7px] text-mp-muted/50 uppercase tracking-widest text-center pointer-events-none group-hover:opacity-100 transition-opacity">
          MUEVE EL CURSOR PARA INCLINAR EL RECIPIENTE
        </div>
      </div>

      {/* Description Specs plate */}
      <div className="mt-8 text-center text-mp-muted max-w-sm">
        <div className="flex items-center justify-center space-x-1 px-3 py-1 bg-mp-blue/10 border border-mp-blue/30 rounded-full w-fit mx-auto mb-3">
          <Sparkles className="w-3 h-3 text-mp-fuchsia" />
          <span className="text-[9px] tracking-widest text-mp-text uppercase font-bold">Hg-METABALL_PHYSICS</span>
        </div>
        <p className="text-xs leading-relaxed text-mp-muted px-4">
          &quot;Las manecillas son gotas de mercurio líquido fucsia y azul. Mueve el cursor por el círculo para sacudir la gravedad; las gotas resbalarán libres por las paredes de cristal antes de reunirse en la hora exacta.&quot;
        </p>
      </div>
    </div>
  );
}
