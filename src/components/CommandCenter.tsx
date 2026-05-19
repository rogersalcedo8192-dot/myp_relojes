/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useClock } from '../context/ClockContext';
import { ClockDirection, ClockMode, PomodoroPhase } from '../types';
import { 
  Compass, 
  RotateCw, 
  Sliders, 
  Volume2, 
  VolumeX, 
  Timer, 
  Play, 
  Pause, 
  RotateCcw, 
  Flag, 
  Activity,
  Infinity,
  Flame,
  Award,
  User,
  Hash,
  Share2,
  ChevronUp
} from 'lucide-react';

export default function CommandCenter() {
  const {
    direction,
    setDirection,
    currentMode,
    setMode,
    preferences,
    updatePreferences,
    
    // Stopwatch props
    stopwatchActive,
    stopwatchMs,
    laps,
    startStopwatch,
    pauseStopwatch,
    resetStopwatch,
    recordLap,
    updateLapCompetitor,

    // Timer props
    timerActive,
    timerRemainingMs,
    startTimer,
    pauseTimer,
    resetTimer,
    setTimerDuration,

    // Pomodoro props
    pomodoroActive,
    pomodoroPhase,
    pomodoroRemainingMs,
    startPomodoro,
    pausePomodoro,
    resetPomodoro,
    skipPomodoroPhase,
  } = useClock();

  // Competitor staging fields for athletic race timing
  const [nextRunnerName, setNextRunnerName] = useState('');
  const [nextRunnerBib, setNextRunnerBib] = useState('');
  
  // Selected timer countdown duration state in minutes
  const [timerInputMin, setTimerInputMin] = useState(5);

  const formatStopwatchBig = (ms: number) => {
    const totalSecs = Math.floor(ms / 1000);
    const m = Math.floor(totalSecs / 60).toString().padStart(2, '0');
    const s = (totalSecs % 60).toString().padStart(2, '0');
    const hundredths = Math.floor((ms % 1000) / 10).toString().padStart(2, '0');
    return `${m}:${s}.${hundredths}`;
  };

  const handleTimerMinutesChange = (min: number) => {
    setTimerInputMin(min);
    setTimerDuration(min * 60 * 1000);
  };

  const triggerSoundToggle = () => {
    updatePreferences({ soundEnabled: !preferences.soundEnabled });
  };

  return (
    <div className="bg-mp-card border border-mp-blue/15 rounded-2xl p-5 md:p-6 shadow-2xl shadow-glow-blue/5 font-mono text-xs text-mp-muted space-y-6">
      
      {/* 1. CLOCK ENGINE DIRECTION & AUDIO */}
      <div className="space-y-3.5">
        <h4 className="font-bold text-sm text-mp-text uppercase tracking-widest flex items-center space-x-1.5">
          <Compass className="w-4 h-4 text-mp-blue animate-spin-slow" />
          <span>Controles del Motor</span>
        </h4>

        {/* Direction Switchers */}
        <div className="grid grid-cols-2 gap-2">
          <button
            id="dir-clockwise-btn"
            onClick={() => setDirection(ClockDirection.CLOCKWISE)}
            className={`flex items-center justify-center space-x-2 py-3 rounded-xl border font-bold uppercase text-[10px] tracking-wider transition-all cursor-pointer ${
              direction === ClockDirection.CLOCKWISE
                ? 'bg-mp-blue text-mp-bg border-mp-blue font-black shadow-lg shadow-glow-blue'
                : 'bg-mp-bg/60 hover:bg-mp-bg text-mp-muted border-mp-blue/10'
            }`}
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Giro Horario</span>
          </button>

          <button
            id="dir-reverse-btn"
            onClick={() => setDirection(ClockDirection.REVERSE)}
            className={`flex items-center justify-center space-x-2 py-3 rounded-xl border font-bold uppercase text-[10px] tracking-wider transition-all cursor-pointer ${
              direction === ClockDirection.REVERSE
                ? 'bg-mp-fuchsia text-mp-bg border-mp-fuchsia font-black shadow-lg shadow-glow-fuchsia'
                : 'bg-mp-bg/60 hover:bg-mp-bg text-mp-muted border-mp-blue/10'
            }`}
          >
            <RotateCw className="w-3.5 h-3.5 transform -scale-x-100" />
            <span>Retro-Reverso</span>
          </button>
        </div>

        {/* Audio Slider Controls */}
        <div className="p-3 bg-mp-bg/60 border border-mp-blue/10 rounded-xl flex items-center justify-between">
          <button 
            id="audio-vol-btn"
            onClick={triggerSoundToggle}
            className="flex items-center justify-center p-2 rounded-lg bg-mp-bg border border-mp-blue/15 hover:border-mp-blue/30 text-mp-muted transition-all active:scale-95 cursor-pointer"
          >
            {preferences.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-mp-blue" />
            ) : (
              <VolumeX className="w-4 h-4 text-mp-muted/50" />
            )}
          </button>

          <div className="flex-1 px-4 flex items-center space-x-2.5">
            <span className="text-[9px] uppercase font-semibold text-mp-muted">TICK VOL:</span>
            <input 
              id="volume-slider"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={preferences.soundEnabled ? preferences.soundVolume : 0}
              onChange={(e) => {
                const vol = parseFloat(e.target.value);
                updatePreferences({ soundVolume: vol, soundEnabled: vol > 0 });
              }}
              className="flex-1 accent-mp-blue h-1 bg-mp-bg rounded-lg cursor-pointer"
            />
          </div>
        </div>
      </div>

      <div className="h-px bg-mp-blue/10" />

      {/* 2. CHRONO MODE CONTROLLER */}
      <div className="space-y-4">
        <h4 className="font-bold text-sm text-mp-text uppercase tracking-widest flex items-center space-x-1.5">
          <Timer className="w-4 h-4 text-mp-blue" />
          <span>Configuración del Modo</span>
        </h4>

        {/* Mode switcher tabs */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-mp-bg rounded-xl border border-mp-blue/15">
          {[
            { id: ClockMode.WORLD_CLOCK, label: 'RELOJ', hasActive: true },
            { id: ClockMode.POMODORO, label: 'FOCUS', hasActive: true },
            { id: ClockMode.TIMER, label: 'COUNT', hasActive: true },
            { id: ClockMode.STOPWATCH, label: 'CRONO', hasActive: true }
          ].map((mode) => (
            <button
              key={mode.id}
              id={`mode-tab-${mode.id}`}
              onClick={() => setMode(mode.id)}
              className={`py-2 rounded-lg text-[9px] font-bold uppercase transition-all tracking-wider cursor-pointer ${
                currentMode === mode.id
                  ? 'bg-mp-blue/10 border border-mp-blue/30 text-mp-blue font-extrabold shadow-glow-blue/10'
                  : 'text-mp-muted hover:text-mp-text border border-transparent'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Dynamic Context Control blocks depending on active mode */}
        {currentMode === ClockMode.WORLD_CLOCK && (
          <div className="p-4 bg-mp-bg/40 rounded-xl border border-mp-blue/10 text-center text-mp-muted">
            <Infinity className="w-5 h-5 mx-auto text-mp-blue/55 mb-2 animate-pulse" />
            <p className="text-[11px] leading-relaxed">
              El modulo <span className="text-mp-blue font-semibold">RELOJ MUNDIAL</span> está activo. Un ciclo continuo sincronizado con el huso suizo y el motor del coleccionista.
            </p>
          </div>
        )}

        {/* ========================================= */}
        {/* POMODORO MODE PANEL                       */}
        {/* ========================================= */}
        {currentMode === ClockMode.POMODORO && (
          <div className="p-4 bg-mp-bg/40 rounded-xl border border-mp-blue/15 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold text-mp-fuchsia block uppercase">
                  TÉCNICA POMODORO
                </span>
                <span className="text-[8px] text-mp-muted">
                  {pomodoroPhase === PomodoroPhase.FOCUS ? '► SESIÓN DE ENFOQUE' : '⛺ TIEMPO DE DESCANSO'}
                </span>
              </div>

              <button 
                id="pomo-skip-btn"
                onClick={skipPomodoroPhase}
                className="px-2.5 py-1 bg-mp-bg hover:bg-mp-card border border-mp-blue/15 text-[9px] font-bold rounded-full text-mp-text hover:text-mp-fuchsia transition-all cursor-pointer"
              >
                Saltar Fase
              </button>
            </div>

            {/* Customise focus minutes sliders */}
            <div className="grid grid-cols-2 gap-3 pb-2 border-b border-mp-blue/10">
              <div className="space-y-1">
                <span className="text-[8px] text-mp-muted uppercase block font-bold">Enfoque ({preferences.pomodoroFocusMinutes} min)</span>
                <input 
                  id="pomo-focus-slider"
                  type="range"
                  min="5"
                  max="60"
                  step="5"
                  value={preferences.pomodoroFocusMinutes}
                  onChange={(e) => updatePreferences({ pomodoroFocusMinutes: parseInt(e.target.value) })}
                  className="w-full accent-mp-blue"
                />
              </div>

              <div className="space-y-1">
                <span className="text-[8px] text-mp-muted uppercase block font-bold">Descanso ({preferences.pomodoroBreakMinutes} min)</span>
                <input 
                  id="pomo-break-slider"
                  type="range"
                  min="1"
                  max="30"
                  step="1"
                  value={preferences.pomodoroBreakMinutes}
                  onChange={(e) => updatePreferences({ pomodoroBreakMinutes: parseInt(e.target.value) })}
                  className="w-full accent-mp-fuchsia"
                />
              </div>
            </div>

            {/* Timers Trigger console */}
            <div className="flex items-center justify-between space-x-2">
              <button
                id="pomo-start-pause-btn"
                onClick={pomodoroActive ? pausePomodoro : startPomodoro}
                className={`flex-1 flex items-center justify-center space-x-1.5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all active:scale-95 cursor-pointer ${
                  pomodoroActive 
                    ? 'bg-mp-fuchsia/10 hover:bg-mp-fuchsia/20 text-mp-fuchsia border border-mp-fuchsia/30' 
                    : 'bg-mp-blue text-mp-bg shadow-lg shadow-glow-blue hover:opacity-90 font-bold'
                }`}
              >
                {pomodoroActive ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Iniciar</span>
                  </>
                )}
              </button>

              <button
                id="pomo-reset-btn"
                onClick={resetPomodoro}
                className="p-2.5 bg-mp-bg hover:bg-mp-card rounded-xl border border-mp-blue/15 text-mp-muted hover:text-mp-text transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================= */}
        {/* TIMER COUNTDOWN PANEL                     */}
        {/* ========================================= */}
        {currentMode === ClockMode.TIMER && (
          <div className="p-4 bg-mp-bg/40 rounded-xl border border-mp-blue/15 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold text-mp-blue uppercase block">
                CUENTA REGRESIVA RETRO
              </span>
              <span className="text-[10.5px] tabular-nums text-mp-text font-bold">
                {Math.floor(timerRemainingMs / 60000).toString().padStart(2, '0')}:
                {Math.floor((timerRemainingMs % 60000) / 1000).toString().padStart(2, '0')}
              </span>
            </div>

            {/* Quick selectors row */}
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 5, 10, 15].map((mVal) => (
                <button
                  key={mVal}
                  onClick={() => handleTimerMinutesChange(mVal)}
                  className={`py-1.5 rounded-lg border text-[9px] font-bold cursor-pointer transition-all ${
                    timerInputMin === mVal 
                      ? 'bg-mp-blue/15 border-mp-blue/30 text-mp-blue font-extrabold shadow-glow-blue/10' 
                      : 'border-mp-blue/10 text-mp-muted bg-mp-bg/40 hover:bg-mp-card'
                  }`}
                >
                  {mVal} min
                </button>
              ))}
            </div>

            {/* Slider tuning */}
            <div className="space-y-1">
              <span className="text-[8px] text-mp-muted uppercase block font-bold">Sintonizar minutos</span>
              <input 
                id="timer-range-slider"
                type="range"
                min="1"
                max="120"
                value={timerInputMin}
                onChange={(e) => handleTimerMinutesChange(parseInt(e.target.value))}
                className="w-full accent-mp-blue"
              />
            </div>

            <div className="flex items-center justify-between space-x-2">
              <button
                id="timer-start-pause-btn"
                onClick={timerActive ? pauseTimer : () => startTimer()}
                className={`flex-1 flex items-center justify-center space-x-1.5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all active:scale-95 cursor-pointer ${
                  timerActive 
                    ? 'bg-mp-blue/10 hover:bg-mp-blue/20 text-mp-blue border border-mp-blue/30' 
                    : 'bg-mp-blue text-mp-bg font-extrabold shadow-glow-blue/15 hover:opacity-90'
                }`}
              >
                {timerActive ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Iniciar</span>
                  </>
                )}
              </button>

              <button
                id="timer-reset-btn"
                onClick={resetTimer}
                className="p-2.5 bg-mp-bg hover:bg-mp-card rounded-xl border border-mp-blue/15 text-mp-muted hover:text-mp-text transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================= */}
        {/* STOPWATCH CHRONOGRAPH PANEL               */}
        {/* ========================================= */}
        {currentMode === ClockMode.STOPWATCH && (
          <div className="p-4 bg-mp-bg/40 rounded-xl border border-mp-blue/15 space-y-4">
            <div className="text-center bg-mp-bg border border-mp-blue/15 rounded-xl py-3 shadow-inner">
              <span className="text-[9px] text-mp-blue uppercase tracking-wider block">CHRONOGRAPHE DE PRÉCISION ATLETISMO</span>
              <span className="text-2xl font-black tabular-nums text-mp-text mt-1 block">
                {formatStopwatchBig(stopwatchMs)}
              </span>
            </div>

            <div className="flex items-center space-x-1.5">
              <button
                id="chrono-start-pause-btn"
                onClick={stopwatchActive ? pauseStopwatch : startStopwatch}
                className={`flex-1 flex items-center justify-center space-x-1.5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all active:scale-95 cursor-pointer ${
                  stopwatchActive 
                    ? 'bg-mp-fuchsia hover:bg-mp-fuchsia/80 text-white shadow-glow-fuchsia border border-mp-fuchsia/30 font-bold' 
                    : 'bg-mp-blue hover:bg-mp-blue/80 text-mp-bg shadow-lg shadow-glow-blue font-bold'
                }`}
              >
                {stopwatchActive ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Cronometrar</span>
                  </>
                )}
              </button>

              <button
                id="chrono-reset-btn"
                onClick={() => {
                  resetStopwatch();
                  setNextRunnerBib('');
                  setNextRunnerName('');
                }}
                className="p-2.5 bg-mp-bg hover:bg-mp-card rounded-xl border border-mp-blue/15 text-mp-muted hover:text-mp-text transition-all cursor-pointer"
                title="Restablecer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Competitor pre-registration & live recording console */}
            <div className="p-3 bg-mp-bg/60 rounded-xl border border-mp-blue/10 space-y-2.5">
              <span className="text-[9.5px] font-extrabold text-mp-blue uppercase block tracking-wider">
                ► Siguiente Competidor en Meta
              </span>

              {/* Dynamic Inputs */}
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1 space-y-0.5">
                  <span className="text-[8px] text-mp-muted uppercase font-bold block">Dorsal / Bib</span>
                  <div className="relative">
                    <Hash className="absolute left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-mp-muted" />
                    <input 
                      id="next-runner-bib-input"
                      type="text"
                      placeholder={`${laps.length + 1}`}
                      value={nextRunnerBib}
                      onChange={(e) => setNextRunnerBib(e.target.value)}
                      className="w-full bg-mp-bg border border-mp-blue/15 rounded px-2 py-1.5 pl-5 focus:outline-none focus:border-mp-fuchsia/50 text-mp-text text-[10.5px]"
                    />
                  </div>
                </div>

                <div className="col-span-2 space-y-0.5">
                  <span className="text-[8px] text-mp-muted uppercase font-bold block">Nombre Competidor</span>
                  <div className="relative">
                    <User className="absolute left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-mp-muted" />
                    <input 
                      id="next-runner-name-input"
                      type="text"
                      placeholder={`Competidor #${laps.length + 1}`}
                      value={nextRunnerName}
                      onChange={(e) => setNextRunnerName(e.target.value)}
                      className="w-full bg-mp-bg border border-mp-blue/15 rounded px-2 py-1.5 pl-5 focus:outline-none focus:border-mp-fuchsia/50 text-mp-text text-[10.5px]"
                    />
                  </div>
                </div>
              </div>

              {/* Trigger Arrival button */}
              <button
                id="record-competitor-btn"
                disabled={!stopwatchActive && stopwatchMs === 0}
                onClick={() => {
                  const label = nextRunnerName || `Corredor #${laps.length + 1}`;
                  const bib = nextRunnerBib || `${laps.length + 1}`;
                  recordLap(label, bib);

                  // Increment bib automatically if it is a number
                  if (nextRunnerBib && !isNaN(Number(nextRunnerBib))) {
                    setNextRunnerBib((Number(nextRunnerBib) + 1).toString());
                  } else {
                    setNextRunnerBib((laps.length + 2).toString());
                  }
                  setNextRunnerName('');
                }}
                className={`w-full flex items-center justify-center space-x-1.5 py-2 rounded-lg text-[10px] font-extrabold uppercase tracking-widest transition-all active:scale-[0.98] ${
                  stopwatchActive || stopwatchMs > 0
                    ? 'bg-gradient-to-r from-mp-blue to-mp-fuchsia text-mp-text shadow-glow-fuchsia cursor-pointer'
                    : 'bg-mp-bg text-mp-muted/50 border border-mp-blue/10 cursor-not-allowed'
                }`}
              >
                <Flag className="w-3.5 h-3.5 font-bold" />
                <span>Registrar Entrada (Llegada a Meta)</span>
              </button>

              {/* Quick Lanes Selection Grid */}
              <div className="space-y-1.5">
                <span className="text-[8px] text-mp-muted uppercase font-bold block tracking-wider">
                  Opciones Rápidas: Registro por Carril
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((lane) => (
                    <button
                      key={lane}
                      id={`fast-lane-${lane}-btn`}
                      disabled={!stopwatchActive}
                      onClick={() => recordLap(`Carril ${lane}`, `C${lane}`)}
                      className={`py-1 rounded border text-[9px] font-bold tracking-wider transition-all active:scale-95 cursor-pointer ${
                        stopwatchActive
                          ? 'border-mp-blue/30 text-mp-blue bg-mp-blue/5 hover:bg-mp-blue/15'
                          : 'border-mp-blue/5 text-mp-muted/30 bg-mp-bg/40 cursor-not-allowed'
                      }`}
                    >
                      Carril {lane}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Results Leaderboard Table */}
            {laps.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between pb-1 border-b border-mp-blue/10">
                  <span className="text-[9.5px] font-extrabold text-mp-muted uppercase tracking-wider block">
                    🏅 TABLA DE CLASIFICACIÓN (LLEGADAS)
                  </span>

                  <button
                    id="copy-race-results-btn"
                    onClick={() => {
                      const sortedLaps = [...laps].sort((a,b) => a.timeMs - b.timeMs);
                      const text = sortedLaps.map((lap, idx) => {
                        const winnerTime = sortedLaps[0].timeMs;
                        const delta = lap.timeMs - winnerTime;
                        const deltaText = delta === 0 ? 'LÍDER' : `+${(delta / 1000).toFixed(2)}s`;
                        return `${idx+1}º - [Dorsal ${lap.bibNumber || lap.lapNumber}] ${lap.competitorName} - Tiempo: ${formatStopwatchBig(lap.timeMs)} (Delta: ${deltaText})`;
                      }).join('\n');
                      
                      navigator.clipboard.writeText(`=== M&P ARCHITECTS ATHLETICS METRIC STANDINGS ===\n\n${text}`);
                      alert('Resultados copiados al portapapeles.');
                    }}
                    className="flex items-center space-x-1.5 text-[8px] text-mp-blue bg-mp-blue/10 border border-mp-blue/25 px-2.5 py-0.5 rounded hover:bg-mp-blue/20 transition-all font-bold cursor-pointer"
                  >
                    <Share2 className="w-2.5 h-2.5" />
                    <span>Copiar Resultados</span>
                  </button>
                </div>

                {/* Leaderboard records */}
                <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1 scrollbar-thin">
                  {[...laps]
                    .sort((a, b) => a.timeMs - b.timeMs) 
                    .map((lap, index) => {
                      const leaderTime = Math.min(...laps.map((l) => l.timeMs));
                      const deltaMs = lap.timeMs - leaderTime;
                      const positionColor = index === 0 
                        ? 'text-mp-blue bg-mp-blue/10 border-mp-blue/25 shadow-glow-blue/10' 
                        : index === 1 
                          ? 'text-mp-fuchsia bg-mp-fuchsia/10 border-mp-fuchsia/20' 
                          : index === 2 
                            ? 'text-mp-text bg-mp-card border-mp-blue/15' 
                            : 'text-mp-muted bg-mp-bg border-mp-blue/10';

                      return (
                        <div 
                          key={lap.lapNumber} 
                          className="flex items-center justify-between p-2 bg-mp-bg/30 rounded-xl border border-mp-blue/10 text-[10px] space-x-2 relative group hover:border-mp-fuchsia/35 transition-all"
                        >
                          {/* Position index badge */}
                          <div className={`w-6 h-6 rounded-md border flex items-center justify-center font-black select-none ${positionColor}`}>
                            {index + 1}º
                          </div>

                          {/* Editable Bib/Dorsal input inline */}
                          <div className="w-10">
                            <span className="text-[7px] text-mp-muted uppercase block leading-none select-none">Dor.</span>
                            <input 
                              type="text" 
                              value={lap.bibNumber || ''} 
                              onChange={(e) => updateLapCompetitor(lap.lapNumber, lap.competitorName || '', e.target.value)}
                              className="w-full bg-transparent border-b border-transparent focus:border-mp-blue/60 focus:outline-none font-bold text-mp-text tabular-nums focus:bg-mp-bg px-0.5"
                            />
                          </div>

                          {/* Editable Competitor Name input inline */}
                          <div className="flex-1">
                            <span className="text-[7px] text-mp-muted uppercase block leading-none select-none">Competidor</span>
                            <input 
                              type="text" 
                              value={lap.competitorName || ''} 
                              onChange={(e) => updateLapCompetitor(lap.lapNumber, e.target.value, lap.bibNumber || '')}
                              className="w-full bg-transparent border-b border-transparent focus:border-mp-blue/60 focus:outline-none font-semibold text-mp-text hover:bg-mp-card px-1 rounded-sm focus:bg-mp-bg truncate"
                            />
                          </div>

                          {/* Times block (cumulative and split info) */}
                          <div className="text-right">
                            <span className="font-extrabold text-mp-text text-[11px] block tabular-nums">
                              {formatStopwatchBig(lap.timeMs)}
                            </span>
                            <div className="flex items-center justify-end space-x-1 text-[8px] leading-tight mt-0.5">
                              <span className="text-mp-muted font-mono text-[9px]">
                                Int: {formatStopwatchBig(lap.splitMs)}
                              </span>
                              <span className="text-mp-muted font-bold">•</span>
                              <span className={`font-black uppercase text-[9px] ${index === 0 ? 'text-mp-blue' : 'text-mp-muted'}`}>
                                {index === 0 ? 'LÍDER' : `+${(deltaMs / 1000).toFixed(2)}s`}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
                
                {/* Micro instructions */}
                <div className="text-[7.5px] text-mp-muted uppercase tracking-widest text-center italic">
                  * Haz clic sobre los nombres o dorsales para editarlos en tiempo real.
                </div>
              </div>
            )}
          </div>
        )}

      </div>
      
      {/* Decorative safety certification */}
      <div className="p-3 bg-mp-blue/5 border border-mp-blue/20 rounded-xl flex items-center space-x-2.5 text-mp-blue">
        <Award className="w-4 h-4 text-mp-blue" />
        <span className="text-[10px] uppercase font-bold tracking-widest leading-normal block">
          PATEK REVERSO Calibre Certified Swiss Standard
        </span>
      </div>
    </div>
  );
}
