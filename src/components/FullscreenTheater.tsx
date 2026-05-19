/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useClock } from '../context/ClockContext';
import { ClockDirection, ClockMode } from '../types';
import { audioEngine } from '../utils/AudioEngine';
import { 
  Minimize, 
  Watch, 
  Tv, 
  Hourglass, 
  Sparkles, 
  Flame, 
  Layers, 
  Sliders, 
  Globe, 
  History, 
  Timer, 
  Bell, 
  Play, 
  Pause, 
  RotateCcw,
  Volume2,
  VolumeX,
  Crown
} from 'lucide-react';

// Import All Layout template components for rendering
import GrandmasterSteel from './layouts/GrandmasterSteel';
import NeonMatrix from './layouts/NeonMatrix';
import MinimalistOrbit from './layouts/MinimalistOrbit';
import BlueprintEngineer from './layouts/BlueprintEngineer';
import GravityLiquid from './layouts/GravityLiquid';
import DigitalModern from './layouts/DigitalModern';
import HourglassCanvas from './HourglassCanvas';
import PremiumCheckoutModal from './PremiumCheckoutModal';

interface FullscreenTheaterProps {
  onClose: () => void;
}

export default function FullscreenTheater({ onClose }: FullscreenTheaterProps) {
  const {
    activeLayout,
    setActiveLayout,
    preferences,
    updatePreferences,
    
    // Core Clock states
    currentTime,
    timezoneTime,
    currentMode,
    setMode,
    direction,
    setDirection,
    
    // Stopwatch State & Methods
    stopwatchActive,
    stopwatchMs,
    startStopwatch,
    pauseStopwatch,
    resetStopwatch,
    
    // Timer State & Methods
    timerActive,
    timerRemainingMs,
    timerTotalMs,
    startTimer,
    pauseTimer,
    resetTimer,
    
    // Alarms list
    alarms,
    worldTimezones,
    activeWorldTimezoneId,
    isPremium
  } = useClock();

  // Floating controls overlay hover active indicator
  const [controlsHovered, setControlsHovered] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [triggeredLayout, setTriggeredLayout] = useState<'cyber' | 'blueprint' | 'liquid' | ''>('');

  // 1. Compute hourglass percent and active indicators just like in main component
  const activeZone = worldTimezones.find(tz => tz.id === activeWorldTimezoneId) || worldTimezones[0];
  const renderingTime = currentMode === ClockMode.WORLD_CLOCK ? timezoneTime : currentTime;

  let hourglassPercent = 1.0;
  let hourglassActive = false;

  if (currentMode === ClockMode.TIMER) {
    hourglassPercent = timerTotalMs > 0 ? timerRemainingMs / timerTotalMs : 0;
    hourglassActive = timerActive;
  } else if (currentMode === ClockMode.STOPWATCH) {
    hourglassPercent = (stopwatchMs % 10000) / 10000;
    hourglassActive = stopwatchActive;
  } else if (currentMode === ClockMode.WORLD_CLOCK) {
    hourglassPercent = 1 - (renderingTime.getUTCSeconds() / 60);
    hourglassActive = true;
  } else if (currentMode === ClockMode.ALARMS) {
    hourglassPercent = 0.65;
    hourglassActive = alarms.some(al => al.active);
  }

  // 2. Play professional click feedback sounds
  const handleSelectDisplayType = (type: 'analog' | 'digital' | 'hourglass') => {
    updatePreferences({ displayType: type });
    audioEngine.playCaseFlip();
  };

  const handleSelectLayout = (layout: 'salmon' | 'cyber' | 'minimal' | 'blueprint' | 'liquid') => {
    const premiumLayouts = ['cyber', 'blueprint', 'liquid'];
    if (premiumLayouts.includes(layout) && !isPremium) {
      setTriggeredLayout(layout as any);
      setIsUpgradeOpen(true);
      audioEngine.playCaseFlip();
      return;
    }
    setActiveLayout(layout);
    updatePreferences({ displayType: 'analog', theme: layout });
    audioEngine.playCaseFlip();
  };

  const handleSelectMode = (mode: ClockMode) => {
    setMode(mode);
    audioEngine.playCaseFlip();
  };

  const handleToggleSound = () => {
    updatePreferences({ soundEnabled: !preferences.soundEnabled });
    audioEngine.playCaseFlip();
  };

  const handleToggleDirection = () => {
    setDirection(direction === ClockDirection.CLOCKWISE ? ClockDirection.REVERSE : ClockDirection.CLOCKWISE);
    audioEngine.playTick(direction !== ClockDirection.CLOCKWISE);
  };

  // Convert milliseconds into a beautiful stopwatch printout
  const formatStopwatch = (ms: number) => {
    const totalSecs = Math.floor(ms / 1000);
    const m = Math.floor(totalSecs / 60).toString().padStart(2, '0');
    const s = (totalSecs % 60).toString().padStart(2, '0');
    const hundredths = Math.floor((ms % 1000) / 10).toString().padStart(2, '0');
    return `${m}:${s}.${hundredths}`;
  };

  // Convert timer remaining milliseconds into standard MM:SS
  const formatTimer = (ms: number) => {
    const totalSecs = Math.ceil(ms / 1000);
    const m = Math.floor(totalSecs / 60).toString().padStart(2, '0');
    const s = (totalSecs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div 
      className="fixed inset-0 bg-[#030308] z-50 flex flex-col items-center justify-between p-6 select-none overflow-hidden text-white font-mono"
      style={{
        backgroundImage: `radial-gradient(circle at center, rgba(11, 16, 36, 0.4) 0%, rgba(3, 3, 8, 1) 85%)`
      }}
    >
      {/* Decorative Backlight leakage glowing orbs in the background */}
      <div 
        className="absolute w-[45%] h-[45%] rounded-full blur-[130px] opacity-[0.22] pointer-events-none transition-all duration-[1500ms] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ backgroundColor: preferences.backlightColor || '#FF3FB4' }}
      />
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-mp-blue via-mp-fuchsia to-mp-blue opacity-50" />

      {/* TOP HEADER STATUS LINE */}
      <div className="w-full max-w-7xl flex items-center justify-between z-10">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-[10px] text-zinc-400 tracking-[0.25em] uppercase font-bold">
            M&P TEATRO BIOCORP EN VIVO
          </span>
        </div>

        {/* Action Controls top right */}
        <div className="flex items-center space-x-3">
          {/* Reverse gear trigger */}
          <button
            onClick={handleToggleDirection}
            className="px-2.5 py-1 text-[9px] bg-zinc-950/60 hover:bg-zinc-900 border border-white/5 rounded text-mp-muted hover:text-white transition-all uppercase cursor-pointer"
            title="Cambiar Motor de Giro"
          >
            Giro: {direction === ClockDirection.REVERSE ? '◀ REVERSO' : '▶ HORARIO'}
          </button>

          {/* Soni control */}
          <button
            onClick={handleToggleSound}
            className="p-1 px-2.5 bg-zinc-950/60 hover:bg-zinc-900 border border-white/5 rounded text-mp-muted hover:text-white transition-all cursor-pointer"
            title="Alternar Sonido"
          >
            {preferences.soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-mp-blue inline" /> : <VolumeX className="w-3.5 h-3.5 text-zinc-500 inline" />}
          </button>

          {/* Standard close */}
          <button
            onClick={() => {
              audioEngine.playCaseFlip();
              onClose();
            }}
            className="flex items-center space-x-1.5 px-4 py-2 bg-gradient-to-r from-[#FF3FB4]/80 to-red-600/80 hover:from-[#FF3FB4] hover:to-red-600 text-white rounded-full text-[10px] font-black uppercase tracking-wider transition-all duration-300 transform active:scale-95 cursor-pointer shadow-glow-fuchsia/20"
          >
            <Minimize className="w-3.5 h-3.5" />
            <span>Salir</span>
          </button>
        </div>
      </div>

      {/* MAIN WATCH DISPLAY CENTERPIECE */}
      <div className="flex-1 w-full max-w-4xl flex flex-col items-center justify-center z-10 transition-all duration-500 relative">
        <div className="transform scale-[1.1] md:scale-[1.3] lg:scale-[1.4] transition-all duration-1000 select-none flex items-center justify-center w-full max-w-lg min-h-[360px]">
          {preferences.displayType === 'digital' ? (
            <DigitalModern />
          ) : preferences.displayType === 'hourglass' ? (
            <div className="flex flex-col items-center justify-center animate-scaleUp">
              <HourglassCanvas 
                percentage={hourglassPercent} 
                isActive={hourglassActive} 
                accentColor={preferences.accentColor} 
                glowColor={preferences.backlightColor}
              />
              <span className="text-[6.5px] mt-3 font-semibold text-zinc-500 tracking-[0.2em] uppercase">
                PRESIÓN DE ARENA: {Math.round(hourglassPercent * 100)}% RESTANTE
              </span>
            </div>
          ) : (
            <>
              {activeLayout === 'salmon' && <GrandmasterSteel />}
              {activeLayout === 'cyber' && <NeonMatrix />}
              {activeLayout === 'minimal' && <MinimalistOrbit />}
              {activeLayout === 'blueprint' && <BlueprintEngineer />}
              {activeLayout === 'liquid' && <GravityLiquid />}
            </>
          )}
        </div>

        {/* Real-time Dynamic Status Tag under the beautiful centerpiece */}
        <div className="absolute bottom-2 text-center flex flex-col items-center">
          <span className="text-[8.5px] font-black text-[#39A0FF] tracking-[0.3em] uppercase">
            CALIBRE DE MONTAJE: {preferences.displayType.toUpperCase()} ({activeLayout.toUpperCase()})
          </span>
          <span className="text-[7.5px] text-zinc-500 max-w-sm mt-1 font-sans font-medium text-center leading-normal">
            Sello oficial M&P. Mecanismo acústico de escape en frecuencia constante de 4 Hz.
          </span>
        </div>

        {/* SLEEK FLOATING QUICK CONTROLS OVERLAY FOR STOPWATCH OR TIMER */}
        {currentMode === ClockMode.STOPWATCH && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-zinc-950/80 border border-white/5 rounded-2xl flex flex-col items-center gap-3 shadow-2xl backdrop-blur-xl">
            <span className="text-[7px] text-emerald-400 font-extrabold uppercase tracking-widest">CRONÓMETRO</span>
            <span className="text-xl font-bold font-mono tracking-wider text-white tabular-nums">
              {formatStopwatch(stopwatchMs)}
            </span>
            <div className="flex items-center gap-1.5 mt-1">
              <button
                onClick={stopwatchActive ? pauseStopwatch : startStopwatch}
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                  stopwatchActive 
                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' 
                    : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                }`}
                title={stopwatchActive ? 'Pausar' : 'Iniciar'}
              >
                {stopwatchActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={resetStopwatch}
                className="w-8 h-8 rounded-full bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                title="Reiniciar"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {currentMode === ClockMode.TIMER && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-zinc-950/80 border border-white/5 rounded-2xl flex flex-col items-center gap-3 shadow-2xl backdrop-blur-xl">
            <span className="text-[7px] text-amber-400 font-extrabold uppercase tracking-widest">TEMPORIZADOR</span>
            <span className="text-xl font-bold font-mono tracking-wider text-white tabular-nums">
              {formatTimer(timerRemainingMs)}
            </span>
            <div className="flex items-center gap-1.5 mt-1">
              <button
                onClick={timerActive ? pauseTimer : () => startTimer()}
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                  timerActive 
                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' 
                    : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                }`}
                title={timerActive ? 'Pausar' : 'Iniciar'}
              >
                {timerActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={resetTimer}
                className="w-8 h-8 rounded-full bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
                title="Reiniciar"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* IMMERSIVE CONTROL DOCK (GLASSMORPHISM BAR FLOATING AT THE BOTTOM) */}
      <footer 
        className="w-full max-w-5xl z-20"
        onMouseEnter={() => setControlsHovered(true)}
        onMouseLeave={() => setControlsHovered(false)}
      >
        <div 
          className={`bg-[#050816]/75 backdrop-blur-3xl border border-white/10 rounded-2xl p-4 md:p-5 flex flex-col gap-4 shadow-2xl shadow-glow-blue/5 transition-all duration-300 ${
            controlsHovered ? 'bg-[#050816]/90 border-white/15' : 'opacity-95'
          }`}
        >
          {/* THREE CORE SECTIONS GRID: DISEÑOS, PLANTILLAS, MODOS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            
            {/* 1. DISEÑOS (CHOOSE THE 3 MAIN DISPLAY TYPE FORMATS) */}
            <div className="lg:col-span-4 space-y-1.5">
              <span className="text-[8px] font-black text-mp-blue uppercase tracking-widest block">
                ✦ Los 3 Diseños de Esfera
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'analog', label: 'Analógico', icon: Watch },
                  { id: 'digital', label: 'Digital', icon: Tv },
                  { id: 'hourglass', label: 'De Arena', icon: Hourglass }
                ].map((item) => {
                  const ItemIcon = item.icon;
                  const isActive = preferences.displayType === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectDisplayType(item.id as any)}
                      className={`flex items-center justify-center space-x-1.5 py-2.5 px-1 bg-black/40 hover:bg-zinc-900 border text-[8px] rounded-lg tracking-wider font-extrabold uppercase transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'border-mp-blue text-mp-blue bg-mp-blue/10 shadow-glow-blue/20'
                          : 'border-white/5 text-zinc-400'
                      }`}
                    >
                      <ItemIcon className="w-3 h-3" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. PLANTILLAS (CHOOSE ANY TEMPLATE IN REALTIME) */}
            <div className="lg:col-span-5 space-y-1.5">
              <span className="text-[8px] font-black text-mp-fuchsia uppercase tracking-widest block">
                ✦ Las Plantillas de Calibre
              </span>
              <div className="grid grid-cols-5 gap-1.5">
            {[
              { id: 'salmon', label: 'Grandm.' },
              { id: 'cyber', label: 'Neon', premium: true },
              { id: 'minimal', label: 'Orbit' },
              { id: 'blueprint', label: 'Bluepr.', premium: true },
              { id: 'liquid', label: 'Fluid', premium: true }
            ].map((item) => {
              const isActive = activeLayout === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectLayout(item.id as any)}
                  className={`py-2 px-0.5 text-[8.5px] rounded-lg font-bold uppercase transition-all tracking-tight text-center cursor-pointer border relative flex flex-col items-center justify-center ${
                    isActive
                      ? 'bg-gradient-to-r from-[#FF3FB4]/30 to-mp-blue/30 border-mp-fuchsia font-extrabold text-white scale-102'
                      : 'border-white/5 text-zinc-400 hover:text-white bg-black/30'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.premium && !isPremium && (
                    <Crown className="w-2.5 h-2.5 text-[#FF3FB4] absolute -top-1.5 -right-1.5 bg-black rounded-full p-0.5 border border-[#FF3FB4]/30 animate-pulse" />
                  )}
                </button>
              );
            })}
              </div>
            </div>

            {/* 3. RELOJ MODOS (4 OPERATION UTILITIES) */}
            <div className="lg:col-span-3 space-y-1.5">
              <span className="text-[8px] font-black text-[#00FF66] uppercase tracking-widest block">
                ✦ Modos de Operación
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: ClockMode.WORLD_CLOCK, label: 'Hora', icon: Globe },
                  { id: ClockMode.STOPWATCH, label: 'Crono', icon: History },
                  { id: ClockMode.TIMER, label: 'Timer', icon: Timer },
                  { id: ClockMode.ALARMS, label: 'Alarm', icon: Bell }
                ].map((item) => {
                  const ItemIcon = item.icon;
                  const isActive = currentMode === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectMode(item.id as any)}
                      className={`flex flex-col items-center justify-center py-1.5 rounded-lg border transition-all text-[7.5px] font-extrabold uppercase cursor-pointer ${
                        isActive
                          ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
                          : 'border-white/5 text-zinc-400 hover:text-white bg-black/30'
                      }`}
                      title={item.id.replace('_', ' ')}
                    >
                      <ItemIcon className="w-3 h-3 mb-0.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* BRANDS & EXIT STRIP */}
          <div className="flex flex-col md:flex-row items-center justify-between border-t border-white/5 pt-3.5 text-[8.5px] text-zinc-500">
            <span className="font-extrabold text-zinc-400 tracking-[0.25em] uppercase">
              M&P | TIME ARCHITECTS GENÈVE
            </span>
            <span className="mt-1.5 md:mt-0 italic font-medium font-sans">
              "Creamos el futuro del marketing."
            </span>
          </div>

        </div>
      </footer>

      {/* Fullscreen premium checkout modal trigger */}
      <PremiumCheckoutModal 
        isOpen={isUpgradeOpen} 
        onClose={() => setIsUpgradeOpen(false)} 
        triggeredByLayoutId={triggeredLayout} 
      />
    </div>
  );
}
