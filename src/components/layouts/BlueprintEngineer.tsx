/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useClock } from '../../context/ClockContext';
import { ClockDirection, ClockMode } from '../../types';
import { Ruler, Activity, Settings } from 'lucide-react';

export default function BlueprintEngineer() {
  const { currentTime, currentMode, direction, stopwatchMs, timerRemainingMs, pomodoroRemainingMs } = useClock();

  // Mechanical gears speed multipliers
  const isReverse = direction === ClockDirection.REVERSE;
  const scale = isReverse ? -1 : 1;

  // Base rotation angles for interlocking gears
  const s = currentTime.getSeconds();
  const m = currentTime.getMinutes();
  const h = currentTime.getHours();
  const ms = currentTime.getMilliseconds();

  const secAngle = ((s * 6) + (ms * 0.006)) * scale;
  const minAngle = ((m * 6) + (s * 0.1)) * scale;
  const hourAngle = (((h % 12) * 30) + (m * 0.5)) * scale;

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-8 w-full max-w-4xl mx-auto select-none font-mono">
      {/* Upper drafting metadata badge */}
      <div className="flex items-center space-x-2 px-3 py-1 bg-blue-950/80 border border-blue-400/30 rounded-xl mb-6 shadow-md text-blue-300">
        <Ruler className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
        <span className="text-[10px] tracking-[0.25em] font-bold uppercase pl-1">
          DRAFT SHEETS // LEVEL 04_CALIBRE
        </span>
      </div>

      {/* Blueprint Drawing Tablet */}
      <div className="relative w-[340px] h-[340px] md:w-[380px] md:h-[380px] rounded-2xl overflow-hidden border-2 border-blue-400/40 bg-[#0e3062] shadow-[0_0_25px_rgba(30,144,255,0.2)] flex items-center justify-center">
        {/* Drafting drafting grid paper canvas background */}
        <div className="absolute inset-0 bg-blueprint-grid opacity-25 pointer-events-none" />
        {/* Technical concentric layout lines */}
        <div className="absolute inset-4 rounded-full border border-dashed border-blue-200/20 pointer-events-none" />
        <div className="absolute inset-16 rounded-full border border-blue-200/15 pointer-events-none" />
        <div className="absolute inset-28 rounded-full border border-dashed border-blue-200/10 pointer-events-none" />

        {/* Diagonal architect guides */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
          <div className="w-[120%] h-px bg-white transform rotate-45" />
          <div className="w-[120%] h-px bg-white transform -rotate-45" />
        </div>

        {/* Blueprint engineering metadata lettering block (Corner stamp) */}
        <div className="absolute bottom-3 left-4 text-[7px] text-blue-300/60 leading-normal flex flex-col">
          <span className="font-extrabold text-blue-200 text-[8.5px]">M&P</span>
          <span className="text-blue-200 font-medium tracking-wide">Creamos el futuro del marketing.</span>
          <span>APPROVED: CHIEF ENG MASTER</span>
          <span>SCALE: 1:1.20</span>
        </div>

        <div className="absolute top-4 right-4 text-[7px] text-blue-300/60 text-right leading-normal">
          <span>LAT: 46.2044° N</span>
          <span>LON: 6.1432° E</span>
          <span>GENÈVE LABS</span>
        </div>

        {/* INTERLOCKING GEARS ASSEMBLY */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          
          {/* 1. Large Hour Gear (Center-Left) */}
          <div 
            className="absolute -translate-x-12 -translate-y-8 w-44 h-44 flex items-center justify-center opacity-40 transition-transform duration-500"
            style={{ transform: `rotate(${hourAngle}deg)` }}
          >
            <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-blue-200" strokeWidth="1">
              <circle cx="50" cy="50" r="40" strokeDasharray="3,3" />
              {/* Outer gear teeth teeth */}
              {Array.from({ length: 24 }).map((_, i) => (
                <line 
                  key={i} 
                  x1="50" y1="5" x2="50" y2="12" 
                  transform={`rotate(${i * 15} 50 50)`} 
                  strokeWidth="2.5" 
                />
              ))}
              <circle cx="50" cy="50" r="14" />
              <line x1="50" y1="15" x2="50" y2="85" />
              <line x1="15" y1="50" x2="85" y2="50" />
            </svg>
            <span className="absolute text-[8px] text-blue-200 font-bold tracking-widest uppercase">HOUR_DRV</span>
          </div>

          {/* 2. Medium Minute Gear (Center-Right, Interlock closely) */}
          {/* Note: Interlocking gears must counter-rotate to look mechanically correct! */}
          <div 
            className="absolute translate-x-16 translate-y-12 w-32 h-32 flex items-center justify-center opacity-40 transition-transform duration-500"
            style={{ transform: `rotate(${-minAngle + 7.5}deg)` }} // offset to tooth-mesh correctly
          >
            <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-blue-200" strokeWidth="1">
              <circle cx="50" cy="50" r="38" />
              <circle cx="50" cy="50" r="8" />
              {/* Teeth */}
              {Array.from({ length: 18 }).map((_, i) => (
                <line 
                  key={i} 
                  x1="50" y1="7" x2="50" y2="15" 
                  transform={`rotate(${i * 20} 50 50)`} 
                  strokeWidth="2" 
                />
              ))}
              <line x1="20" y1="20" x2="80" y2="80" />
              <line x1="80" y1="20" x2="20" y2="80" />
            </svg>
            <span className="absolute text-[6px] text-blue-200 font-semibold tracking-wider uppercase">MIN_DRV</span>
          </div>

          {/* 3. Escapement Fast Wheel (Top Center, locking with hour gear) */}
          <div 
            className="absolute translate-y-24 -translate-x-18 w-24 h-24 flex items-center justify-center opacity-50"
            style={{ transform: `rotate(${-secAngle * 1.5}deg)` }} // fast ticks
          >
            <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-blue-200" strokeWidth="1">
              <circle cx="50" cy="50" r="42" strokeWidth="1.5" />
              {Array.from({ length: 12 }).map((_, i) => (
                <path 
                  key={i} 
                  d="M 50 2 L 54 10 L 46 10 Z" 
                  transform={`rotate(${i * 30} 50 50)`} 
                  fill="none" 
                />
              ))}
              <circle cx="50" cy="50" r="6" />
              <line x1="50" y1="0" x2="50" y2="100" />
            </svg>
            <span className="absolute text-[5px] text-blue-200 font-bold uppercase mt-8">ESC_WHL</span>
          </div>

        </div>

        {/* Blueprint Hands Overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          
          {/* 12-Hour technical dial overlay (very fine layout lines) */}
          <div className="relative w-64 h-64 border border-blue-300/30 rounded-full flex items-center justify-center">
            
            {/* Hour markings */}
            {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num, idx) => {
              const numPlacement = isReverse ? (12 - num + 12) % 12 || 12 : num;
              const rot = idx * 30;
              return (
                <div 
                  key={num}
                  className="absolute text-blue-200 font-bold text-[9px] flex flex-col items-center h-full top-0 py-4 transition-all"
                  style={{ transform: `rotate(${rot}deg)` }}
                >
                  <span style={{ transform: `rotate(${-rot}deg)` }}>
                    {numPlacement.toString().padStart(2, '0')}
                  </span>
                </div>
              );
            })}

            {/* Blueprint ruler dial hands */}
            {/* Hour hand */}
            <div 
              className="absolute inset-0 flex items-center justify-center"
              style={{ transform: `rotate(${hourAngle}deg)` }}
            >
              <div className="w-[3px] h-[58px] bg-blue-100 rounded-sm relative -top-[25px] shadow-sm">
                <div className="absolute -top-1 left-12 w-14 h-px border-t border-dashed border-blue-300/70" /> {/* dimension lines */}
                <span className="absolute -top-2 left-14 text-[5px] text-blue-300/80">R_HOUR:58mm</span>
              </div>
            </div>

            {/* Minute hand */}
            <div 
              className="absolute inset-0 flex items-center justify-center"
              style={{ transform: `rotate(${minAngle}deg)` }}
            >
              <div className="w-0.5 h-[85px] bg-blue-100 rounded-sm relative -top-[35px] shadow-sm">
                <div className="absolute -top-1 left-8 w-18 h-px border-t border-dashed border-blue-300/70" /> {/* dimensions */}
                <span className="absolute -top-2 left-10 text-[5px] text-blue-300/80">R_MIN:85mm</span>
              </div>
            </div>

            {/* Seconds hand with draft circle weight */}
            <div 
              className="absolute inset-0 flex items-center justify-center"
              style={{ transform: `rotate(${secAngle}deg)` }}
            >
              <div className="w-[1px] h-[105px] bg-blue-300 relative -top-[45px] shadow-sm">
                <div className="absolute top-[20px] left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border border-blue-200 bg-blue-800/80 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-white rounded-full" />
                </div>
              </div>
            </div>

            {/* Centre anchor point */}
            <div className="absolute w-5 h-5 rounded-full border border-blue-200 bg-white flex items-center justify-center z-20">
              <div className="w-2.5 h-2.5 rounded-full border border-blue-900 bg-blue-300" />
            </div>

          </div>
        </div>
      </div>

      {/* Spec details specs card */}
      <div className="mt-8 text-center text-blue-300 max-w-sm">
        <div className="flex items-center justify-center space-x-1 px-3 py-1 bg-blue-950/40 border border-blue-500/20 rounded-full w-fit mx-auto mb-3">
          <Settings className="w-3 h-3 text-blue-400 rotate-45" />
          <span className="text-[9px] tracking-widest text-blue-300 uppercase font-bold">DIGITAL_GEARWORK_SYNC</span>
        </div>
        <p className="text-xs leading-relaxed text-blue-400 px-4">
          "Un tributo técnico para ingenieros y diseñadores. Esferas transparentes revelan engranajes concéntricos interactuando matemáticamente. Invierte la corona para ver la tracción mecánica en retroceso."
        </p>
      </div>
    </div>
  );
}
