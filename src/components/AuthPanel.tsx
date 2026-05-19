/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useClock } from '../context/ClockContext';
import { User, LogIn, LogOut, CheckCircle, RefreshCcw, ShieldCheck } from 'lucide-react';

export default function AuthPanel() {
  const { userProfile, signIn, signOut, cloudSyncing, saveCloudPreferences } = useClock();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg('Por favor ingrese un correo válido');
      return;
    }
    setErrorMsg('');
    try {
      await signIn(email, username);
      setIsOpen(false);
    } catch (err) {
      setErrorMsg('Error al conectar con la base de datos de M&P.');
    }
  };

  return (
    <div className="font-mono">
      {/* Small floating header profile indicator */}
      {userProfile ? (
        <div className="flex items-center space-x-2.5">
          <button 
            id="profile-toggle-active-btn"
            onClick={() => setIsOpen(true)}
            className="flex items-center space-x-2 bg-mp-bg border border-mp-blue/15 hover:border-mp-fuchsia/50 py-1.5 px-3 md:px-4 rounded-full transition-all text-left cursor-pointer"
          >
            <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-mp-fuchsia to-mp-blue flex items-center justify-center text-[9px] font-black text-white">
              {userProfile.username.substr(0, 2).toUpperCase()}
            </div>
            <div className="hidden md:flex flex-col">
              <span className="text-[10px] font-bold text-mp-text leading-tight">
                {userProfile.username}
              </span>
              <span className="text-[8px] text-mp-fuchsia leading-none font-bold">
                Time Collector
              </span>
            </div>
          </button>
        </div>
      ) : (
        <button 
          id="profile-toggle-inactive-btn"
          onClick={() => setIsOpen(true)}
          className="flex items-center space-x-1.5 bg-mp-blue/10 border border-mp-blue/20 hover:bg-mp-blue/20 text-mp-blue py-1.5 px-3.5 rounded-full text-xs font-bold transition-all active:scale-95 cursor-pointer"
        >
          <LogIn className="w-3.5 h-3.5" />
          <span className="tracking-wider">INGRESAR SINC</span>
        </button>
      )}

      {/* Modal drawer overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="relative w-full max-w-md bg-mp-card border border-mp-blue/15 rounded-2xl p-6 md:p-8 shadow-2xl shadow-glow-blue/10">
            
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-mp-text flex items-center space-x-1.5">
                  <ShieldCheck className="w-5 h-5 text-mp-blue" />
                  <span>M&P | CLOUD SECURITY</span>
                </h3>
                <p className="text-[10px] text-mp-muted uppercase tracking-widest mt-1">
                  Sincronización de Colección y Tiempos
                </p>
              </div>
              <button 
                id="close-auth-modal-btn"
                onClick={() => setIsOpen(false)}
                className="text-mp-muted hover:text-mp-text text-lg p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {userProfile ? (
              // Logged in state
              <div className="space-y-6">
                <div className="p-4 bg-mp-bg border border-mp-blue/15 rounded-xl space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-mp-blue to-mp-fuchsia flex items-center justify-center font-bold text-white text-base">
                      {userProfile.username.substr(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-mp-text">{userProfile.username}</h4>
                      <p className="text-[10px] text-mp-muted">{userProfile.email}</p>
                    </div>
                  </div>

                  <div className="h-px bg-mp-blue/15" />

                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="p-2 bg-mp-bg rounded border border-mp-blue/10">
                      <span className="text-[9px] text-mp-muted uppercase block">FAVORITOS</span>
                      <span className="text-sm font-bold text-mp-blue mt-1 block">
                        {userProfile.favorites.length} Diales
                      </span>
                    </div>
                    <div className="p-2 bg-mp-bg rounded border border-mp-blue/10">
                      <span className="text-[9px] text-mp-muted uppercase block">STATUS SINC</span>
                      <span className="text-xs font-bold text-emerald-400 mt-1 flex items-center justify-center space-x-1">
                        <CheckCircle className="w-3 h-3 inline mr-0.5" />
                        <span>Firestore OK</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    id="sync-profile-btn"
                    onClick={saveCloudPreferences}
                    disabled={cloudSyncing}
                    className="flex-1 flex items-center justify-center space-x-2 bg-mp-bg hover:bg-mp-card py-2.5 rounded-lg border border-mp-blue/15 text-xs font-bold text-mp-text transition-all active:scale-95 disabled:opacity-40 cursor-pointer"
                  >
                    <RefreshCcw className={`w-3.5 h-3.5 ${cloudSyncing ? 'animate-spin' : ''}`} />
                    <span>{cloudSyncing ? 'Sincronizando...' : 'Sincronizar Manual'}</span>
                  </button>

                  <button
                    id="sign-out-profile-btn"
                    onClick={() => {
                      signOut();
                      setIsOpen(false);
                    }}
                    className="flex items-center space-x-1.5 bg-[#FF3FB4]/10 border border-[#FF3FB4]/35 hover:bg-[#FF3FB4]/20 text-[#FF3FB4] py-2.5 px-4 rounded-lg text-xs font-bold transition-all cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Salir</span>
                  </button>
                </div>
              </div>
            ) : (
              // Registration / sign up form
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 bg-red-950/40 border border-red-500/20 text-red-400 text-xs rounded-lg">
                    {errorMsg}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] text-mp-muted uppercase tracking-widest font-semibold block">
                    Correo Electrónico
                  </label>
                  <input
                    id="auth-email-input"
                    type="email"
                    placeholder="email@patekmp.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-mp-bg border border-mp-blue/15 text-mp-text text-xs px-3.5 py-3 rounded-lg focus:outline-none focus:border-mp-blue/50"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-mp-muted uppercase tracking-widest font-semibold block">
                    Nombre del Coleccionista (Opcional)
                  </label>
                  <input
                    id="auth-username-input"
                    type="text"
                    placeholder="Patek Master 04"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-mp-bg border border-mp-blue/15 text-mp-text text-xs px-3.5 py-3 rounded-lg focus:outline-none focus:border-mp-blue/50"
                  />
                </div>

                <div className="p-3.5 bg-mp-blue/5 border border-mp-blue/20 rounded-lg">
                  <p className="text-[10px] leading-relaxed text-mp-blue italic font-bold">
                    "Al registrarte, &apos;M&P | Time Architects&apos; guardará de forma inteligente tu catálogo de favoritos, tus sesiones de Pomodoro y configuraciones de giro reverso directamente mediante Firebase."
                  </p>
                </div>

                <button
                  id="submit-auth-form-btn"
                  type="submit"
                  disabled={cloudSyncing}
                  className="w-full bg-gradient-to-r from-mp-blue to-mp-fuchsia text-white font-black tracking-widest py-3 rounded-lg text-xs uppercase shadow-lg shadow-glow-blue transition-all active:scale-95 flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  {cloudSyncing ? (
                    <>
                      <RefreshCcw className="w-3.5 h-3.5 animate-spin mr-1 text-white" />
                      <span>Conectando Servidor...</span>
                    </>
                  ) : (
                    <>
                      <User className="w-3.5 h-3.5 text-white" />
                      <span>Registrar e Ingresar Sinc</span>
                    </>
                  )}
                </button>
              </form>
            )}
            
            {/* Stamp footer */}
            <div className="mt-6 border-t border-mp-blue/10 pt-4 text-center">
              <span className="text-[8px] text-mp-muted uppercase tracking-[0.25em]">
                M&P SWISS SECURITY COMPLIANT PROTOCOLS
              </span>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
