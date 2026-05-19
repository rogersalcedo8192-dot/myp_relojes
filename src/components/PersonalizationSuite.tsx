/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useClock } from '../context/ClockContext';
import { ClockDirection } from '../types';
import { 
  Palette, 
  Sparkles, 
  Layers, 
  Watch, 
  Sliders, 
  Eye, 
  Flame, 
  Lightbulb, 
  CircleDot,
  Volume2,
  Crown
} from 'lucide-react';
import { audioEngine } from '../utils/AudioEngine';
import PremiumCheckoutModal from './PremiumCheckoutModal';

export default function PersonalizationSuite() {
  const { preferences, updatePreferences, activeLayout, setActiveLayout, isPremium } = useClock();

  const [isUpgradeOpen, setIsUpgradeOpen] = React.useState(false);
  const [triggeredLayout, setTriggeredLayout] = React.useState<'cyber' | 'blueprint' | 'liquid' | ''>('');

  const {
    displayType = 'analog',
    accentColor = '#39A0FF',
    glowLevel = 'laser',
    shadowDepth = 'luxury-3d',
    backlightColor = '#FF3FB4',
    metalFinish = 'brushed-steel',
    dialNumbersType = 'arabic',
  } = preferences;

  // Sound click feedback helper
  const triggerTick = () => {
    audioEngine.playTick(preferences.direction === ClockDirection.REVERSE);
  };

  const handleUpdatePreference = (newPref: any) => {
    updatePreferences(newPref);
    triggerTick();
  };

  // Preset colors
  const colorPresets = [
    { name: 'Stellar Blue', hex: '#39A0FF' },
    { name: 'Laser Fuchsia', hex: '#FF3FB4' },
    { name: 'Reactor Emerald', hex: '#00FF66' },
    { name: 'Solar Gold', hex: '#FFB800' },
    { name: 'Midnight Violet', hex: '#8B5CF6' },
    { name: 'Crimson Fury', hex: '#EF4444' },
  ];

  const ledPresets = [
    { name: 'Fuchsia Flare', hex: '#FF3FB4' },
    { name: 'Aero Blue', hex: '#39A0FF' },
    { name: 'Atomic Green', hex: '#00FF66' },
    { name: 'Thermal Amber', hex: '#F97316' },
    { name: 'Abyss Off', hex: '#000000' }
  ];

  return (
    <div className="bg-mp-card border border-mp-blue/15 rounded-2xl p-5 md:p-6 shadow-2xl shadow-glow-blue/5 font-mono text-xs text-mp-muted space-y-6">
      
      {/* HEADER STATEMENT */}
      <div>
        <h4 className="font-black text-sm text-white uppercase tracking-widest flex items-center space-x-1.5">
          <Palette className="w-4 h-4 text-mp-fuchsia animate-pulse" />
          <span>SUITE DE PERSONALIZAR</span>
        </h4>
        <p className="text-[10px] text-mp-muted tracking-wide mt-1 uppercase">
          Esculpe texturas, colores, luces y sombras del calibre
        </p>
      </div>

      <div className="h-px bg-mp-blue/10" />

      {/* 1. SECTOR DISPLAY FACE */}
      <div className="space-y-2.5">
        <label className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1">
          <Watch className="w-3.5 h-3.5 text-mp-blue" />
          <span>Formato Principal de la Esfera</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            id="display-analog-btn"
            onClick={() => handleUpdatePreference({ displayType: 'analog' })}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all cursor-pointer ${
              displayType === 'analog'
                ? 'bg-mp-blue/10 border-mp-blue text-white font-bold shadow-md shadow-glow-blue/10'
                : 'bg-mp-bg/60 hover:bg-mp-bg text-mp-muted border-mp-blue/10'
            }`}
          >
            <CircleDot className="w-5 h-5 mb-1" />
            <span className="text-[9.5px] uppercase tracking-wider">Mecanismo Analógico</span>
            <span className="text-[7.5px] opacity-40 mt-0.5 font-sans">(Por Defecto)</span>
          </button>

          <button
            id="display-digital-btn"
            onClick={() => handleUpdatePreference({ displayType: 'digital' })}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all cursor-pointer ${
              displayType === 'digital'
                ? 'bg-mp-fuchsia/10 border-mp-fuchsia text-white font-bold shadow-md shadow-glow-fuchsia/10'
                : 'bg-mp-bg/60 hover:bg-mp-bg text-mp-muted border-mp-blue/10'
            }`}
          >
            <Sliders className="w-5 h-5 mb-1" />
            <span className="text-[9.5px] uppercase tracking-wider">Pantalla Digital</span>
            <span className="text-[7.5px] opacity-40 mt-0.5 font-sans">(Silicio & Leds)</span>
          </button>
        </div>
      </div>

      {/* 2. CHOOSE TEMPLATE LAYOUTS */}
      <div className="space-y-2.5">
        <label className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1">
          <Layers className="w-3.5 h-3.5 text-mp-blue" />
          <span>Diseño de Calibre (Plantilla)</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-1.5">
          {[
            { id: 'salmon', label: 'Grandmaster' },
            { id: 'cyber', label: 'Neon Matrix', premium: true },
            { id: 'minimal', label: 'Orbit Min' },
            { id: 'blueprint', label: 'Blueprint', premium: true },
            { id: 'liquid', label: 'Grav Fluid', premium: true }
          ].map((themeItem) => (
            <button
              key={themeItem.id}
              onClick={() => {
                const premiumLayouts = ['cyber', 'blueprint', 'liquid'];
                if (premiumLayouts.includes(themeItem.id) && !isPremium) {
                  setTriggeredLayout(themeItem.id as any);
                  setIsUpgradeOpen(true);
                  audioEngine.playCaseFlip();
                  return;
                }
                setActiveLayout(themeItem.id as any);
                handleUpdatePreference({ theme: themeItem.id });
              }}
              className={`py-2 px-1 rounded-lg text-[9px] font-bold uppercase transition-all tracking-wider text-center cursor-pointer border relative flex flex-col items-center justify-center gap-0.5 ${
                activeLayout === themeItem.id
                  ? 'bg-gradient-to-r from-mp-blue/30 to-mp-fuchsia/30 border-mp-blue text-white font-extrabold shadow-sm'
                  : 'border-mp-blue/10 text-mp-muted hover:text-white bg-mp-bg/40'
              }`}
            >
              <span>{themeItem.label}</span>
              {themeItem.premium && !isPremium && (
                <span className="text-[6.5px] bg-[#FF3FB4]/25 border border-[#FF3FB4]/35 text-[#FF3FB4] px-1 py-0.5 rounded leading-none flex items-center tracking-tight font-black uppercase">
                  <Crown className="w-1.5 h-1.5 mr-0.5" />
                  <span>PRESTIGIO</span>
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 3. CASE METAL FINISH */}
      <div className="space-y-2.5">
        <label className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1">
          <Eye className="w-3.5 h-3.5 text-mp-blue" />
          <span>Materiales de Caja y Acabados</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'brushed-steel', label: 'Acero Cepillado', desc: 'Silvery alloy' },
            { id: 'forged-carbon', label: 'Carbono Forjado', desc: 'Aero dark matte' },
            { id: 'rose-gold', label: 'Oro Rosa Lux', desc: 'Warm cooper gold' },
            { id: 'neon-circuit', label: 'Circuito Bio-Neon', desc: 'Glow copper lines' },
          ].map((mat) => (
            <button
              key={mat.id}
              onClick={() => handleUpdatePreference({ metalFinish: mat.id })}
              className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                metalFinish === mat.id
                  ? 'border-mp-fuchsia bg-mp-fuchsia/5 text-white'
                  : 'border-mp-blue/10 bg-mp-bg/50 hover:bg-mp-bg'
              }`}
            >
              <span className="text-[9.5px] font-black uppercase block tracking-wider truncate">{mat.label}</span>
              <span className="text-[7.5px] text-zinc-500 font-sans mt-0.5 leading-none block">{mat.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 4. CHROMO ACCENT HUE COLOR */}
      <div className="space-y-2.5">
        <div className="flex justify-between items-center">
          <label className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1">
            <Palette className="w-3.5 h-3.5 text-mp-blue" />
            <span>Tono Principal (Agujas / Indices)</span>
          </label>
          <span className="text-[8.5px] text-mp-blue select-all font-bold tabular-nums">{accentColor}</span>
        </div>

        {/* Hue circles list */}
        <div className="flex flex-wrap items-center gap-2">
          {colorPresets.map((preset) => (
            <button
              key={preset.hex}
              onClick={() => handleUpdatePreference({ accentColor: preset.hex })}
              aria-label={preset.name}
              style={{ backgroundColor: preset.hex }}
              className={`w-6 h-6 rounded-full cursor-pointer transition-all hover:scale-110 active:scale-95 ${
                accentColor === preset.hex
                  ? 'ring-2 ring-white ring-offset-2 ring-offset-mp-bg scale-105 shadow-lg'
                  : 'opacity-70 hover:opacity-100'
              }`}
            />
          ))}

          {/* Color picking hex indicator */}
          <div className="flex items-center space-x-1 ml-auto">
            <span className="text-[8px] text-zinc-500 uppercase">Input Hex:</span>
            <input 
              type="color"
              value={accentColor}
              onChange={(e) => handleUpdatePreference({ accentColor: e.target.value })}
              className="w-5 h-5 bg-transparent rounded border-0 cursor-pointer p-0"
            />
          </div>
        </div>
      </div>

      {/* 5. GLOW INTENSITY */}
      <div className="space-y-2.5">
        <label className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1">
          <Flame className="w-3.5 h-3.5 text-mp-blue animate-pulse" />
          <span>Fuerza de Iluminación Neón (Glow)</span>
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { id: 'none', label: 'Apagado' },
            { id: 'soft', label: 'Suave' },
            { id: 'laser', label: 'Láser' },
            { id: 'pulsing', label: 'Pulsante' },
          ].map((level) => (
            <button
              key={level.id}
              onClick={() => handleUpdatePreference({ glowLevel: level.id })}
              className={`py-2 rounded-lg border text-[9px] font-bold uppercase transition-all tracking-wider text-center cursor-pointer ${
                glowLevel === level.id
                  ? 'bg-mp-blue/10 border-mp-blue text-white font-extrabold'
                  : 'border-mp-blue/10 text-mp-muted hover:text-white bg-mp-bg/40'
              }`}
            >
              {level.label}
            </button>
          ))}
        </div>
      </div>

      {/* 6. SHADOW DEPTH */}
      <div className="space-y-2.5">
        <label className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1">
          <Sliders className="w-3.5 h-3.5 text-mp-blue" />
          <span>Grosor del Angulo de Sombras 3D</span>
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'none', label: 'Plano (2D)' },
            { id: 'subtle', label: 'Muy Sutil' },
            { id: 'luxury-3d', label: 'Relieve de Lujo' },
          ].map((shadowItem) => (
            <button
              key={shadowItem.id}
              onClick={() => handleUpdatePreference({ shadowDepth: shadowItem.id })}
              className={`py-2 rounded-lg border text-[9px] font-bold uppercase transition-all tracking-wider text-center cursor-pointer ${
                shadowDepth === shadowItem.id
                  ? 'bg-mp-fuchsia/10 border-mp-fuchsia text-white font-extrabold'
                  : 'border-mp-blue/10 text-mp-muted hover:text-white bg-mp-bg/40'
              }`}
            >
              {shadowItem.label}
            </button>
          ))}
        </div>
      </div>

      {/* 7. LED BACKLIGHT UNDERGLOW */}
      <div className="space-y-2.5">
        <div className="flex justify-between items-center">
          <label className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1">
            <Lightbulb className="w-3.5 h-3.5 text-mp-blue" />
            <span>Fondo de Halo LED (Bajo Caja)</span>
          </label>
          <span className="text-[8.5px] text-mp-fuchsia font-bold uppercase tracking-widest">{backlightColor}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {ledPresets.map((led) => (
            <button
              key={led.hex}
              onClick={() => handleUpdatePreference({ backlightColor: led.hex })}
              style={{ borderLeft: `4px solid ${led.hex}` }}
              className={`py-1.5 px-3 rounded-lg border text-[9.5px] font-bold uppercase transition-all cursor-pointer flex-1 text-center min-w-[70px] ${
                backlightColor === led.hex
                  ? 'bg-zinc-900 border-zinc-500 text-white shadow-md'
                  : 'border-mp-blue/10 text-mp-muted bg-mp-bg/40 hover:text-white'
              }`}
            >
              {led.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* 8. ANALOG DIAL NUMBERS STYLING (For analog faces) */}
      <div className="space-y-2.5">
        <label className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1">
          <Watch className="w-3.5 h-3.5 text-mp-blue" />
          <span>Notación del Númeral (Modo Analógico)</span>
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'arabic', label: 'Arábigo (12)' },
            { id: 'roman', label: 'Romano (XII)' },
            { id: 'minimal-dots', label: 'Índices (•)' },
          ].map((mark) => (
            <button
              key={mark.id}
              onClick={() => handleUpdatePreference({ dialNumbersType: mark.id })}
              className={`py-2 rounded-lg border text-[9px] font-bold uppercase transition-all tracking-wider text-center cursor-pointer ${
                dialNumbersType === mark.id
                  ? 'bg-mp-blue/10 border-mp-blue text-white font-extrabold'
                  : 'border-mp-blue/10 text-mp-muted hover:text-white bg-mp-bg/40'
              }`}
            >
              {mark.label}
            </button>
          ))}
        </div>
      </div>

      <PremiumCheckoutModal 
        isOpen={isUpgradeOpen} 
        onClose={() => setIsUpgradeOpen(false)} 
        triggeredByLayoutId={triggeredLayout} 
      />
    </div>
  );
}
