/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useClock } from '../context/ClockContext';
import { ClockDirection, ClockMode, Alarm, WorldTimezone } from '../types';
import HourglassCanvas from './HourglassCanvas';
import { 
  ChevronLeft, 
  ChevronRight, 
  Globe, 
  Timer, 
  Bell, 
  History, 
  Plus, 
  Trash2, 
  Check, 
  Moon, 
  Sliders, 
  Flame,
  LayoutGrid,
  Info
} from 'lucide-react';
import { audioEngine } from '../utils/AudioEngine';

const getLocalDateForOffset = (d: Date, offsetHours: number): Date => {
  const utc = d.getTime() + (d.getTimezoneOffset() * 60000);
  return new Date(utc + (3600000 * offsetHours));
};

export default function LiveChronographViewer() {
  const {
    activeLayout,
    setActiveLayout,
    preferences,
    updatePreferences,
    currentTime,
    timezoneTime,
    direction,
    setDirection,
    currentMode,
    setMode,
    
    // Stopwatch props
    stopwatchActive,
    stopwatchMs,
    laps,
    startStopwatch,
    pauseStopwatch,
    resetStopwatch,
    recordLap,

    // Timer props
    timerActive,
    timerTotalMs,
    timerRemainingMs,
    startTimer,
    pauseTimer,
    resetTimer,
    setTimerDuration,

    // Alarms props
    alarms,
    addAlarm,
    toggleAlarm,
    deleteAlarm,
    updateAlarm,
    triggeredAlarm,
    dismissTriggeredAlarm,

    // World Clock props
    worldTimezones,
    activeWorldTimezoneId,
    setActiveWorldTimezoneId,
    addWorldTimezone,
    deleteWorldTimezone,
    isPremium
  } = useClock();

  // Carousel Swiper themes listed
  const themesList: Array<{ id: typeof activeLayout; name: string; subtitle: string; bg: string }> = [
    { id: 'salmon', name: 'Grandmaster Steel', subtitle: 'Ref. 5270P • Genève Classic Salmon', bg: 'from-stone-900 to-amber-950/20' },
    { id: 'cyber', name: 'Neon Matrix', subtitle: 'Ref. XB-2099 • Cyberpunk Carbon Spectrum', bg: 'from-stone-950 to-purple-950/30' },
    { id: 'minimal', name: 'Minimalist Orbit', subtitle: 'Ref. ORB-01M • Aerospace Soft Platinum', bg: 'from-zinc-950 to-emerald-950/20' },
    { id: 'blueprint', name: 'Blueprint Engineer', subtitle: 'Ref. ENG-408 • Technical Blueprint Cyan', bg: 'from-[#030d22] to-[#041a44]/50' },
    { id: 'liquid', name: 'Gravity Liquid', subtitle: 'Ref. HG-800 • Borosilicate Gold Mercury', bg: 'from-neutral-950 to-rose-950/20' }
  ];

  const currentThemeIdx = themesList.findIndex(t => t.id === activeLayout);

  // Swipe gesture hooks
  const [touchStartX, setTouchStartX] = useState(0);
  const swipeRef = useRef<HTMLDivElement | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (diff > 50) {
      handleNextTheme();
    } else if (diff < -50) {
      handlePrevTheme();
    }
  };

  const handleNextTheme = () => {
    const nextIdx = (currentThemeIdx + 1) % themesList.length;
    setActiveLayout(themesList[nextIdx].id);
    const mockPrefs = getPresetForLayout(themesList[nextIdx].id);
    updatePreferences(mockPrefs);
    audioEngine.playCaseFlip();
  };

  const handlePrevTheme = () => {
    const prevIdx = (currentThemeIdx - 1 + themesList.length) % themesList.length;
    setActiveLayout(themesList[prevIdx].id);
    const mockPrefs = getPresetForLayout(themesList[prevIdx].id);
    updatePreferences(mockPrefs);
    audioEngine.playCaseFlip();
  };

  // Helper presets for layouts
  const getPresetForLayout = (layoutId: string): Partial<typeof preferences> => {
    switch (layoutId) {
      case 'salmon':
        return {
          accentColor: '#FF7F50', // coral/salmon
          backlightColor: '#39A0FF',
          metalFinish: 'brushed-steel',
          ringShape: 'cushion-octagonal',
          handStyle: 'vintage-spade',
          dialNumbersType: 'roman',
          customNotesText: 'CHRONOMETRE GENEVE CERTIFIED'
        };
      case 'cyber':
        return {
          accentColor: '#FF3FB4', // fuchsia
          backlightColor: '#00FFA3', // neon green
          metalFinish: 'forged-carbon',
          ringShape: 'gear',
          handStyle: 'cyber-laser',
          dialNumbersType: 'arabic',
          customNotesText: 'NEON MATRIX COAXIAL ESC'
        };
      case 'minimal':
        return {
          accentColor: '#00FFA3',
          backlightColor: '#39A0FF',
          metalFinish: 'rose-gold',
          ringShape: 'circular',
          handStyle: 'minimal-dashed',
          dialNumbersType: 'minimal-dots',
          customNotesText: 'ORBIT SLATE MINIMAL'
        };
      case 'blueprint':
        return {
          accentColor: '#3080FF',
          backlightColor: '#FF3FB4',
          metalFinish: 'neon-circuit',
          ringShape: 'cockpit-square',
          handStyle: 'sabres-modern',
          dialNumbersType: 'arabic',
          customNotesText: 'CYANOTYPE MASTER PLAN v3'
        };
      case 'liquid':
        return {
          accentColor: '#F59E0B',
          backlightColor: '#EF4444',
          metalFinish: 'forged-carbon',
          ringShape: 'circular',
          handStyle: 'sabres-modern',
          dialNumbersType: 'minimal-dots',
          customNotesText: 'LIQUID GRAVITY HG WATERFALL'
        };
      default:
        return {};
    }
  };

  // WORLD CLOCK variables
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneOffset, setNewZoneOffset] = useState(0);
  const [newZoneCode, setNewZoneCode] = useState('GMT');

  // ALARMS variables
  const [newAlarmTime, setNewAlarmTime] = useState('07:30');
  const [newAlarmLabel, setNewAlarmLabel] = useState('Despertador de Precisión');

  // TIMER variables
  const [timerMinutesInput, setTimerMinutesInput] = useState(5);

  const handleTimerStart = () => {
    setTimerDuration(timerMinutesInput * 60 * 1000);
    startTimer(timerMinutesInput * 60 * 1000);
  };

  // Compute values for rendering
  const activeZone = worldTimezones.find(tz => tz.id === activeWorldTimezoneId) || worldTimezones[0];
  const renderingTime = currentMode === ClockMode.WORLD_CLOCK ? timezoneTime : currentTime;

  // Percentage calculations for sandglass
  let hourglassPercent = 1.0;
  let hourglassActive = false;

  if (currentMode === ClockMode.TIMER) {
    hourglassPercent = timerTotalMs > 0 ? timerRemainingMs / timerTotalMs : 0;
    hourglassActive = timerActive;
  } else if (currentMode === ClockMode.STOPWATCH) {
    // Stopwatch fills upper/lower bulb dynamically and streams grains while active
    hourglassPercent = (stopwatchMs % 10000) / 10000; // Continuous 10-sec flowing loops
    hourglassActive = stopwatchActive;
  } else if (currentMode === ClockMode.WORLD_CLOCK) {
    // World Clock drains slowly continuously, turning over at minute boundaries
    hourglassPercent = 1 - (renderingTime.getUTCSeconds() / 60);
    hourglassActive = true;
  } else if (currentMode === ClockMode.ALARMS) {
    // Alarms slowly drains towards nearest alarm
    hourglassPercent = 0.65;
    hourglassActive = alarms.some(al => al.active);
  }

  // Define Bezel geometric polygon styles
  const getBezelSVGPath = (shape: string): string => {
    switch (shape) {
      case 'gear':
        // Return spiked path or gear teeth polygon
        return "M 150 15 A 135 135 0 1 1 149.9 15 Z"; // handled natively in gear graphics
      case 'cushion-octagonal':
        // 8 points representing royal shape
        return "M 150 20 L 241 58 L 280 150 L 241 242 L 150 280 L 59 242 L 20 150 L 59 58 Z";
      case 'cockpit-square':
        // Rounded box
        return "M 48 20 C 30 20, 20 30, 20 48 L 20 252 C 20 270, 30 280, 48 280 L 252 280 C 270 280, 280 270, 280 252 L 280 48 C 280 30, 270 20, 252 20 Z";
      case 'circular':
      default:
        return "M 150 20 A 130 130 0 1 1 149.9 20 Z";
    }
  };

  return (
    <div className="space-y-6 w-full max-w-6xl mx-auto">
      
      {/* TRIGGERED ALARM FULL SCREEN ALERT MODAL OVERLAY */}
      {triggeredAlarm && (
        <div id="alarm-triggered-modal" className="fixed inset-0 bg-stone-950/95 backdrop-blur-2xl z-50 flex flex-col items-center justify-center p-6 text-center animate-fadeIn font-mono">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-mp-blue via-[#FF3FB4] to-mp-blue animate-pulse" />
          
          <div className="w-24 h-24 rounded-full bg-[#FF3FB4]/10 border-2 border-[#FF3FB4] flex items-center justify-center mb-6 shadow-2xl shadow-glow-fuchsia animate-bounce">
            <Bell className="w-12 h-12 text-[#FF3FB4] animate-pulse" />
          </div>
          
          <span className="text-[11px] font-black tracking-[0.3em] text-[#FF3FB4] uppercase block">
            ALARMA COAXIAL M&P SINCRO
          </span>
          <h2 className="text-5xl font-black text-white mt-3 select-all tabular-nums tracking-wider animate-pulse">
            {triggeredAlarm.time}
          </h2>
          <p className="text-sm font-semibold text-mp-text mt-2 max-w-md uppercase">
            Nota: {triggeredAlarm.label || 'Sintonía del Coleccionista Sin Mensaje'}
          </p>
          <p className="text-[10px] text-mp-muted font-sans mt-4 max-w-xs text-center leading-relaxed">
            La frecuencia acústica suiza está activa. Libera la corona del escape para reajustar los ciclos de tracción.
          </p>

          <button
            id="dismiss-alarm-btn"
            onClick={dismissTriggeredAlarm}
            className="mt-8 px-10 py-4 bg-gradient-to-r from-mp-blue to-mp-fuchsia text-white font-black text-xs uppercase tracking-widest rounded-full shadow-lg shadow-glow-blue hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            ► Liberar Escape (Silenciar / Descartar)
          </button>
        </div>
      )}

      {/* 4 PRIMARY OPERATION CHRONO SUITES SWITCHER */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 p-1.5 bg-zinc-950 rounded-2xl border border-mp-blue/15 shadow-2xl relative overflow-hidden">
        {[
          { id: ClockMode.WORLD_CLOCK, label: 'Reloj Mundial', icon: Globe, highlight: 'text-mp-blue border-mp-blue/20 bg-mp-blue/5' },
          { id: ClockMode.STOPWATCH, label: 'Cronómetro', icon: History, highlight: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' },
          { id: ClockMode.TIMER, label: 'Temporizador', icon: Timer, highlight: 'text-amber-400 border-amber-500/20 bg-amber-500/5' },
          { id: ClockMode.ALARMS, label: 'Alarmas', icon: Bell, highlight: 'text-mp-fuchsia border-mp-fuchsia/20 bg-mp-fuchsia/5' }
        ].map((mode) => {
          const ModeIcon = mode.icon;
          const isActive = currentMode === mode.id;
          return (
            <button
              key={mode.id}
              id={`chrono-suite-btn-${mode.id}`}
              onClick={() => {
                setMode(mode.id);
                audioEngine.playCaseFlip();
              }}
              className={`flex items-center justify-center space-x-2 py-3.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                isActive 
                  ? 'bg-gradient-to-r from-mp-blue to-mp-fuchsia text-white shadow-xl shadow-glow-blue'
                  : 'text-mp-muted hover:text-mp-text hover:bg-white/5 border border-transparent'
              }`}
            >
              <ModeIcon className="w-3.5 h-3.5" />
              <span>{mode.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ==================== LEFT COLUMN: VISUALIZERS ==================== */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* SWIPE THEME CAROUSEL CONTAINER */}
          <div 
            ref={swipeRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={`w-full bg-gradient-to-br ${themesList[currentThemeIdx].bg} border border-mp-blue/20 rounded-3xl p-6 md:p-8 flex flex-col items-center justify-center text-center shadow-2xl relative select-none overflow-hidden transition-all duration-700 min-h-[460px]`}
          >
            {/* Glass Lock Overlay for Premium Themes */}
            {!isPremium && ['cyber', 'blueprint', 'liquid'].includes(activeLayout) && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-[7px] rounded-3xl z-30 flex flex-col items-center justify-center p-6 space-y-4 animate-fadeIn">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#FF3FB4] to-[#8F5CFF] flex items-center justify-center border border-[#FF3FB4]/50 shadow-[0_0_25px_rgba(255,63,180,0.45)] animate-pulse">
                  <Crown className="w-7 h-7 text-white" />
                </div>
                
                <div className="space-y-1.5 max-w-sm mx-auto">
                  <span className="text-[9px] bg-mp-fuchsia/15 border border-mp-fuchsia/35 px-3 py-1 rounded-full text-mp-fuchsia tracking-widest font-black uppercase">
                    Calibre de Alta Relojería
                  </span>
                  <h4 className="text-white font-black text-sm uppercase tracking-widest pt-2">Diseño Prestigio Exclusivo</h4>
                  <p className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                    Sincroniza y libera el diseño <b>{themesList[currentThemeIdx].name}</b> adquiriendo tu Plan Premium por solo $0.99/mes.
                  </p>
                </div>

                <button
                  onClick={() => setIsUpgradeOpen(true)}
                  className="bg-gradient-to-r from-[#FF3FB4] to-[#8F5CFF] hover:shadow-lg text-white font-extrabold px-6 py-2.5 rounded-full text-[9px] uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-glow-fuchsia/10 cursor-pointer"
                >
                  Adquirir Pase Elite
                </button>
              </div>
            )}

            {/* Background elements customization */}
            <div className="absolute top-4 inset-x-4 flex justify-between items-center text-[8.5px] font-bold text-mp-muted tracking-widest">
              <span className="uppercase text-mp-blue animate-pulse">• CALIBRE {activeLayout.toUpperCase()}</span>
              <span className="uppercase bg-white/5 px-2.5 py-1 rounded-full border border-white/10 flex items-center">
                DESLIZA PARA CAMBIAR ◄ ►
              </span>
            </div>

            {/* Left/Right controls (fallback indicators for swiping selection) */}
            <button 
              id="carousel-prev" 
              onClick={handlePrevTheme}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-zinc-950/80 border border-white/10 flex items-center justify-center hover:scale-105 active:scale-95 text-mp-text transition-all z-20 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button 
              id="carousel-next" 
              onClick={handleNextTheme}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-zinc-950/80 border border-white/10 flex items-center justify-center hover:scale-105 active:scale-95 text-mp-text transition-all z-20 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* DESIGN SWITCHER PANEL UNDER THE CLOCK */}
            <div className="z-10 w-full max-w-sm flex items-center justify-center min-h-[320px]">
              {preferences.displayType === 'digital' ? (
                /* ---------------------------------------------------- */
                /* 1. DIGITAL CLOCK VIEW                                */
                /* ---------------------------------------------------- */
                <div className="w-full flex flex-col items-center justify-center py-4 bg-black/60 border border-mp-blue/15 p-6 rounded-3xl shadow-glow-blue/10 animate-scaleUp">
                  <div className="text-[9px] font-bold text-mp-blue tracking-widest uppercase mb-1 flex items-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-mp-blue mr-1 animate-ping" />
                    Segment Matrix Live
                  </div>
                  
                  {/* Notes space inside screen */}
                  <div className="text-[8px] font-black font-mono text-mp-muted border border-white/5 bg-zinc-900/40 px-3 py-1 rounded tracking-wide flex flex-col items-center">
                    <span className="text-white font-bold text-[9px] tracking-widest">M&P</span>
                    <span className="text-[6px] font-medium text-mp-muted mt-0.5 text-center">Creamos el futuro del marketing.</span>
                  </div>

                  {/* Main Numeric Field */}
                  <div 
                    className="text-4xl md:text-5xl font-black mt-4 tabular-nums tracking-widest select-all relative"
                    style={{
                      color: preferences.accentColor,
                      textShadow: preferences.glowLevel !== 'none' ? `0 0 15px ${preferences.accentColor}` : 'none'
                    }}
                  >
                    {currentMode === ClockMode.STOPWATCH ? (
                      // Stopwatch digits
                      (() => {
                        const totalSecs = Math.floor(stopwatchMs / 1000);
                        const m = Math.floor(totalSecs / 60).toString().padStart(2, '0');
                        const s = (totalSecs % 60).toString().padStart(2, '0');
                        const hundredths = Math.floor((stopwatchMs % 1000) / 10).toString().padStart(2, '0');
                        return `${m}:${s}.${hundredths}`;
                      })()
                    ) : currentMode === ClockMode.TIMER ? (
                      // Timer digits
                      `${Math.floor(timerRemainingMs / 60000).toString().padStart(2, '0')}:${Math.floor((timerRemainingMs % 60000) / 1000).toString().padStart(2, '0')}`
                    ) : (
                      // World Clock or Alarm wall digits
                      `${renderingTime.getHours().toString().padStart(2, '0')}:${renderingTime.getMinutes().toString().padStart(2, '0')}:${renderingTime.getSeconds().toString().padStart(2, '0')}`
                    )}
                  </div>

                  {/* Visual Progress ring details inside digital frames */}
                  <div className="w-full border-t border-white/5 mt-5 pt-3 flex justify-between items-center text-[8px] font-bold uppercase tracking-widest text-mp-muted">
                    <div>
                      <span>Modo: </span>
                      <span className="text-white">{currentMode.replace('_', ' ')}</span>
                    </div>
                    {currentMode === ClockMode.WORLD_CLOCK && (
                      <div>
                        <span>Localidad: </span>
                        <span className="text-white font-semibold">{activeZone.name}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : preferences.displayType === 'hourglass' ? (
                /* ---------------------------------------------------- */
                /* 2. HOURGLASS VIEW                                    */
                /* ---------------------------------------------------- */
                <div className="w-full h-full flex flex-col items-center justify-center animate-scaleUp">
                  <HourglassCanvas 
                    percentage={hourglassPercent} 
                    isActive={hourglassActive} 
                    accentColor={preferences.accentColor} 
                    glowColor={preferences.backlightColor}
                  />
                  <div className="mt-2 bg-black/40 border border-white/5 px-3 py-1 rounded text-[8px] text-[#A6B0D3] font-bold">
                    PRESIÓN DE ARENA: {Math.round(hourglassPercent * 100)}% RESTANTE
                  </div>
                </div>
              ) : (
                /* ---------------------------------------------------- */
                /* 3. MASTER CUSTOMIZABLE ANALOG VIEW                  */
                /* ---------------------------------------------------- */
                <div className="w-[300px] h-[300px] relative animate-scaleUp flex items-center justify-center">
                  
                  {/* Decorative Backlight Underglow Leakage */}
                  <div 
                    className="absolute inset-[15px] rounded-full blur-[35px] opacity-45 pointer-events-none transition-all duration-1000"
                    style={{ backgroundColor: preferences.backlightColor }}
                  />

                  {/* Clock Base Layout Grid */}
                  <svg 
                    viewBox="0 0 300 300" 
                    className="w-full h-full relative z-10 overflow-visible"
                  >
                    <defs>
                      <linearGradient id="bezelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#efefef" />
                        <stop offset="40%" stopColor="#94a3b8" />
                        <stop offset="100%" stopColor="#1e293b" />
                      </linearGradient>
                      <radialGradient id="dialGrad" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#181824" />
                        <stop offset="70%" stopColor="#0B0B11" />
                        <stop offset="100%" stopColor="#020204" />
                      </radialGradient>
                    </defs>

                    {/* OUTER BEZEL / CASE SHAPE */}
                    {preferences.ringShape === 'gear' ? (
                      // Specialize mechanical geared notch drawing
                      <g stroke="url(#bezelGrad)" strokeWidth="6" fill="url(#dialGrad)">
                        <circle cx="150" cy="150" r="126" strokeWidth="8" />
                        {/* Notch circles */}
                        {Array.from({ length: 12 }).map((_, i) => {
                          const angle = (i * 30 * Math.PI) / 180;
                          const kx = 150 + Math.sin(angle) * 130;
                          const ky = 150 - Math.cos(angle) * 130;
                          return (
                            <circle key={i} cx={kx} cy={ky} r="6" fill="url(#bezelGrad)" stroke="none" />
                          );
                        })}
                      </g>
                    ) : (
                      // Draw customized polygon bezels (cushion royal, cockpit square, circular standard)
                      <path
                        d={getBezelSVGPath(preferences.ringShape)}
                        fill="url(#dialGrad)"
                        stroke="url(#bezelGrad)"
                        strokeWidth="8.5"
                        strokeLinejoin="round"
                        className="transition-all duration-700"
                        style={{
                          filter: 'drop-shadow(0 15px 25px rgba(0,0,0,0.65))'
                        }}
                      />
                    )}

                    {/* TECHNICAL INNER RAILROAD TRACKS */}
                    <circle cx="150" cy="150" r="114" fill="none" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" />
                    <circle cx="150" cy="150" r="110" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeDasharray="2 4" strokeWidth="2.5" />

                    {/* ALARM MARKERS (Visually render glowing indicator points at Alarm settings) */}
                    {currentMode === ClockMode.ALARMS && alarms.map((al, idx) => {
                      if (!al.active) return null;
                      const [ah, am] = al.time.split(':').map(Number);
                      const angle = ((ah % 12) * 30 + am * 0.5) * Math.PI / 180;
                      const ax = 150 + Math.sin(angle) * 104;
                      const ay = 150 - Math.cos(angle) * 104;
                      return (
                        <g key={al.id}>
                          <circle cx={ax} cy={ay} r="4" fill={al.color || '#FF3FB4'} className="animate-ping" />
                          <circle cx={ax} cy={ay} r="3" fill={al.color || '#FF3FB4'} />
                        </g>
                      );
                    })}

                    {/* DIAL NUMERAL SYMBOLS */}
                    {Array.from({ length: 12 }).map((_, i) => {
                      const isRev = direction === ClockDirection.REVERSE;
                      const numVal = i === 0 ? 12 : i;
                      const finalVal = isRev ? (12 - i || 12) : numVal;
                      const angle = (i * 30 * Math.PI) / 180;
                      const tx = 150 + Math.sin(angle) * 100;
                      const ty = 150 - Math.cos(angle) * 100 + 3.5;
                      
                      let displayLabel = finalVal.toString();
                      if (preferences.dialNumbersType === 'roman') {
                        const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
                        displayLabel = romans[isRev ? (12 - i) % 12 : i];
                      } else if (preferences.dialNumbersType === 'minimal-dots') {
                        displayLabel = finalVal % 3 === 0 ? '•' : ' ';
                      }

                      return (
                        <text
                          key={i}
                          x={tx}
                          y={ty}
                          fill="#A6B0D3"
                          fontSize="9.5"
                          fontWeight="bold"
                          textAnchor="middle"
                          fontFamily="monospace"
                          opacity={0.75}
                        >
                          {displayLabel}
                        </text>
                      );
                    })}

                    {/* CUSTOMIZABLE USER NOTES TEXT LABEL inside dial */}
                    <text
                      x="150"
                      y="192"
                      fill="#FF3FB4"
                      fontSize="9.5"
                      fontFamily="sans-serif"
                      fontWeight="900"
                      textAnchor="middle"
                      letterSpacing="2.5"
                    >
                      M&P
                    </text>
                    <text
                      x="150"
                      y="202"
                      fill="#A6B0D3"
                      fontSize="5"
                      fontFamily="sans-serif"
                      fontWeight="600"
                      textAnchor="middle"
                      letterSpacing="0.2"
                      opacity={0.8}
                    >
                      Creamos el futuro del marketing.
                    </text>

                    {/* SECOND SECONDS DIAL IN WORLD CLOCK */}
                    {currentMode === ClockMode.WORLD_CLOCK && (
                      <text
                        x="150"
                        y="212"
                        fill="#39A0FF"
                        fontSize="6"
                        fontWeight="bold"
                        letterSpacing="1"
                        textAnchor="middle"
                      >
                        {activeZone.name.toUpperCase()}
                      </text>
                    )}

                    {/* TIMER PROGRESS ARC PATH inside dial */}
                    {currentMode === ClockMode.TIMER && (
                      <path
                        d={`M 150 45 A 105 105 0 ${hourglassPercent > 0.5 ? 1 : 0} 1 ${
                          150 + Math.sin(hourglassPercent * 2 * Math.PI) * 105
                        } ${
                          150 - Math.cos(hourglassPercent * 2 * Math.PI) * 105
                        }`}
                        fill="none"
                        stroke={preferences.accentColor}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        opacity={0.5}
                      />
                    )}

                    {/* ---------------- DRAW SYSTEM CLOCK HANDS ---------------- */}
                    {(() => {
                      let secAngle = 0;
                      let minAngle = 0;
                      let hourAngle = 0;

                      if (currentMode === ClockMode.STOPWATCH) {
                        // Chronograph sweeps
                        const totalSeconds = stopwatchMs / 1000;
                        secAngle = (totalSeconds % 60) * 6; // 360 deg in 60s
                        minAngle = (stopwatchMs / 60000) * 6; // slow sweep
                        hourAngle = (stopwatchMs / 3600000) * 30;
                      } else if (currentMode === ClockMode.TIMER) {
                        // Timer sweep representation
                        secAngle = hourglassPercent * 360;
                        minAngle = hourglassPercent * 360 / 12;
                        hourAngle = 0;
                      } else {
                        // Standard ticking analog
                        const seconds = renderingTime.getSeconds();
                        const minutes = renderingTime.getMinutes();
                        const hours = renderingTime.getHours() % 12;

                        secAngle = seconds * 6;
                        minAngle = minutes * 6 + seconds * 0.1;
                        hourAngle = hours * 30 + minutes * 0.5;
                      }

                      // Apply direction modifications (Retro-Reverso shifts rotations anti-clockwise)
                      const isRev = direction === ClockDirection.REVERSE;
                      const sDeg = isRev ? -secAngle : secAngle;
                      const mDeg = isRev ? -minAngle : minAngle;
                      const hDeg = isRev ? -hourAngle : hourAngle;

                      // Describe Hand styling paths
                      const getHandDesign = (style: string, type: 'hour' | 'min' | 'sec') => {
                        const len = type === 'hour' ? 44 : type === 'min' ? 68 : 84;
                        const col = type === 'sec' ? '#FF3FB4' : preferences.accentColor;
                        const w = type === 'hour' ? 5 : type === 'min' ? 3.5 : 1;

                        if (style === 'vintage-spade') {
                          if (type === 'sec') {
                            return <line x1="150" y1="150" x2="150" y2={150 - len} stroke={col} strokeWidth="1" strokeLinecap="round" />;
                          }
                          // Spade design teardrop
                          return (
                            <g>
                              <line x1="150" y1="150" x2="150" y2={150 - len} stroke={col} strokeWidth={w} strokeLinecap="round" />
                              <circle cx="150" cy={150 - len + 10} r={w + 2.5} fill="none" stroke={col} strokeWidth="1.5" />
                              <path d={`M 150 ${150 - len + 3} L ${150 - 3} ${150 - len + 10} L ${150 + 3} ${150 - len + 10} Z`} fill={col} />
                            </g>
                          );
                        } else if (style === 'cyber-laser') {
                          return (
                            <g>
                              {/* Laser neon beam with glowing shadow effect */}
                              <line x1="150" y1="150" x2="150" y2={150 - len} stroke={col} strokeWidth={w + 1} strokeLinecap="square" style={{ filter: 'drop-shadow(0 0 4px currentColor)' }} />
                              <line x1="150" y1="150" x2="150" y2={150 - len} stroke="#fff" strokeWidth={w - 1.5 > 0.5 ? w - 1.5 : 0.5} strokeLinecap="square" />
                            </g>
                          );
                        } else if (style === 'minimal-dashed') {
                          return <line x1="150" y1="150" x2="150" y2={150 - len} stroke={col} strokeWidth="2" strokeDasharray="3 3 8 3" strokeLinecap="round" />;
                        } else {
                          // sabres-modern
                          return (
                            <path 
                              d={`M 150 150 L ${150 - w} ${150 - len * 0.25} L 150 ${150 - len} L ${150 + w} ${150 - len * 0.25} Z`} 
                              fill={col} 
                              stroke="none" 
                            />
                          );
                        }
                      };

                      return (
                        <g>
                          {/* Hour hand */}
                          <g transform={`rotate(${hDeg} 150 150)`}>
                            {getHandDesign(preferences.handStyle, 'hour')}
                          </g>

                          {/* Minute hand */}
                          <g transform={`rotate(${mDeg} 150 150)`}>
                            {getHandDesign(preferences.handStyle, 'min')}
                          </g>

                          {/* Second hand */}
                          <g transform={`rotate(${sDeg} 150 150)`}>
                            {getHandDesign(preferences.handStyle, 'sec')}
                          </g>
                        </g>
                      );
                    })()}

                    {/* Center Pin Jewel */}
                    <circle cx="150" cy="150" r="5" fill="#1e293b" stroke="url(#bezelGrad)" strokeWidth="1.5" />
                    <circle cx="150" cy="150" r="1.5" fill="#FF3FB4" />
                  </svg>
                </div>
              )}
            </div>

            {/* Title / Description footer card of current carousel item */}
            <div className="z-10 mt-2 space-y-1">
              <h3 className="text-white text-base font-black tracking-widest uppercase">
                {themesList[currentThemeIdx].name}
              </h3>
              <p className="text-[10px] text-mp-muted lowercase font-mono italic tracking-tight">
                {themesList[currentThemeIdx].subtitle}
              </p>
            </div>
          </div>

          {/* DESIGN SELECTION & PERSONALIZATION QUICK SWITCHER */}
          <div className="bg-mp-card border border-mp-blue/15 p-5 rounded-2xl space-y-4 shadow-xl">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-widest flex items-center space-x-1.5">
              <Sliders className="w-4 h-4 text-mp-blue" />
              <span>Personalización Visual del Reloj</span>
            </h4>

            {/* Design Type Radios */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'analog', label: 'Reloj Analógico' },
                { id: 'digital', label: 'Pantalla Digital' },
                { id: 'hourglass', label: 'Reloj de Arena' }
              ].map((style) => (
                <button
                  key={style.id}
                  id={`design-type-btn-${style.id}`}
                  onClick={() => {
                    updatePreferences({ displayType: style.id as any });
                    audioEngine.playCaseFlip();
                  }}
                  className={`py-3.5 px-1 bg-mp-bg hover:bg-zinc-900 border text-[9px] rounded-xl font-bold uppercase tracking-wider transition-all cursor-pointer text-center ${
                    preferences.displayType === style.id
                      ? 'border-mp-blue text-mp-blue font-black shadow-lg bg-mp-blue/5'
                      : 'border-white/5 text-mp-muted'
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/5">
              
              {/* Custom notes text field */}
              <div className="space-y-1">
                <label className="text-[8.5px] uppercase font-black text-mp-muted block">
                  Leyenda / Custom Nota Personal
                </label>
                <input
                  id="custom-note-field"
                  type="text"
                  maxLength={24}
                  value={preferences.customNotesText}
                  placeholder="Ej. GENÈVE CHRONOMETRE"
                  onChange={(e) => updatePreferences({ customNotesText: e.target.value })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 pl-3 focus:outline-none focus:border-mp-blue text-mp-text text-xs"
                />
              </div>

              {/* Bezel Ring shape selector */}
              <div className="space-y-1">
                <label className="text-[8.5px] uppercase font-black text-mp-muted block">
                  Forma del Aro / Bisel
                </label>
                <select
                  id="bezel-shape-dropdown"
                  value={preferences.ringShape}
                  onChange={(e) => updatePreferences({ ringShape: e.target.value as any })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2.5 focus:outline-none focus:border-mp-blue text-mp-text text-xs cursor-pointer"
                >
                  <option value="circular">Circular Clásico</option>
                  <option value="gear">Corona Mecánica Geared</option>
                  <option value="cushion-octagonal">Cojín Octagonal Premium</option>
                  <option value="cockpit-square">Cabina Cuadrada Aeronáutica</option>
                </select>
              </div>

              {/* Hand design styles selector */}
              <div className="space-y-1">
                <label className="text-[8.5px] uppercase font-black text-mp-muted block">
                  Estilo de Manecillas
                </label>
                <select
                  id="hand-style-dropdown"
                  value={preferences.handStyle}
                  onChange={(e) => updatePreferences({ handStyle: e.target.value as any })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2.5 focus:outline-none focus:border-mp-blue text-mp-text text-xs cursor-pointer"
                >
                  <option value="sabres-modern">Dagas Sabres Modernas</option>
                  <option value="vintage-spade">Catedral Spade Vintage</option>
                  <option value="cyber-laser">Haz de Láser Neon</option>
                  <option value="minimal-dashed">Segmento Guiones Mínimo</option>
                </select>
              </div>

              {/* Numeral systems styling selector */}
              <div className="space-y-1">
                <label className="text-[8.5px] uppercase font-black text-mp-muted block">
                  Numeración del Dial
                </label>
                <select
                  id="dial-numeral-dropdown"
                  value={preferences.dialNumbersType}
                  onChange={(e) => updatePreferences({ dialNumbersType: e.target.value as any })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2.5 focus:outline-none focus:border-mp-blue text-mp-text text-xs cursor-pointer"
                >
                  <option value="arabic">Números Arábigos (1 - 12)</option>
                  <option value="roman">Números Romanos (XII ...)</option>
                  <option value="minimal-dots">Minimalista Índices Simplificados</option>
                </select>
              </div>

              {/* Color accent controls */}
              <div className="space-y-1">
                <label className="text-[8.5px] uppercase font-black text-mp-muted block">
                  Color Primario del Reloj
                </label>
                <div className="flex items-center space-x-2.5">
                  <input
                    id="clock-accent-color-picker"
                    type="color"
                    value={preferences.accentColor}
                    onChange={(e) => updatePreferences({ accentColor: e.target.value })}
                    className="w-8 h-8 rounded-full border border-white/10 cursor-pointer overflow-hidden p-0 bg-transparent"
                  />
                  <span className="text-[10px] text-mp-muted uppercase font-mono">{preferences.accentColor}</span>
                </div>
              </div>

              {/* LED glow backlight controls */}
              <div className="space-y-1">
                <label className="text-[8.5px] uppercase font-black text-mp-muted block">
                  Fuga LED (Fondo Luminoso)
                </label>
                <div className="flex items-center space-x-2.5">
                  <input
                    id="clock-backlight-color-picker"
                    type="color"
                    value={preferences.backlightColor}
                    onChange={(e) => updatePreferences({ backlightColor: e.target.value })}
                    className="w-8 h-8 rounded-full border border-white/10 cursor-pointer overflow-hidden p-0 bg-transparent"
                  />
                  <span className="text-[10px] text-mp-muted uppercase font-mono">{preferences.backlightColor}</span>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* ==================== RIGHT COLUMN: SUITE ACTIONS ==================== */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* ---------------------------------------------------- */}
          {/* WORLD CLOCK PANEL                                    */}
          {/* ---------------------------------------------------- */}
          {currentMode === ClockMode.WORLD_CLOCK && (
            <div className="bg-mp-card border border-mp-blue/15 p-5 rounded-2xl space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <div>
                  <h4 className="text-xs font-black text-white uppercase tracking-widest flex items-center space-x-1.5">
                    <Globe className="w-4 h-4 text-mp-blue animate-spin-slow" />
                    <span>Husos Sincronizados</span>
                  </h4>
                  <span className="text-[8px] text-mp-muted">HUSO INTERACTIVO SELECCIONADO</span>
                </div>
              </div>

              {/* List of active timezones */}
              <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
                {worldTimezones.map((tz) => {
                  const isActive = tz.id === activeWorldTimezoneId;
                  const localizedTimeStr = getLocalDateForOffset(currentTime, tz.offset)
                    .toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
                  return (
                    <div
                      key={tz.id}
                      onClick={() => {
                        setActiveWorldTimezoneId(tz.id);
                        audioEngine.playCaseFlip();
                      }}
                      className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-mp-blue/5 border-mp-blue text-white shadow-lg'
                          : 'bg-zinc-950/40 border-white/5 text-mp-muted hover:border-white/15'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-extrabold block text-white">{tz.name}</span>
                        <span className="text-[8.5px] block text-mp-muted uppercase">{tz.label} (GMT {tz.offset >= 0 ? `+${tz.offset}` : tz.offset})</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-black text-mp-text tabular-nums block" style={isActive ? {color: preferences.accentColor} : {}}>
                          {localizedTimeStr}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quick Add Custom Huso Timezone forms */}
              <div className="p-3 bg-zinc-950/60 rounded-xl border border-white/5 space-y-3">
                <span className="text-[9px] font-black text-mp-blue uppercase block tracking-widest">
                  ► Agregar Localidad Personalizada
                </span>
                
                <div className="grid grid-cols-1 gap-2">
                  <input
                    id="new-zone-name-input"
                    type="text"
                    placeholder="Ej. Sídney (AEST)"
                    value={newZoneName}
                    onChange={(e) => setNewZoneName(e.target.value)}
                    className="w-full bg-zinc-900 border border-white/5 rounded px-2.5 py-1.5 focus:outline-none focus:border-mp-blue text-xs text-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <span className="text-[8px] text-mp-muted uppercase font-bold">Offset GMT (-12/+14)</span>
                      <input
                        id="new-zone-offset-input"
                        type="number"
                        min="-12"
                        max="14"
                        value={newZoneOffset}
                        onChange={(e) => setNewZoneOffset(parseInt(e.target.value) || 0)}
                        className="w-full bg-zinc-900 border border-white/5 rounded px-2.5 py-1.5 focus:outline-none focus:border-mp-blue text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[8px] text-mp-muted uppercase font-bold">Etiqueta Nota</span>
                      <input
                        id="new-zone-label-input"
                        type="text"
                        placeholder="Calibre de Oriente"
                        value={newZoneCode}
                        onChange={(e) => setNewZoneCode(e.target.value)}
                        className="w-full bg-zinc-900 border border-white/5 rounded px-2.5 py-1.5 focus:outline-none focus:border-mp-blue text-xs text-white"
                      />
                    </div>
                  </div>
                </div>

                <button
                  id="add-timezone-btn"
                  onClick={() => {
                    if (!newZoneName) return;
                    addWorldTimezone(newZoneName, newZoneOffset, newZoneCode, newZoneCode);
                    setNewZoneName('');
                  }}
                  className="w-full py-2 bg-mp-blue hover:bg-mp-blue/90 text-stone-950 font-black text-[9px] uppercase tracking-wider rounded-lg transition-all cursor-pointer"
                >
                  Confirmar Zona en Calibre
                </button>
              </div>

            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* STOPWATCH CHRONOGRAPH PANEL                          */}
          {/* ---------------------------------------------------- */}
          {currentMode === ClockMode.STOPWATCH && (
            <div className="bg-mp-card border border-mp-blue/15 p-5 rounded-2xl space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <div>
                  <h4 className="text-xs font-black text-white uppercase tracking-widest flex items-center space-x-1.5">
                    <History className="w-4 h-4 text-emerald-400" />
                    <span>CHRONO REGISTROS</span>
                  </h4>
                  <span className="text-[8px] text-mp-muted">VISTA EN VIVO</span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-emerald-400 tabular-nums">
                    {(() => {
                      const totalSecs = Math.floor(stopwatchMs / 1000);
                      const m = Math.floor(totalSecs / 60).toString().padStart(2, '0');
                      const s = (totalSecs % 60).toString().padStart(2, '0');
                      const hundredths = Math.floor((stopwatchMs % 1000) / 10).toString().padStart(2, '0');
                      return `${m}:${s}.${hundredths}`;
                    })()}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between gap-2">
                <button
                  id="master-chrono-trigger"
                  onClick={stopwatchActive ? pauseStopwatch : startStopwatch}
                  className={`flex-1 py-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                    stopwatchActive
                      ? 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
                      : 'bg-emerald-400 text-stone-950 font-extrabold'
                  }`}
                >
                  {stopwatchActive ? 'Pausar' : 'Iniciar Cronom.'}
                </button>
                <button
                  id="master-chrono-lap"
                  disabled={!stopwatchActive}
                  onClick={() => recordLap()}
                  className={`px-4 py-3 text-[10px] font-bold uppercase border rounded-xl transition-all cursor-pointer ${
                    stopwatchActive
                      ? 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'
                      : 'border-white/5 text-mp-muted cursor-not-allowed'
                  }`}
                >
                  Registrar Lap
                </button>
                <button
                  id="master-chrono-reset"
                  onClick={resetStopwatch}
                  className="px-3 bg-zinc-900 border border-white/10 hover:border-white/20 text-mp-text rounded-xl font-bold transition-all cursor-pointer"
                >
                  Reset
                </button>
              </div>

              {/* Lap times listings */}
              {laps.length > 0 ? (
                <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                  {laps.map((lap) => (
                    <div key={lap.lapNumber} className="flex justify-between items-center p-2.5 bg-black/40 border border-white/5 rounded-xl text-[10.5px]">
                      <span className="font-extrabold text-[#A6B0D3]">VUELTA #{lap.lapNumber}</span>
                      <div className="text-right">
                        <span className="font-bold text-white block tabular-nums">
                          {Math.floor(lap.timeMs / 1000).toFixed(2)}s
                        </span>
                        <span className="text-[8px] text-mp-muted block lowercase">split: {(lap.splitMs / 1000).toFixed(2)}s</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-6 bg-zinc-950/40 rounded-xl border border-dashed border-white/5 text-mp-muted text-[10px]">
                  No hay registros de clasificación guardados en esta sesión.
                </div>
              )}
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* TIMER COUNTDOWN TUNING PANEL                        */}
          {/* ---------------------------------------------------- */}
          {currentMode === ClockMode.TIMER && (
            <div className="bg-mp-card border border-mp-blue/15 p-5 rounded-2xl space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <div>
                  <h4 className="text-xs font-black text-white uppercase tracking-widest flex items-center space-x-1.5">
                    <Timer className="w-4 h-4 text-amber-400" />
                    <span>Temporizador Master</span>
                  </h4>
                  <span className="text-[8px] text-mp-muted">SINTONIZAR COUNTDOWN</span>
                </div>
                <div className="text-right select-all">
                  <span className="text-lg font-black text-amber-400 tabular-nums">
                    {Math.floor(timerRemainingMs / 60000).toString().padStart(2, '0')}:
                    {Math.floor((timerRemainingMs % 60000) / 1000).toString().padStart(2, '0')}
                  </span>
                </div>
              </div>

              {/* Slider for quick tuning */}
              <div className="space-y-1.5 p-3 bg-zinc-950/50 rounded-xl border border-white/5">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] uppercase font-bold text-mp-muted">Meta: {timerMinutesInput} Minutos</span>
                </div>
                <input
                  id="timer-tuning-carousel-input"
                  type="range"
                  min="1"
                  max="120"
                  value={timerMinutesInput}
                  onChange={(e) => {
                    const min = parseInt(e.target.value);
                    setTimerMinutesInput(min);
                    setTimerDuration(min * 60 * 1000);
                  }}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              {/* Controls triggers */}
              <div className="flex gap-2">
                <button
                  id="master-timer-start"
                  onClick={timerActive ? pauseTimer : handleTimerStart}
                  className={`flex-1 py-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                    timerActive
                      ? 'bg-amber-500/10 border border-amber-500/30 text-amber-400'
                      : 'bg-amber-400 text-stone-950 font-extrabold'
                  }`}
                >
                  {timerActive ? 'Pausar' : 'Iniciar Temporizador'}
                </button>
                <button
                  id="master-timer-reset"
                  onClick={resetTimer}
                  className="px-4 bg-zinc-900 border border-white/10 hover:border-white/20 text-mp-text rounded-xl font-bold transition-all cursor-pointer"
                >
                  Reset
                </button>
              </div>

              {/* Quick intervals selectors */}
              <div className="grid grid-cols-4 gap-1.5 pt-2">
                {[1, 5, 25, 45].map((item) => (
                  <button
                    key={item}
                    onClick={() => {
                      setTimerMinutesInput(item);
                      setTimerDuration(item * 60 * 1000);
                    }}
                    className="py-2 bg-zinc-950 border border-white/5 rounded text-[10px] font-bold text-mp-muted hover:text-white hover:border-white/20 transition-all cursor-pointer"
                  >
                    {item} min
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* ALARMS MULTI-LIST SCHEDULER                          */}
          {/* ---------------------------------------------------- */}
          {currentMode === ClockMode.ALARMS && (
            <div className="bg-mp-card border border-mp-blue/15 p-5 rounded-2xl space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <div>
                  <h4 className="text-xs font-black text-white uppercase tracking-widest flex items-center space-x-1.5">
                    <Bell className="w-4 h-4 text-mp-fuchsia" />
                    <span>Alarmas de Alta Frecuencia</span>
                  </h4>
                  <span className="text-[8px] text-mp-muted">SISTEMA ACTULALIZADO</span>
                </div>
              </div>

              {/* Alarms loop */}
              <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1">
                {alarms.map((al) => (
                  <div
                    key={al.id}
                    className={`flex items-center justify-between p-3 rounded-xl border ${
                      al.active
                        ? 'bg-zinc-950/40 border-mp-fuchsia/40 text-white'
                        : 'bg-zinc-950/20 border-white/5 text-mp-muted'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={al.active}
                        onChange={() => toggleAlarm(al.id)}
                        className="w-4 h-4 accent-mp-fuchsia cursor-pointer"
                      />
                      <div>
                        <span className="text-sm font-black text-white tabular-nums block" style={al.active ? { color: al.color || '#FF3FB4' } : {}}>
                          {al.time}
                        </span>
                        <span className="text-[8.5px] block text-mp-muted uppercase font-sans truncate max-w-[170px]">{al.label}</span>
                      </div>
                    </div>

                    <button
                      id={`delete-alarm-${al.id}`}
                      onClick={() => deleteAlarm(al.id)}
                      className="p-2 bg-zinc-900 border border-white/5 hover:border-red-500/30 hover:text-red-400 text-mp-muted rounded-lg transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Form to create alarms */}
              <div className="p-3 bg-zinc-950/60 rounded-xl border border-white/5 space-y-2.5">
                <span className="text-[9px] font-black text-mp-fuchsia uppercase block tracking-widest">
                  ► Programar Nueva Alarma
                </span>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <span className="text-[8px] text-mp-muted uppercase font-bold">Hora (HH:MM)</span>
                    <input
                      id="new-alarm-time-input"
                      type="time"
                      value={newAlarmTime}
                      onChange={(e) => setNewAlarmTime(e.target.value)}
                      className="w-full bg-zinc-900 border border-white/5 rounded px-2.5 py-1 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[8px] text-mp-muted uppercase font-bold">Nota / Leyenda</span>
                    <input
                      id="new-alarm-label-input"
                      type="text"
                      placeholder="Ej. Control de cuerda"
                      value={newAlarmLabel}
                      onChange={(e) => setNewAlarmLabel(e.target.value)}
                      className="w-full bg-zinc-900 border border-white/5 rounded px-2.5 py-1 text-xs text-white"
                    />
                  </div>
                </div>

                <button
                  id="add-alarm-btn"
                  onClick={() => {
                    if (!newAlarmTime) return;
                    addAlarm(newAlarmTime, newAlarmLabel);
                    setNewAlarmLabel('');
                  }}
                  className="w-full py-2 bg-mp-fuchsia text-stone-950 font-black text-[9px] uppercase tracking-wider rounded-lg transition-all cursor-pointer"
                >
                  Agregar Alarma Mecánica
                </button>
              </div>
            </div>
          )}

          {/* SPEC NOTE CERTIFIED PANEL */}
          <div className="p-4 bg-zinc-950 border border-white/5 rounded-2xl flex items-start space-x-3 text-mp-muted text-[10px] leading-relaxed">
            <Info className="w-4 h-4 text-mp-blue mt-0.5 shrink-0" />
            <div>
              <span className="text-[9.5px] font-black text-white block uppercase tracking-wider">Certificación Certifiée</span>
              <p className="font-sans">Este sintonizador suizo está impulsado por el motor de física de arena dual y osciladores Web Audio. Cambia la forma del aro o arrastra la manecilla para calibrar la tracción coaxial.</p>
            </div>
          </div>

        </div>

      </div>

      <PremiumCheckoutModal 
        isOpen={isUpgradeOpen} 
        onClose={() => setIsUpgradeOpen(false)} 
        triggeredByLayoutId={['cyber', 'blueprint', 'liquid'].includes(activeLayout) ? activeLayout as any : ''} 
      />
    </div>
  );
}
