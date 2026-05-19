/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { useClock } from '../context/ClockContext';
import { ClockMode } from '../types';

interface HourglassProps {
  percentage: number; // 0 to 1 representing remaining logic (e.g. top fill)
  isActive: boolean;  // Whether sand is falling
  accentColor: string;
  glowColor: string;
}

export default function HourglassCanvas({ percentage, isActive, accentColor, glowColor }: HourglassProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dimensions, setDimensions] = useState({ width: 280, height: 340 });

  // Physics animation values stored in refs
  const particlesRef = useRef<Array<{ x: number; y: number; vy: number; vx: number; size: number }>>([]);
  const bottomPileRef = useRef<number>(0); // Accumulated pile height
  const topLevelRef = useRef<number>(percentage); // Target fill level for visual transitions

  // Target coordinates for neck and bulbs
  // We'll calculate these relative to canvas size
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        const size = Math.min(width || 280, height || 340);
        setDimensions({ width: size, height: size * 1.2 });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Sync target percentage
  useEffect(() => {
    topLevelRef.current = percentage;
  }, [percentage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const width = dimensions.width;
    const height = dimensions.height;

    // Fixed relative grid coords
    const midX = width / 2;
    const neckY = height / 2;
    const neckW = 8;

    const bulbHeight = height * 0.4;
    const colUpperY = neckY - 10;
    const colLowerY = neckY + 10;

    // Initialize bottom pile
    if (bottomPileRef.current === 0) {
      bottomPileRef.current = (1 - percentage) * bulbHeight;
    }

    // Animation render loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Interpolate bottom pile height towards target (1 - currentTopLevel)
      const targetBottomPile = Math.max(0, (1 - topLevelRef.current) * (bulbHeight * 0.8));
      bottomPileRef.current += (targetBottomPile - bottomPileRef.current) * 0.05;

      // Draw Hourglass wood/metal base and brackets
      ctx.save();
      
      // Halo Backlight Glow Leakage
      ctx.shadowBlur = 18;
      ctx.shadowColor = glowColor;

      // Draw glowing glass outline
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      
      // Upper glass curves
      ctx.moveTo(midX - 70, colUpperY - bulbHeight);
      ctx.bezierCurveTo(midX - 70, colUpperY - 30, midX - neckW, colUpperY - 10, midX - neckW + 2, colUpperY);
      ctx.lineTo(midX + neckW - 2, colUpperY);
      ctx.bezierCurveTo(midX + neckW, colUpperY - 10, midX + 70, colUpperY - 30, midX + 70, colUpperY - bulbHeight);
      
      // Lower glass curves
      ctx.moveTo(midX - 70, colLowerY + bulbHeight);
      ctx.bezierCurveTo(midX - 70, colLowerY + 30, midX - neckW, colLowerY + 10, midX - neckW + 2, colLowerY);
      ctx.lineTo(midX + neckW - 2, colLowerY);
      ctx.bezierCurveTo(midX + neckW, colLowerY + 10, midX + 70, colLowerY + 30, midX + 70, colLowerY + bulbHeight);
      ctx.stroke();

      // Top and bottom plates
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#1e293b'; // wood/metal slate
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.5;

      // Top Plate
      ctx.beginPath();
      ctx.roundRect(midX - 80, colUpperY - bulbHeight - 12, 160, 12, 4);
      ctx.fill();
      ctx.stroke();

      // Bottom Plate
      ctx.beginPath();
      ctx.roundRect(midX - 80, colLowerY + bulbHeight, 160, 12, 4);
      ctx.fill();
      ctx.stroke();

      // Supporting metal brass Pillars
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(midX - 75, colUpperY - bulbHeight);
      ctx.lineTo(midX - 75, colLowerY + bulbHeight);
      ctx.moveTo(midX + 75, colUpperY - bulbHeight);
      ctx.lineTo(midX + 75, colLowerY + bulbHeight);
      ctx.stroke();

      // Restore shadow defaults for sand painting
      ctx.restore();

      // --- UPPER BULB SAND ---
      const topFillHeight = topLevelRef.current * bulbHeight * 0.8;
      if (topFillHeight > 1) {
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        // Base flat top level
        const topY = colUpperY - topFillHeight;
        ctx.moveTo(midX - 60 * topLevelRef.current, topY);
        ctx.lineTo(midX + 60 * topLevelRef.current, topY);
        // Curve of the funnel
        ctx.bezierCurveTo(
          midX + 40 * topLevelRef.current, colUpperY - 5, 
          midX + neckW, colUpperY - 2, 
          midX + 1, colUpperY
        );
        ctx.lineTo(midX - 1, colUpperY);
        ctx.bezierCurveTo(
          midX - neckW, colUpperY - 2, 
          midX - 40 * topLevelRef.current, colUpperY - 5, 
          midX - 60 * topLevelRef.current, topY
        );
        ctx.fill();
      }

      // --- SAND FALLING stream particles ---
      if (isActive && topLevelRef.current > 0.01) {
        // Produce new grains from neck
        if (Math.random() < 0.6) {
          particlesRef.current.push({
            x: midX + (Math.random() * 4 - 2),
            y: colUpperY,
            vy: 2 + Math.random() * 3,
            vx: Math.random() * 0.8 - 0.4,
            size: 1.5 + Math.random() * 1.5
          });
        }
      }

      // Draw and update active particles
      ctx.fillStyle = accentColor;
      particlesRef.current = particlesRef.current.filter((p) => {
        p.y += p.vy;
        p.x += p.vx;
        // Accelerate due to gravity
        p.vy += 0.15;

        // Draw particle grain
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        // Check if particle hits the bottom pile
        const pileY = colLowerY + bulbHeight - bottomPileRef.current;
        if (p.y >= pileY) {
          return false; // delete particle, absorbed by pile
        }
        return true; // keep particle
      });

      // --- BOTTOM BULB PILE ---
      if (bottomPileRef.current > 1) {
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        const bottomY = colLowerY + bulbHeight;
        
        ctx.moveTo(midX - 68, bottomY);
        // Symmetrical curve simulating a physical pile/cone
        ctx.quadraticCurveTo(
          midX, bottomY - bottomPileRef.current * 1.6,
          midX + 68, bottomY
        );
        ctx.closePath();
        ctx.fill();

        // Draw sand texture sparkles inside the bottom bulb
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.35;
        for (let i = 0; i < 6; i++) {
          const sx = midX + (Math.random() * 60 - 30);
          const sy = bottomY - Math.random() * bottomPileRef.current * 0.8;
          ctx.fillRect(sx, sy, 1.5, 1.5);
        }
        ctx.globalAlpha = 1.0;
      }

      // Render decorative tick of timer status text below glass
      ctx.font = '700 8.5px monospace';
      ctx.fillStyle = '#A6B0D3';
      ctx.textAlign = 'center';
      const statusText = isActive ? 'GRAVITY ENGINE PASSING' : 'SAND CHRONO LOCKED';
      ctx.fillText(statusText, midX, colLowerY + bulbHeight + 25);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [dimensions, isActive, accentColor, glowColor]);

  return (
    <div ref={containerRef} className="w-full h-full flex items-center justify-center min-h-[300px]">
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="block bg-transparent"
        style={{ width: dimensions.width, height: dimensions.height }}
      />
    </div>
  );
}
