/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useClock } from '../context/ClockContext';
import { BookOpen, Hourglass, Plus, CheckCircle2, Award } from 'lucide-react';

export default function CollectorLog() {
  const { profileLogs = [], addSessionLog, pomodoroFocusSessionsCount } = useClock();
  const [newNote, setNewNote] = useState('');
  const [customMinutes, setCustomMinutes] = useState(25);
  const [showAddForm, setShowAddForm] = useState(false);

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote) return;
    addSessionLog(customMinutes, newNote);
    setNewNote('');
    setShowAddForm(false);
  };

  return (
    <div className="bg-mp-card border border-mp-blue/15 rounded-2xl p-5 md:p-6 shadow-2xl shadow-glow-blue/5 font-mono text-xs text-mp-muted">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-4 h-4 text-mp-blue" />
          <h4 className="font-bold text-sm tracking-wide text-mp-text uppercase">
            Bitácora de Enfoque • M&P
          </h4>
        </div>
        
        <button 
          id="toggle-add-log-btn"
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center space-x-1 bg-mp-bg border border-mp-blue/15 hover:border-mp-fuchsia/40 px-2.5 py-1 rounded-full text-[10px] text-mp-blue font-bold tracking-wider cursor-pointer transition-all"
        >
          <Plus className="w-3 h-3 text-mp-fuchsia" />
          <span>Manual</span>
        </button>
      </div>

      {/* Focus statistics indicators */}
      <div className="grid grid-cols-2 gap-2 mb-5">
        <div className="p-3 bg-mp-bg/60 rounded-xl border border-mp-blue/10">
          <span className="text-[8px] text-mp-muted uppercase block tracking-wider">POMODOROS AUTO</span>
          <div className="flex items-baseline space-x-1.5 mt-1">
            <span className="text-xl font-black text-mp-fuchsia tabular-nums shadow-glow-fuchsia/10">
              {pomodoroFocusSessionsCount}
            </span>
            <span className="text-[9px] text-mp-muted">ciclos</span>
          </div>
        </div>

        <div className="p-3 bg-mp-bg/60 rounded-xl border border-mp-blue/10">
          <span className="text-[8px] text-mp-muted uppercase block tracking-wider">MINUTOS LOGADOS</span>
          <div className="flex items-baseline space-x-1.5 mt-1">
            <span className="text-xl font-black text-mp-blue tabular-nums shadow-glow-blue/10">
              {profileLogs.reduce((acc, curr) => acc + curr.durationMinutes, 0)}
            </span>
            <span className="text-[9px] text-mp-muted">min</span>
          </div>
        </div>
      </div>

      {/* Add custom log form */}
      {showAddForm && (
        <form onSubmit={handleManualAdd} className="p-4 bg-mp-bg border border-mp-blue/15 rounded-xl mb-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[8px] text-mp-muted uppercase font-bold block">Duración (minutos)</label>
              <input 
                id="log-duration-input"
                type="number" 
                min="1" 
                max="120"
                value={customMinutes}
                onChange={(e) => setCustomMinutes(Number(e.target.value))}
                className="w-full bg-mp-bg border border-mp-blue/15 rounded px-2 py-1.5 focus:outline-none focus:border-mp-fuchsia/50 text-mp-text"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-[8px] text-mp-muted uppercase font-bold block">Proyecto / Tarea</label>
              <input 
                id="log-notes-input"
                type="text" 
                placeholder="Diseño UI, Desarrollo backend..."
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                className="w-full bg-mp-bg border border-mp-blue/15 rounded px-2 py-1.5 focus:outline-none focus:border-mp-fuchsia/50 text-mp-text"
                required
              />
            </div>
          </div>

          <button 
            id="submit-log-btn"
            type="submit"
            className="w-full bg-gradient-to-r from-mp-blue to-mp-fuchsia text-white font-bold uppercase p-2 rounded text-[10px] tracking-widest transition-all cursor-pointer shadow-glow-blue/15 active:scale-95"
          >
            Registrar Sesión Manual
          </button>
        </form>
      )}

      {/* History log block */}
      <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1 scrollbar-thin">
        {profileLogs.length === 0 ? (
          <div className="p-6 text-center border border-dashed border-mp-blue/10 rounded-xl text-mp-muted italic">
            No hay registros de tiempo todavía. Inicia el modo Pomodoro o añade un registro manual para catalogar tus avances de hoy.
          </div>
        ) : (
          profileLogs.map((log) => {
            const date = new Date(log.timestamp);
            const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            return (
              <div 
                key={log.id} 
                className="p-3 bg-mp-bg/30 rounded-xl border border-mp-blue/10 flex items-center justify-between hover:border-mp-fuchsia/30 transition-all"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-1 px-1.5 rounded-md bg-mp-bg border border-mp-blue/15 flex flex-col items-center justify-center text-center">
                    <Hourglass className="w-3.5 h-3.5 text-mp-fuchsia" />
                    <span className="text-[8px] font-bold text-mp-blue mt-0.5 tabular-nums">{log.durationMinutes}m</span>
                  </div>
                  <div>
                    <span className="font-bold text-mp-text block text-[11px] leading-tight">
                      {log.notes}
                    </span>
                    <span className="text-[8px] text-mp-muted block mt-0.5 uppercase">
                      {timeStr} • M&P Timekeeper
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-1 bg-emerald-950/20 border border-emerald-500/20 px-2 py-1 rounded text-[8px] text-emerald-400 uppercase font-black">
                  <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                  <span>Sinc</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Motivational marketing phrase */}
      <div className="mt-5 p-3.5 bg-mp-bg border border-mp-blue/10 rounded-xl text-center">
        <div className="flex items-center justify-center space-x-1.5 text-[9px] text-mp-blue font-bold uppercase mb-1">
          <Award className="w-3.5 h-3.5 text-mp-fuchsia animate-pulse" />
          <span>Misión de Enfoque M&P</span>
        </div>
        <p className="text-[10px] text-mp-muted italic leading-relaxed">
          &quot;El futuro no se construye cansado, toma un respiro de 5 minutos cuando completes tus esferas.&quot;
        </p>
      </div>
    </div>
  );
}
