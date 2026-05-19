/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useClock } from '../../context/ClockContext';
import { ClockDirection, ClockMode } from '../../types';
import { Shield, RotateCw, Settings } from 'lucide-react';

export default function GrandmasterSteel() {
  const { preferences, currentTime, direction, currentMode, stopwatchMs, timerRemainingMs, pomodoroRemainingMs, pomodoroTotalMs, timerTotalMs } = useClock();
  const [isFlipped, setIsFlipped] = useState(false);
  const [dialColor, setDialColor] = useState<'salmon' | 'ebony'>('ebony');

  // Destructure custom preferences safely
  const {
    accentColor = '#39A0FF',
    glowLevel = 'laser',
    shadowDepth = 'luxury-3d',
    backlightColor = '#FF3FB4',
    metalFinish = 'brushed-steel',
    dialNumbersType = 'arabic',
  } = preferences || {};

  const romArray = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const getNumText = (val: number) => {
    if (dialNumbersType === 'roman') return romArray[val - 1];
    if (dialNumbersType === 'minimal-dots') {
      if (val % 3 === 0) return '✦';
      return '•';
    }
    return val.toString();
  };

  const getCaseFinishClass = () => {
    switch (metalFinish) {
      case 'forged-carbon':
        return 'from-neutral-800 via-neutral-950 to-neutral-800 border-neutral-700/80';
      case 'rose-gold':
        return 'from-[#dfa08b] via-[#b26a57] to-[#804231] border-[#dfa08b]/40';
      case 'neon-circuit':
        return 'from-zinc-900 via-stone-950 to-neutral-900 border-green-500/20';
      case 'brushed-steel':
      default:
        return 'from-stone-800 via-stone-900 to-stone-500 border-stone-700/60';
    }
  };

  const getBezelGradientClass = () => {
    switch (metalFinish) {
      case 'forged-carbon':
        return 'from-neutral-700 via-neutral-900 to-neutral-700';
      case 'rose-gold':
        return 'from-[#ffd0c0] via-[#c27c69] to-[#8d4a3b]';
      case 'neon-circuit':
        return 'from-zinc-800 via-zinc-950 to-zinc-900';
      case 'brushed-steel':
      default:
        return 'from-stone-400 via-stone-800 to-stone-400';
    }
  };

  const getGlowShadowStyle = () => {
    if (glowLevel === 'none') return {};
    let size = '10px';
    if (glowLevel === 'soft') size = '5px';
    if (glowLevel === 'laser') size = '15px';
    if (glowLevel === 'pulsing') size = '22px';
    return {
      filter: `drop-shadow(0 0 ${size} ${accentColor}80)`,
      animation: glowLevel === 'pulsing' ? 'pulse 2s infinite alternate' : 'none'
    };
  };

  // Compute angles for watch hands
  const getAngles = () => {
    let hours = currentTime.getHours();
    let minutes = currentTime.getMinutes();
    let seconds = currentTime.getSeconds();
    let ms = currentTime.getMilliseconds();

    // If stopwatch is active, split/mode hands represent stopwatch instead!
    if (currentMode === ClockMode.STOPWATCH) {
      const stopwatchSec = (stopwatchMs / 1000) % 60;
      const stopwatchMin = (stopwatchMs / 60000) % 60;
      const stopwatchHours = (stopwatchMs / 3600000) % 12;
      const stopwatchMsFrac = stopwatchMs % 1000;

      return {
        secAngle: (stopwatchSec * 6) + (stopwatchMsFrac * 0.006),
        minAngle: (stopwatchMin * 6) + (stopwatchSec * 0.1),
        hourAngle: (stopwatchHours * 30) + (stopwatchMin * 0.5),
        isReverse: direction === ClockDirection.REVERSE
      };
    }

    if (currentMode === ClockMode.TIMER) {
      const completionFrac = timerTotalMs > 0 ? timerRemainingMs / timerTotalMs : 0;
      const secAngle = completionFrac * 360;
      return {
        secAngle: secAngle,
        minAngle: completionFrac * 360 / 12,
        hourAngle: completionFrac * 30,
        isReverse: true
      };
    }

    if (currentMode === ClockMode.POMODORO) {
      const compFrac = pomodoroTotalMs > 0 ? pomodoroRemainingMs / pomodoroTotalMs : 0;
      return {
        secAngle: compFrac * 360,
        minAngle: compFrac * 360 / 12,
        hourAngle: compFrac * 30,
        isReverse: true
      };
    }

    // Standard clock
    const isReverse = direction === ClockDirection.REVERSE;
    const baseSecAngle = (seconds * 6) + (ms * 0.006);
    const baseMinAngle = (minutes * 6) + (seconds * 0.1);
    const baseHourAngle = ((hours % 12) * 30) + (minutes * 0.5);

    return {
      secAngle: isReverse ? 360 - baseSecAngle : baseSecAngle,
      minAngle: isReverse ? 360 - baseMinAngle : baseMinAngle,
      hourAngle: isReverse ? 360 - baseHourAngle : baseHourAngle,
      isReverse
    };
  };

  const { secAngle, minAngle, hourAngle, isReverse } = getAngles();

  // Subtle drag simulation rotation for background rotor trigger
  const [rotorAngle, setRotorAngle] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const angle = (e.clientX + e.clientY) % 360;
    setRotorAngle(angle);
  };

  return (
    <div 
      className="flex flex-col items-center justify-center p-4 md:p-8 w-full max-w-4xl mx-auto select-none"
      onMouseMove={handleMouseMove}
    >
      {/* Upper Layout Controls */}
      <div className="flex flex-wrap items-center justify-between w-full max-w-md bg-[#0B1024] border border-mp-blue/15 rounded-full px-4 py-2 mb-8 shadow-2xl backdrop-blur-md">
        <div className="flex items-center space-x-1.5">
          <span className="text-[10px] tracking-[0.2em] uppercase text-mp-muted font-semibold pl-1">DIAL PLATE:</span>
          <button 
            id="salmon-plate-btn"
            onClick={() => setDialColor('salmon')}
            className={`w-4 h-4 rounded-full border border-stone-600 transition-all cursor-pointer ${dialColor === 'salmon' ? 'bg-[#ff9e80] scale-125 shadow-lg' : 'bg-[#e07a5f] hover:scale-110'}`}
          />
          <button 
            id="ebony-plate-btn"
            onClick={() => setDialColor('ebony')}
            className={`w-4 h-4 rounded-full border border-mp-blue/45 transition-all cursor-pointer ${dialColor === 'ebony' ? 'bg-[#050816] scale-125 shadow-lg shadow-glow-blue/20' : 'bg-stone-800 hover:scale-110'}`}
          />
        </div>

        <div className="flex items-center space-x-3">
          <button 
            id="flip-watch-btn"
            onClick={() => setIsFlipped(!isFlipped)}
            className="flex items-center space-x-1.5 text-[10px] text-mp-blue font-bold uppercase tracking-wider bg-mp-blue/10 hover:bg-mp-blue/20 px-3 py-1 rounded-full border border-mp-blue/30 transition-all active:scale-95 cursor-pointer"
          >
            <RotateCw className="w-3 h-3 animate-spin-slow text-mp-fuchsia" />
            <span>Voltear Reloj (Giro)</span>
          </button>
        </div>
      </div>

      {/* Luxury Watch Model Wrapper */}
      <div className="relative group w-[340px] h-[340px] md:w-[400px] md:h-[400px] flex items-center justify-center">
        {/* Shadow Drop Pod */}
        <div className="absolute inset-0 rounded-full bg-black/60 filter blur-2xl transform translate-y-6 scale-95 opacity-80 pointer-events-none" />

        {/* 3D Flip Container */}
        <div 
          className="relative w-full h-full transition-transform duration-1000 transform-style-3d cursor-pointer"
          style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
          onClick={() => setIsFlipped(!isFlipped)}
        >
          
          {/* ======================================= */}
          {/* FRONT SIDE (DIAL FACE)                  */}
          {/* ======================================= */}
          <div 
            style={{
              boxShadow: backlightColor !== '#000000' && backlightColor !== 'transparent' && glowLevel !== 'none'
                ? `0 0 35px ${backlightColor}50, inset 0 0 15px ${backlightColor}20` 
                : 'none'
            }}
            className={`absolute inset-0 w-full h-full rounded-full backface-hidden flex items-center justify-center border-4 shadow-[inset_0_4px_24px_rgba(255,255,255,0.15)] bg-gradient-to-tr ${getCaseFinishClass()}`}
          >
            {/* outer luxury bezel rim */}
            <div className={`absolute inset-[3px] rounded-full border border-stone-600/40 bg-gradient-to-tr shadow-[inset_0_4px_10px_rgba(0,0,0,0.8)] ${getBezelGradientClass()}`} />
            
            {/* Inner salmon/ebony dial plate */}
            <div 
              className={`absolute inset-[15px] rounded-full transition-all duration-700 shadow-[inset_0_2px_12px_rgba(0,0,0,0.6)] ${
                dialColor === 'salmon'
                  ? 'bg-gradient-to-br from-[#efa48b] via-[#e28468] to-[#c7654a]'
                  : 'bg-gradient-to-br from-[#0B1024] via-[#050816] to-[#010206]'
              }`}
            >
              {/* Sunburst effect */}
              <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.4))] mix-blend-overlay" />
              
              {/* Premium Fine Print details */}
              <div className="absolute top-[26%] left-0 right-0 text-center flex flex-col items-center px-4">
                <span className={`text-[10px] font-black tracking-[0.25em] ${dialColor === 'salmon' ? 'text-stone-900' : 'text-mp-blue'} font-sans`}>
                  M&P
                </span>
                <span className={`text-[6.5px] tracking-[0.05em] font-semibold ${dialColor === 'salmon' ? 'text-stone-800/90' : 'text-mp-muted'} mt-1 max-w-[120px] leading-tight`}>
                  Creamos el futuro del marketing.
                </span>
              </div>

              {/* Reverse notation signifier */}
              {isReverse && (
                <div className="absolute top-[38%] left-0 right-0 text-center">
                  <span className={`text-[6px] tracking-[0.2em] uppercase font-bold px-1.5 py-0.5 rounded border ${
                    dialColor === 'salmon' ? 'bg-stone-900/10 border-stone-800/30 text-stone-800' : 'bg-mp-fuchsia/20 border-mp-fuchsia/40 text-mp-fuchsia'
                  }`}>
                    REVERSO GIRO
                  </span>
                </div>
              )}

              {/* Sub-Seconds and subdial chronometer */}
              <div className={`absolute bottom-[20%] left-1/2 -translate-x-1/2 w-20 h-20 rounded-full border ${
                dialColor === 'salmon' ? 'border-stone-800/30 text-stone-900' : 'border-mp-blue/20 text-mp-text'
              } flex flex-col items-center justify-center`}>
                <div className="absolute inset-0 rounded-full opacity-10 bg-[conic-gradient(from_0deg,#fff,#aaa,#fff)]" />
                <span className="text-[6px] font-sans font-bold uppercase tracking-wider mb-0.5 text-mp-muted">CHRONO</span>
                {/* Visual sub-second ticking hand linked to active stopwatch when in stopwatch mode */}
                <div 
                  className={`w-0.5 h-7 origin-bottom rounded-full ${dialColor === 'salmon' ? 'bg-stone-900' : 'bg-mp-fuchsia'}`}
                  style={{ 
                    transform: `rotate(${
                      isReverse 
                        ? 360 - (((currentMode === ClockMode.STOPWATCH ? stopwatchMs : currentTime.getMilliseconds()) % 1000) * 0.36) 
                        : (((currentMode === ClockMode.STOPWATCH ? stopwatchMs : currentTime.getMilliseconds()) % 1000) * 0.36)
                    }deg) translateY(-2px)` 
                  }}
                />
              </div>

              {/* Date Wheel display at 3 o'clock */}
              <div className={`absolute right-[22%] top-1/2 -translate-y-1/2 w-7 h-5 flex items-center justify-center font-mono font-bold text-[8px] rounded border ${
                dialColor === 'salmon' 
                  ? 'bg-amber-50/50 border-stone-800/30 text-stone-900' 
                  : 'bg-mp-bg border-mp-blue/25 text-mp-text'
              }`}>
                {currentTime.getDate()}
              </div>

              {/* Hour Numbers around clock */}
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => {
                const finalNum = isReverse ? (12 - num || 12) : num;
                const angle = (num * 30) * (Math.PI / 180);
                const radius = 33; // percentage radius closer to center
                const x = 50 + radius * Math.sin(angle);
                const y = 50 - radius * Math.cos(angle);

                return (
                  <div
                    key={num}
                    className="absolute text-[11px] font-bold font-sans flex items-center justify-center text-center transition-all"
                    style={{
                      left: `${x}%`,
                      top: `${y}%`,
                      transform: 'translate(-50%, -50%)',
                      color: dialColor === 'salmon' 
                        ? '#1c1917' 
                        : finalNum % 3 === 0 ? accentColor : '#A6B0D3',
                      textShadow: dialColor !== 'salmon' && (finalNum % 3 === 0) && glowLevel !== 'none'
                        ? `0 0 6px ${accentColor}`
                        : 'none'
                    }}
                  >
                    {getNumText(finalNum)}
                  </div>
                );
              })}

              {/* Fine tick markers (seconds) */}
              {Array.from({ length: 60 }).map((_, i) => {
                if (i % 5 === 0) return null;
                const rot = i * 6;
                return (
                  <div
                    key={i}
                    className="absolute w-[1px] opacity-60 origin-bottom"
                    style={{
                      left: '50%',
                      top: '15px',
                      height: '4px',
                      transform: `translateX(-50%) rotate(${rot}deg)`,
                      transformOrigin: 'bottom center',
                      marginTop: '-2px',
                      backgroundColor: dialColor === 'salmon' ? '#1c1917' : '#39A0FF'
                    }}
                  />
                );
              })}

              {/* ======================= */}
              {/* HANDS ASSEMBLY          */}
              {/* ======================= */}

              {/* Hour Hand */}
              <div 
                className="absolute inset-0 pointer-events-none flex items-center justify-center"
                style={{ transform: `rotate(${hourAngle}deg)` }}
              >
                <div 
                  style={{
                    backgroundColor: dialColor === 'salmon' ? '#1c1917' : accentColor,
                    boxShadow: dialColor !== 'salmon' && glowLevel !== 'none' ? `0 0 10px ${accentColor}` : 'none'
                  }}
                  className="w-1.5 h-[55px] rounded-full relative -top-[23px] shadow-md"
                >
                  <div className="absolute top-1 left-1/2 -translate-x-1/2 w-0.5 h-3 bg-mp-fuchsia rounded-full" />
                </div>
              </div>

              {/* Minute Hand */}
              <div 
                className="absolute inset-0 pointer-events-none flex items-center justify-center"
                style={{ transform: `rotate(${minAngle}deg)` }}
              >
                <div 
                  style={{
                    backgroundColor: dialColor === 'salmon' ? '#292524' : accentColor,
                    boxShadow: dialColor !== 'salmon' && glowLevel !== 'none' ? `0 0 10px ${accentColor}` : 'none'
                  }}
                  className="w-1 h-[80px] rounded-full relative -top-[35px] shadow-md"
                >
                  <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-px h-6 bg-mp-fuchsia rounded-full" />
                </div>
              </div>

              {/* Second Hand */}
              <div 
                className="absolute inset-0 pointer-events-none flex items-center justify-center"
                style={{ transform: `rotate(${secAngle}deg)` }}
              >
                <div className={`w-0.5 h-[98px] relative -top-[42px] rounded-full ${
                  dialColor === 'salmon' ? 'bg-mp-fuchsia' : 'bg-mp-fuchsia'
                }`} />
                <div className={`absolute w-1.5 h-1.5 rounded-full border -top-[45px] ${
                  dialColor === 'salmon' ? 'bg-mp-fuchsia border-stone-800' : 'bg-mp-fuchsia border-black'
                }`} />
              </div>

              {/* Center Gear cap jewel */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-gradient-to-r from-mp-blue via-[#FF3FB4] to-mp-blue shadow-md border border-stone-700/50 flex items-center justify-center z-25">
                <div className="w-1.5 h-1.5 rounded-full bg-red-600 shadow-[inset_0_0_2px_#000]" />
              </div>

            </div>
          </div>

          {/* ======================================= */}
          {/* BACK SIDE (SWISS AUTOMATIC MOVEMENT)    */}
          {/* ======================================= */}
          <div 
            className="absolute inset-0 w-full h-full rounded-full backface-hidden flex items-center justify-center border-4 border-stone-700 bg-gradient-to-tr from-stone-800 via-stone-950 to-stone-900 shadow-[inset_0_4px_24px_rgba(255,255,255,0.15)] overflow-hidden"
            style={{ transform: 'rotateY(180deg)' }}
          >
            {/* outer luxury bevel */}
            <div className="absolute inset-[3px] rounded-full bg-gradient-to-tr from-stone-600 via-[#0B1024] to-stone-500 border border-stone-700 shadow-inner" />

            {/* Simulated mechanical movement glass chamber */}
            <div className="absolute inset-[10px] rounded-full bg-gradient-to-br from-mp-bg via-mp-card to-mp-bg border border-mp-blue/15 flex items-center justify-center p-4">
              
              <div className="absolute inset-2 rounded-full border border-mp-blue/10 opacity-20 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.15),transparent)] animate-pulse" />
              
              {/* Moving gears */}
              <div className="absolute w-24 h-24 rounded-full border-4 border-mp-fuchsia/30 border-dashed animate-spin-slow" />
              <div className="absolute right-10 top-10 w-16 h-16 rounded-full border-2 border-mp-blue/30 border-dotted animate-spin" style={{ animationDirection: 'reverse', animationDuration: '4s' }} />
              <div className="absolute left-10 bottom-12 w-20 h-20 rounded-full border border-mp-fuchsia/20 border-dashed animate-spin" style={{ animationDuration: '10s' }} />

              {/* Dynamic oscillating rotor weight */}
              <div 
                className="absolute inset-6 rounded-full border-t-[14px] border-mp-blue/80 border-r-[10px] border-r-transparent border-l-[10px] border-l-transparent transition-transform duration-500 ease-out z-10"
                style={{ transform: `rotate(${rotorAngle + (currentTime.getSeconds() * 6)}deg)` }}
              >
                <div className="text-[6px] text-white font-bold tracking-[0.25em] text-center -translate-y-3.5 uppercase">
                  ROTOR AUTOMATIQUE
                </div>
              </div>

              {/* Synthetic rubies */}
              <div className="absolute top-[35%] left-[30%] w-2 h-2 rounded-full bg-red-600 shadow-glow animate-pulse" />
              <div className="absolute bottom-[40%] right-[32%] w-2.5 h-2.5 rounded-full bg-red-600 shadow-glow animate-pulse" />
              <div className="absolute bottom-[25%] left-[45%] w-1.5 h-1.5 rounded-full bg-red-600 shadow-glow" />

              {/* Escapement wheel */}
              <div className="absolute top-[52%] left-[55%] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                <div className="w-14 h-14 rounded-full border-2 border-mp-fuchsia relative animate-ping duration-1000">
                  <div className="absolute top-1/2 left-0 w-full h-0.5 bg-mp-fuchsia/50" />
                  <div className="absolute left-1/2 top-0 h-full w-0.5 bg-mp-fuchsia/50" />
                </div>
              </div>

              {/* Text engravings */}
              <div className="absolute bottom-[16%] text-center leading-none z-20">
                <span className="text-[6px] tracking-widest text-mp-blue block uppercase font-bold">
                  SWISS MOVEMENT • CALIBRE 4020
                </span>
                <span className="text-[5px] tracking-widest text-[#A6B0D3] block mt-1">
                  TWENTY-EIGHT (28) JEWELS • M&P EXCLUSIVE
                </span>
              </div>

              {/* Center core bearing */}
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-stone-700 via-[#0B1024] to-stone-500 border-2 border-stone-600 flex items-center justify-center shadow-lg z-20">
                <div className="w-3 h-3 rounded-full bg-mp-fuchsia" />
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Luxury Spec Plate */}
      <div className="mt-8 text-center text-mp-muted max-w-sm">
        <div className="flex items-center justify-center space-x-1 px-3 py-1 bg-mp-blue/10 border border-mp-blue/30 rounded-full w-fit mx-auto mb-3">
          <Shield className="w-3 h-3 text-mp-blue" />
          <span className="text-[9px] tracking-widest text-mp-text uppercase font-bold">M&P Chronographe Certifié</span>
        </div>
        <p className="text-xs italic leading-relaxed text-mp-muted px-4">
          &quot;Un tributo al acero pulido y la tradición alpina suiza. Gira la corona interactiva o haz clic en &apos;Voltear&apos; para inspeccionar el rotor y calibre automático.&quot;
        </p>
      </div>
    </div>
  );
}
