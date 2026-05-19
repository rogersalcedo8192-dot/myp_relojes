/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { useClock } from '../../context/ClockContext';
import { ClockDirection, ClockMode, PomodoroPhase } from '../../types';
import { Terminal, Zap } from 'lucide-react';

export default function NeonMatrix() {
  const { currentTime, direction, currentMode, pomodoroPhase, pomodoroRemainingMs, stopwatchMs } = useClock();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [digitalRainSpeed, setDigitalRainSpeed] = useState<number>(1);
  const [cyberColor, setCyberColor] = useState<'fucsia' | 'azul'>('azul');

  // Matrix digital rain canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Responsive size
    canvas.width = canvas.parentElement?.clientWidth || 320;
    canvas.height = canvas.parentElement?.clientHeight || 320;

    const width = canvas.width;
    const height = canvas.height;

    const matrixChars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZØΩΞΨλπθ";
    const charArr = matrixChars.split("");

    const fontSize = 11;
    const columns = Math.floor(width / fontSize);

    // Track vertical drops positions
    const drops: number[] = Array(columns).fill(0).map(() => Math.random() * -100);

    // Select color theme based on clock's Pomodoro Focus Phase
    const getColor = (opacity: number) => {
      if (currentMode === ClockMode.POMODORO && pomodoroPhase === PomodoroPhase.FOCUS) {
        // Warning neon-fuchsia code rain for focus status
        return `rgba(255, 63, 180, ${opacity})`;
      }
      
      if (cyberColor === 'azul') {
        // M&P Blue color rain
        return `rgba(57, 160, 255, ${opacity})`;
      }
      // M&P Fuchsia code rain
      return `rgba(255, 63, 180, ${opacity})`;
    };

    let rainTimer: number;
    const drawMatrix = () => {
      ctx.fillStyle = "rgba(5, 8, 22, 0.15)";
      ctx.fillRect(0, 0, width, height);

      ctx.font = `${fontSize}px monospace`;

      drops.forEach((y, i) => {
        const char = charArr[Math.floor(Math.random() * charArr.length)];
        const x = i * fontSize;

        ctx.fillStyle = "#ffffff";
        ctx.fillText(char, x, y * fontSize);

        ctx.fillStyle = getColor(0.85);
        ctx.fillText(char, x, (y - 1) * fontSize);
        
        ctx.fillStyle = getColor(0.45);
        ctx.fillText(char, x, (y - 3) * fontSize);

        ctx.fillStyle = getColor(0.15);
        ctx.fillText(char, x, (y - 6) * fontSize);

        drops[i] += (0.55 + Math.random() * 0.3) * digitalRainSpeed;

        if (y * fontSize > height && Math.random() > 0.98) {
          drops[i] = 0;
        }
      });

      rainTimer = requestAnimationFrame(drawMatrix);
    };

    drawMatrix();

    return () => cancelAnimationFrame(rainTimer);
  }, [currentMode, pomodoroPhase, digitalRainSpeed, cyberColor]);

  // Clock angle calculations
  const isRev = direction === ClockDirection.REVERSE;
  
  const hours = currentTime.getHours();
  const minutes = currentTime.getMinutes();
  const seconds = currentTime.getSeconds();
  const ms = currentTime.getMilliseconds();

  const secAngle = ((seconds * 6) + (ms * 0.006)) * (isRev ? -1 : 1);
  const minAngle = ((minutes * 6) + (seconds * 0.1)) * (isRev ? -1 : 1);

  const formatTimeToken = (milli: number) => {
    const totalSecs = Math.floor(milli / 1000);
    const m = Math.floor(totalSecs / 60).toString().padStart(2, '0');
    const s = (totalSecs % 60).toString().padStart(2, '0');
    const millis = Math.floor((milli % 1000) / 10).toString().padStart(2, '0');
    return `${m}:${s}:${millis}`;
  };

  const activeFocusState = currentMode === ClockMode.POMODORO && pomodoroPhase === PomodoroPhase.FOCUS;

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-8 w-full max-w-4xl mx-auto select-none font-mono">
      {/* HUD Cyberbar controls */}
      <div className="flex flex-wrap items-center justify-between w-full max-w-md bg-[#0B1024]/90 border border-mp-blue/20 rounded-xl px-4 py-2.5 mb-8 shadow-2xl backdrop-blur-md text-xs text-mp-blue">
        <div className="flex items-center space-x-1">
          <Terminal className="w-3.5 h-3.5 mr-1 text-mp-blue animate-pulse" />
          <span className="uppercase text-[10px] tracking-wider text-mp-blue mr-1">GRID COLOR:</span>
          <button 
            id="matrix-fucsia-btn"
            onClick={() => setCyberColor('fucsia')}
            className={`px-1.5 py-0.5 rounded border text-[9px] font-bold cursor-pointer transition-all ${cyberColor === 'fucsia' ? 'bg-[#FF3FB4]/20 border-[#FF3FB4] text-[#FF3FB4]' : 'border-mp-blue/25 text-mp-muted'}`}
          >
            FUCSIA
          </button>
          <button 
            id="matrix-azul-btn"
            onClick={() => setCyberColor('azul')}
            className={`px-1.5 py-0.5 rounded border text-[9px] font-bold cursor-pointer transition-all ${cyberColor === 'azul' ? 'bg-[#39A0FF]/20 border-[#39A0FF] text-[#39A0FF]' : 'border-mp-blue/25 text-mp-muted'}`}
          >
            AZUL
          </button>
        </div>

        <div className="flex items-center space-x-1">
          <span className="uppercase text-[9px] tracking-wider text-mp-muted">SPEED:</span>
          {[0.5, 1, 2].map((s) => (
            <button
              key={s}
              onClick={() => setDigitalRainSpeed(s)}
              className={`w-6 text-center rounded border text-[9px] leading-tight font-bold cursor-pointer transition-all ${
                digitalRainSpeed === s ? 'bg-mp-blue/20 border-mp-blue text-mp-blue' : 'border-mp-blue/25 text-mp-muted'
              }`}
            >
              x{s}
            </button>
          ))}
        </div>
      </div>

      {/* Cyber Core Canvas Capsule */}
      <div 
        className={`relative w-[340px] h-[340px] md:w-[380px] md:h-[380px] rounded-2xl overflow-hidden border-2 bg-[#050816] transition-all duration-700 shadow-2xl flex items-center justify-center ${
          activeFocusState 
            ? 'border-[#FF3FB4] shadow-[0_0_35px_rgba(255,63,180,0.45)]' 
            : cyberColor === 'azul'
              ? 'border-mp-blue/40 shadow-[0_0_35px_rgba(57,160,255,0.3)]'
              : 'border-[#FF3FB4]/40 shadow-[0_0_35px_rgba(255,63,180,0.3)]'
        }`}
      >
        {/* Underlay canvas stream */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

        {/* Scan lines effect overlay */}
        <div className="absolute inset-0 bg-scanlines pointer-events-none opacity-30" />

        {/* Glass gloss shine */}
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/5 to-transparent pointer-events-none transform -skew-y-12" />

        {/* Rotating cybernetic chronometer dials */}
        <div className="absolute inset-[30px] rounded-full border border-mp-blue/10 flex items-center justify-center">
          
          <div 
            className={`absolute w-full h-full rounded-full border border-dashed animate-spin-slow opacity-25 ${
              activeFocusState ? 'border-[#FF3FB4]' : cyberColor === 'azul' ? 'border-mp-blue' : 'border-[#FF3FB4]'
            }`}
            style={{ animationDuration: '40s' }}
          />
          <div 
            className={`absolute w-[82%] h-[82%] rounded-full border border-dotted animate-spin opacity-40 ${
              activeFocusState ? 'border-[#FF3FB4]' : cyberColor === 'azul' ? 'border-mp-blue' : 'border-[#FF3FB4]'
            }`}
            style={{ animationDuration: '15s', animationDirection: 'reverse' }}
          />

          {/* Holographic Glowing Digital Time Block */}
          <div className="text-center z-10 p-5 bg-[#0B1024]/85 rounded-xl border border-mp-blue/15 backdrop-blur-lg shadow-2xl flex flex-col items-center">
            {/* Unified Branding Header */}
            <span className="text-[9px] font-black tracking-[0.25em] text-white">M&P</span>
            <span className="text-[5.5px] text-mp-muted normal-case max-w-[110px] leading-tight text-center mb-2 font-sans">
              Creamos el futuro del marketing.
            </span>
            <div className="w-full border-t border-mp-blue/10 my-1" />

            {currentMode === ClockMode.POMODORO ? (
              <div className="flex flex-col items-center">
                <span className={`text-[9px] tracking-[0.3em] font-bold ${activeFocusState ? 'text-mp-fuchsia animate-pulse animate-duration-1000' : 'text-[#39A0FF]'}`}>
                  {pomodoroPhase === PomodoroPhase.FOCUS ? '► CORE_FOCUS_ON' : '⛺ REST_BUFFER_ON'}
                </span>
                <span className={`text-2xl font-black mt-1 tabular-nums ${activeFocusState ? 'text-[#FF3FB4] shadow-glow-fuchsia' : 'text-mp-blue shadow-glow-blue'}`}>
                  {formatTimeToken(pomodoroRemainingMs)}
                </span>
                <span className="text-[7px] text-mp-muted mt-1 uppercase tracking-widest">Architect cycle</span>
              </div>
            ) : currentMode === ClockMode.STOPWATCH ? (
              <div className="flex flex-col items-center">
                <span className="text-[9px] text-[#FF3FB4] font-bold uppercase tracking-[0.2em] animate-pulse">STOPWATCH</span>
                <span className="text-2xl font-black mt-1 tabular-nums text-mp-blue shadow-glow-blue">
                  {formatTimeToken(stopwatchMs)}
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                {/* Standard Cyberpunk Clock */}
                <div className={`text-3xl font-black tracking-normal tabular-nums ${cyberColor === 'azul' ? 'text-mp-blue shadow-glow-blue' : 'text-[#FF3FB4] shadow-glow-fuchsia'}`}>
                  {hours.toString().padStart(2, '0')}
                  <span className="animate-pulse">:</span>
                  {minutes.toString().padStart(2, '0')}
                  <span className="text-lg opacity-40">:{seconds.toString().padStart(2, '0')}</span>
                </div>
                <div className="text-[7px] text-mp-muted tracking-widest uppercase mt-1 flex items-center justify-center space-x-1">
                  <span className={`px-1 rounded-sm border ${isRev ? 'bg-[#FF3FB4]/10 border-[#FF3FB4]/45 text-[#FF3FB4]' : 'bg-[#39A0FF]/10 border-[#39A0FF]/45 text-[#39A0FF]'}`}>
                    {isRev ? 'REVERSE_ENG_L' : 'FORWARD_ENG_R'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Matrix analog gauges orbiting center */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none transform -rotate-90">
            <circle
              cx="50%"
              cy="50%"
              r="44%"
              className="fill-none stroke-mp-blue/5"
              strokeWidth="2"
            />
            <circle
              cx="50%"
              cy="50%"
              r="44%"
              className={`fill-none transition-all duration-300 ${
                activeFocusState ? 'stroke-[#FF3FB4]' : cyberColor === 'azul' ? 'stroke-mp-blue' : 'stroke-[#FF3FB4]'
              }`}
              strokeWidth="3"
              strokeDasharray="750"
              strokeDashoffset={(750 - (750 * Math.abs(secAngle)) / 360).toString()}
            />

            <circle
              cx="50%"
              cy="50%"
              r="38%"
              className="fill-none stroke-mp-blue/5"
              strokeWidth="2"
            />
            <circle
              cx="50%"
              cy="50%"
              r="38%"
              className={`fill-none transition-all duration-300 ${
                activeFocusState ? 'stroke-[#FF3FB4]' : cyberColor === 'azul' ? 'stroke-mp-blue' : 'stroke-[#FF3FB4]'
              }`}
              strokeWidth="45"
              strokeDasharray="600"
              strokeDashoffset={(600 - (600 * Math.abs(minAngle)) / 360).toString()}
              opacity="0.10"
            />
          </svg>

          {/* Holographic pointer dots orbiting */}
          <div 
            className={`absolute w-3 h-3 rounded-full shadow-lg ${
              activeFocusState ? 'bg-[#FF3FB4] shadow-[#FF3FB4]' : cyberColor === 'azul' ? 'bg-mp-blue shadow-mp-blue' : 'bg-[#FF3FB4] shadow-[#FF3FB4]'
            }`}
            style={{
              transform: `rotate(${secAngle}deg) translate(0, -110px)`,
              transition: 'transform 0.1s linear'
            }}
          />
          <div 
            className={`absolute w-2 h-2 rounded-full opacity-60 ${
              activeFocusState ? 'bg-[#FF3FB4]' : cyberColor === 'azul' ? 'bg-mp-blue' : 'bg-[#FF3FB4]'
            }`}
            style={{
              transform: `rotate(${minAngle}deg) translate(0, -90px)`,
              transition: 'transform 0.5s linear'
            }}
          />
        </div>
      </div>

      {/* Cyber specs block */}
      <div className="mt-8 text-center text-mp-muted max-w-sm">
        <div className="flex items-center justify-center space-x-1.5 px-3 py-1 bg-mp-blue/10 border border-mp-blue/30 rounded-full w-fit mx-auto mb-3 animate-pulse">
          <Zap className="w-3 h-3 text-mp-fuchsia" />
          <span className="text-[9px] tracking-widest text-mp-text uppercase font-extrabold">CYBERNETIC_GRID_ENABLED</span>
        </div>
        <p className="text-xs leading-relaxed text-mp-muted px-4">
          &quot;El tiempo no corre, se decodifica en reversa. La matriz de código cae de arriba a abajo. Al activar la técnica Pomodoro, el azul de red da paso al fucsia estelar.&quot;
        </p>
      </div>
    </div>
  );
}
