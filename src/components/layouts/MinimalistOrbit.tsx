/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useClock } from '../../context/ClockContext';
import { ClockDirection, ClockMode } from '../../types';
import { Focus, EyeOff } from 'lucide-react';

export default function MinimalistOrbit() {
  const { currentTime, currentMode, stopwatchMs, timerRemainingMs, timerTotalMs, direction } = useClock();

  // Determine ring fill percentages [Hours, Minutes, Seconds]
  const getFills = () => {
    if (currentMode === ClockMode.STOPWATCH) {
      if (stopwatchMs === 0) return [1, 1, 1];
      
      const secondsFrac = (stopwatchMs / 1000) % 60;
      const minutesFrac = (stopwatchMs / 60000) % 60;
      const hoursFrac = (stopwatchMs / 3600000) % 12;

      return [
        Math.max(0, 1 - (hoursFrac / 12)),
        Math.max(0, 1 - (minutesFrac / 60)),
        Math.max(0, 1 - (secondsFrac / 60))
      ];
    }

    if (currentMode === ClockMode.TIMER) {
      const completionFrac = timerTotalMs > 0 ? timerRemainingMs / timerTotalMs : 0;
      return [
        completionFrac,
        completionFrac,
        (timerRemainingMs % 60000) / 60000
      ];
    }

    const hours = currentTime.getHours();
    const minutes = currentTime.getMinutes();
    const seconds = currentTime.getSeconds();
    const ms = currentTime.getMilliseconds();

    const secondsPercent = (seconds + ms / 1000) / 60;
    const minutesPercent = (minutes + secondsPercent) / 60;
    const hoursPercent = ((hours % 12) + minutesPercent) / 12;

    return [hoursPercent, minutesPercent, secondsPercent];
  };

  const [hourFill, minFill, secFill] = getFills();

  const rHour = 120;
  const rMin = 90;
  const rSec = 60;

  const cHour = 2 * Math.PI * rHour;
  const cMin = 2 * Math.PI * rMin;
  const cSec = 2 * Math.PI * rSec;

  const isReverse = direction === ClockDirection.REVERSE;

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-8 w-full max-w-4xl mx-auto select-none">
      {/* Decorative top badge */}
      <div className="flex items-center space-x-2 px-3 py-1 bg-[#0B1024] border border-mp-blue/15 rounded-full mb-8 shadow-md">
        <Focus className="w-3.5 h-3.5 text-mp-fuchsia animate-pulse" />
        <span className="text-[10px] tracking-[0.25em] text-mp-text font-bold uppercase pl-1">
          {currentMode === ClockMode.STOPWATCH ? 'CRONÓGRAFO REVERSO' : 'GEOMETRÍA MINIMALISTA'}
        </span>
      </div>

      {/* Orbit Clock Stage */}
      <div className="relative w-[340px] h-[340px] md:w-[380px] md:h-[380px] flex items-center justify-center rounded-full bg-[#0B1024] border border-mp-blue/15 p-2 shadow-2xl shadow-glow-blue/10">
        <div className="absolute inset-[15px] rounded-full bg-gradient-to-tr from-[#050816] via-[#0B1024]/40 to-[#050816] border border-mp-blue/10 flex items-center justify-center p-4">
          
          {/* Subtle celestial crosshairs */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
            <div className="w-full h-px bg-mp-blue" />
            <div className="h-full w-px bg-mp-blue" />
          </div>

          <svg className="w-full h-full transform -rotate-90">
            <defs>
              <linearGradient id="gradient-hour" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF3FB4" />
                <stop offset="100%" stopColor="#bb2483" />
              </linearGradient>
              <linearGradient id="gradient-min" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#39A0FF" />
                <stop offset="100%" stopColor="#1e5fa0" />
              </linearGradient>
              <linearGradient id="gradient-sec" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF3FB4" />
                <stop offset="100%" stopColor="#39A0FF" />
              </linearGradient>
            </defs>

            {/* OUTER ORBIT: HOURS */}
            <circle
              cx="50%"
              cy="50%"
              r={rHour}
              className="fill-none stroke-mp-blue/5"
              strokeWidth="4"
              opacity="0.6"
            />
            <circle
              cx="50%"
              cy="50%"
              r={rHour}
              className="fill-none transition-all duration-300"
              stroke="url(#gradient-hour)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={cHour}
              strokeDashoffset={(cHour - cHour * hourFill).toString()}
              style={{
                transformOrigin: 'center',
                transform: isReverse ? 'scaleX(-1) rotate(180deg)' : 'none'
              }}
            />

            {/* MIDDLE ORBIT: MINUTES */}
            <circle
              cx="50%"
              cy="50%"
              r={rMin}
              className="fill-none stroke-mp-blue/5"
              strokeWidth="4"
              opacity="0.6"
            />
            <circle
              cx="50%"
              cy="50%"
              r={rMin}
              className="fill-none transition-all duration-300"
              stroke="url(#gradient-min)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={cMin}
              strokeDashoffset={(cMin - cMin * minFill).toString()}
              style={{
                transformOrigin: 'center',
                transform: isReverse ? 'scaleX(-1) rotate(180deg)' : 'none'
              }}
            />

            {/* INNER ORBIT: SECONDS */}
            <circle
              cx="50%"
              cy="50%"
              r={rSec}
              className="fill-none stroke-mp-blue/5"
              strokeWidth="4"
              opacity="0.6"
            />
            <circle
              cx="50%"
              cy="50%"
              r={rSec}
              className="fill-none transition-all duration-100"
              stroke="url(#gradient-sec)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={cSec}
              strokeDashoffset={(cSec - cSec * secFill).toString()}
              style={{
                transformOrigin: 'center',
                transform: isReverse ? 'scaleX(-1) rotate(180deg)' : 'none'
              }}
            />
          </svg>

          {/* Core Sphere in Center */}
          <div className="absolute w-20 h-20 rounded-full bg-[#050816] border border-mp-blue/15 shadow-[inset_0_2px_10px_rgba(0,0,0,0.9)] flex flex-col items-center justify-center text-center p-1.5 overflow-hidden">
            <span className="text-[9px] font-black text-white tracking-widest">M&P</span>
            <span className="text-[5px] text-mp-muted leading-tight mt-1 max-w-[64px]">
              Creamos el futuro del marketing.
            </span>
          </div>

        </div>
      </div>

      {/* Description Spec info card */}
      <div className="mt-8 text-center text-mp-muted max-w-sm">
        <div className="flex items-center justify-center space-x-1 px-3 py-1 bg-mp-blue/10 border border-mp-blue/30 rounded-full w-fit mx-auto mb-3">
          <EyeOff className="w-3 h-3 text-mp-muted" />
          <span className="text-[9px] tracking-widest text-mp-text uppercase font-semibold">Giro Orbital Puro - Minimal</span>
        </div>
        <p className="text-xs leading-relaxed text-mp-muted px-4">
          &quot;Limpieza conceptual absoluta. Tres anillos concéntricos flotan en silencio. Al iniciar el cronómetro, la energía se vacía dando inicio a la cuenta regresiva analógica.&quot;
        </p>
      </div>
    </div>
  );
}
