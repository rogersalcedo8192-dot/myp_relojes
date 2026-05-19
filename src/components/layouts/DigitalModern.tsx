/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useClock } from '../../context/ClockContext';
import { ClockDirection, ClockMode, PomodoroPhase } from '../../types';
import { Cpu, Hourglass, Zap, ShieldAlert, Award } from 'lucide-react';

export default function DigitalModern() {
  const { 
    currentTime, 
    direction, 
    currentMode, 
    stopwatchMs, 
    timerRemainingMs, 
    pomodoroRemainingMs, 
    pomodoroTotalMs, 
    timerTotalMs,
    pomodoroPhase,
    preferences
  } = useClock();

  // Load user customizations
  const {
    accentColor = '#39A0FF',
    glowLevel = 'laser',
    shadowDepth = 'luxury-3d',
    backlightColor = '#FF3FB4',
    metalFinish = 'brushed-steel',
  } = preferences;

  // Format helper for elapsed stopwatch/timer
  const formatDigitalTime = (msTotal: number) => {
    const totalSecs = Math.floor(msTotal / 1000);
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    const decs = Math.floor((msTotal % 1000) / 10); // centiseconds

    const hrStr = hrs > 0 ? hrs.toString().padStart(2, '0') + ':' : '';
    const minStr = mins.toString().padStart(2, '0');
    const secStr = secs.toString().padStart(2, '0');
    const decStr = decs.toString().padStart(2, '0');

    return { hrStr, minStr, secStr, decStr };
  };

  const isReverse = direction === ClockDirection.REVERSE;

  // Build reactive inline styles for glow / shadows / backlight
  const getGlowStyle = (isText = true) => {
    let blurSize = '8px';
    if (glowLevel === 'none') return {};
    if (glowLevel === 'soft') blurSize = '4px';
    if (glowLevel === 'laser') blurSize = '12px';
    if (glowLevel === 'pulsing') blurSize = '18px';

    if (isText) {
      return {
        color: accentColor,
        textShadow: `0 0 ${blurSize} ${accentColor}, 0 0 calc(${blurSize} * 1.5) ${accentColor}80`,
        animation: glowLevel === 'pulsing' ? 'pulse 2s infinite alternate' : 'none'
      };
    } else {
      return {
        borderColor: accentColor,
        boxShadow: `0 0 ${blurSize} ${accentColor}40, inset 0 0 ${blurSize} ${accentColor}20`,
        animation: glowLevel === 'pulsing' ? 'pulse 2s infinite alternate' : 'none'
      };
    }
  };

  // Shadow classes
  const getShadowClass = () => {
    if (shadowDepth === 'none') return '';
    if (shadowDepth === 'subtle') return 'shadow-md shadow-black/40';
    return 'shadow-2xl shadow-black/90 border-t-white/10 border-l-white/10 border-b-black/40 border-r-black/40';
  };

  // Backlight LED leak glow
  const getBacklightStyle = () => {
    if (glowLevel === 'none') return {};
    let intensity = '30px';
    if (glowLevel === 'soft') intensity = '14px';
    if (glowLevel === 'laser') intensity = '45px';
    if (glowLevel === 'pulsing') intensity = '60px';

    return {
      boxShadow: `0 0 ${intensity} ${backlightColor}35`,
      border: `1px solid ${backlightColor}15`
    };
  };

  // Metallic bezel case finish gradients
  const getCaseFinishClass = () => {
    switch (metalFinish) {
      case 'forged-carbon':
        return 'bg-gradient-to-br from-neutral-800 via-neutral-950 to-neutral-800 border-neutral-700 text-stone-300';
      case 'rose-gold':
        return 'bg-gradient-to-br from-[#dfa08b] via-[#b26a57] to-[#804231] border-[#dfa08b]/40 text-rose-100';
      case 'neon-circuit':
        return 'bg-[#030712] border-green-500/20 text-[#00ff66] bg-grid-lines';
      case 'brushed-steel':
      default:
        return 'bg-gradient-to-br from-zinc-700 via-zinc-900 to-zinc-800 border-zinc-600 text-slate-100';
    }
  };

  // Render core digits matching selected display preferences
  const renderDigitalDisplayContent = () => {
    if (currentMode === ClockMode.STOPWATCH) {
      const { hrStr, minStr, secStr, decStr } = formatDigitalTime(stopwatchMs);
      return (
        <div className="flex flex-col items-center">
          <span className="text-[10px] tracking-[0.25em] text-[#FF3FB4] uppercase font-bold animate-pulse mb-1 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 inline text-mp-fuchsia" /> CHRONO METRIC
          </span>
          <div className="flex items-baseline space-x-1 tabular-nums">
            <span className="text-4xl md:text-5xl font-black font-mono tracking-tight" style={getGlowStyle(true)}>
              {hrStr}{minStr}:{secStr}
            </span>
            <span className="text-2xl font-bold opacity-60 font-mono text-mp-fuchsia">
              .{decStr}
            </span>
          </div>
          <span className="text-[8px] text-zinc-500 uppercase tracking-widest mt-1">
            CRONÓGRAFO ACTIVO • 1/100S
          </span>
        </div>
      );
    }

    if (currentMode === ClockMode.TIMER) {
      const { hrStr, minStr, secStr, decStr } = formatDigitalTime(timerRemainingMs);
      const completionFrac = timerTotalMs > 0 ? timerRemainingMs / timerTotalMs : 0;
      return (
        <div className="flex flex-col items-center w-full">
          <span className="text-[10px] tracking-[0.25em] text-cyan-400 uppercase font-bold mb-1 flex items-center gap-1">
            <Hourglass className="w-3.5 h-3.5 inline animate-spin-slow" /> RETRO TIMER
          </span>
          <div className="text-4xl md:text-5xl font-black font-mono tracking-tight tabular-nums" style={getGlowStyle(true)}>
            {hrStr}{minStr}:{secStr}
          </div>
          {/* Custom gauge filling */}
          <div className="w-full max-w-[200px] bg-zinc-950 rounded-full h-1.5 mt-3 overflow-hidden border border-white/5">
            <div 
              className="h-full rounded-full transition-all duration-300"
              style={{ 
                width: `${completionFrac * 100}%`,
                backgroundColor: accentColor,
                boxShadow: `0 0 8px ${accentColor}`
              }}
            />
          </div>
        </div>
      );
    }

    if (currentMode === ClockMode.POMODORO) {
      const { hrStr, minStr, secStr } = formatDigitalTime(pomodoroRemainingMs);
      const focusState = pomodoroPhase === PomodoroPhase.FOCUS;
      const completionFrac = pomodoroTotalMs > 0 ? pomodoroRemainingMs / pomodoroTotalMs : 0;
      return (
        <div className="flex flex-col items-center w-full">
          <span className={`text-[9px] tracking-[0.3em] uppercase font-bold mb-1 ${focusState ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
            {focusState ? '► FOCUS ACTIVATED' : '⛺ REST BREAK'}
          </span>
          <div className="text-4xl md:text-5xl font-black font-mono tracking-tight tabular-nums" style={{ color: focusState ? '#FF3FB4' : '#39A0FF', textShadow: focusState ? '0 0 10px #FF3FB4' : '0 0 10px #39A0FF' }}>
            {minStr}:{secStr}
          </div>
          <div className="w-full max-w-[180px] bg-zinc-950 rounded-full h-1 mt-3 overflow-hidden">
            <div 
              className="h-full rounded-full" 
              style={{ 
                width: `${completionFrac * 100}%`,
                backgroundColor: focusState ? '#FF3FB4' : '#39A0FF' 
              }}
            />
          </div>
          <span className="text-[7.5px] text-zinc-500 uppercase tracking-widest mt-1.5 font-bold">
            M&P FOCUS CORE • {Math.round(completionFrac * 100)}% RESTANTE
          </span>
        </div>
      );
    }

    // Standard Clock View with custom styling
    const hours = currentTime.getHours().toString().padStart(2, '0');
    const minutes = currentTime.getMinutes().toString().padStart(2, '0');
    const seconds = currentTime.getSeconds().toString().padStart(2, '0');
    const milliseconds = Math.floor(currentTime.getMilliseconds() / 10).toString().padStart(2, '0');

    return (
      <div className="flex flex-col items-center">
        <span className="text-[9px] tracking-[0.35em] text-zinc-400 uppercase font-black mb-1.5">
          {isReverse ? '◄ REVERSO ENGINE' : '► CHRONOMÈTRE'}
        </span>
        
        <div className="flex items-baseline space-x-1 font-mono">
          <span className="text-4xl md:text-5xl font-black tracking-tighter" style={getGlowStyle(true)}>
            {hours}:{minutes}
          </span>
          <span className="text-2xl font-bold opacity-75 mr-1" style={{ color: accentColor }}>
            :{seconds}
          </span>
          <span className="text-xs font-mono opacity-40 text-mp-muted hidden sm:inline tabular-nums">
            .{milliseconds}
          </span>
        </div>

        <div className="mt-2.5 flex items-center space-x-1 bg-black/40 border border-white/5 py-0.5 px-3 rounded-full text-[8.5px] tracking-wider font-semibold text-zinc-400">
          <Cpu className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
          <span>CYBER RECEPTOR OK</span>
          <span className="text-[7px] text-[#A6B0D3] pl-1">• CAL. 4020_D</span>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-8 w-full max-w-md mx-auto select-none">
      
      {/* Outer Watch Case Bezel representing personalizer finish */}
      <div 
        style={getBacklightStyle()}
        className={`relative w-[340px] h-[340px] md:w-[370px] md:h-[370px] rounded-3xl p-5 border-4 transition-all duration-700 flex flex-col justify-between items-center ${getCaseFinishClass()} ${getShadowClass()}`}
      >
        
        {/* Fine-grain background design details depending on theme */}
        {metalFinish === 'neon-circuit' && (
          <div className="absolute inset-2 border border-green-500/10 rounded-2xl pointer-events-none overflow-hidden opacity-50 bg-[linear-gradient(rgba(0,255,100,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,100,0.05)_1px,transparent_1px)] bg-[size:10px_10px]" />
        )}
        {metalFinish === 'forged-carbon' && (
          <div className="absolute inset-0 opacity-20 pointer-events-none rounded-2xl bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.1),transparent_70%)]" />
        )}

        {/* Brand Stamp top */}
        <div className="w-full flex flex-col items-center text-center pt-2 border-b border-white/5 pb-2">
          <span className="text-[10px] font-black tracking-[0.25em] text-white">M&P</span>
          <span className="text-[6.5px] tracking-wider text-zinc-400 mt-0.5 font-medium">Creamos el futuro del marketing.</span>
        </div>

        {/* Central screen housing */}
        <div 
          style={getGlowStyle(false)}
          className="w-full flex-1 flex flex-col items-center justify-center bg-zinc-950/90 border border-white/5 my-4 rounded-2xl p-4 relative shadow-inner shadow-black/80"
        >
          {/* Subtle horizontal scan lines */}
          <div className="absolute inset-0 bg-scanlines pointer-events-none opacity-20" />
          
          {/* Render digital content */}
          {renderDigitalDisplayContent()}

        </div>

        {/* Lower Calibration Stamp */}
        <div className="w-full flex items-center justify-between text-[7px] tracking-widest text-[#A6B0D3] uppercase border-t border-white/5 pt-2 opacity-80">
          <span>ALARM SYSTEM DEACTIVATED</span>
          <span>SWISS PRECISION</span>
        </div>

      </div>

      {/* Specification Footprint */}
      <div className="mt-6 text-center text-mp-muted max-w-sm">
        <div className="flex items-center justify-center space-x-1.5 px-3 py-1 bg-mp-blue/10 border border-mp-blue/30 rounded-full w-fit mx-auto mb-2 animate-pulse">
          <Award className="w-3.5 h-3.5 text-mp-fuchsia" />
          <span className="text-[9px] tracking-widest text-mp-text uppercase font-bold">DIGITAL LAB SPECIFIED</span>
        </div>
        <p className="text-[11px] leading-relaxed italic text-mp-muted">
          "Un escaparate futurista que abandona las manecillas físicas para dar protagonismo absoluto al silicio, destellos de luz neón y texturas de fibra de carbono o metales preciosos."
        </p>
      </div>

    </div>
  );
}
