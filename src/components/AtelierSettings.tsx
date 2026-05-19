/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * M&P Haute Horlogerie - Premium Atelier Settings and Fullscreen Manager
 */

import React, { useState, useEffect } from 'react';
import { useClock } from '../context/ClockContext';
import { 
  Maximize, 
  Minimize, 
  Globe, 
  Watch, 
  User, 
  CloudCheck, 
  Clock, 
  Volume2, 
  VolumeX, 
  Grid, 
  Palette, 
  ShieldCheck, 
  LogOut, 
  Smartphone,
  Eye,
  CheckCircle,
  HelpCircle,
  Award,
  Crown
} from 'lucide-react';
import { audioEngine } from '../utils/AudioEngine';
import PremiumCheckoutModal from './PremiumCheckoutModal';

interface AtelierSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AtelierSettings({ isOpen, onClose }: AtelierSettingsProps) {
  const { 
    preferences, 
    updatePreferences, 
    userProfile, 
    cloudSyncing, 
    signIn, 
    signOut, 
    activeLayout, 
    setActiveLayout,
    alarms,
    pomodoroFocusSessionsCount,
    isPremium
  } = useClock();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [lastActiveTimeStr, setLastActiveTimeStr] = useState<string>('---');
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [triggeredLayout, setTriggeredLayout] = useState<'cyber' | 'blueprint' | 'liquid' | ''>('');

  const currentLang = (preferences.language === 'en') ? 'en' : 'es';

  // Master translation dictionary
  const t = {
    es: {
      atelierSettings: "M&P | ATELIER DE CALIBRACIÓN",
      tagline: "Manufactura de Alta Relojería • Ginebra 1845",
      generalPrefs: "Preferencias del Calibre",
      langLabel: "Idioma de Interfaz",
      fullscreen: "Maximizar Pantalla Completa",
      exitFullscreen: "Salir de Pantalla Completa",
      currentTheme: "Acabado de la Caja (Diales)",
      accentColor: "Acento de LED del Dial",
      soundVolume: "Ticks y Escape Mecánico",
      soundMute: "Silenciar Escape Acústico",
      syncStatus: "Copia de Seguridad y Sincronismo",
      loggedUser: "Coleccionista Identificado",
      guest: "Coleccionista No Conectado",
      lastActive: "Última vez en la Nube",
      statusConnected: "Garantía de Sincronía Activa",
      statusOffline: "Modo Local (Simulador Offline)",
      close: "Sellar Calibración",
      activeAlarms: "Alarmas Activas",
      pomodorosDone: "Sesiones de Enfoque",
      notLoggedIn: "Sincronismo no activo. Ingrese sus credenciales para habilitar la base de datos Firestore.",
      emailPlaceholder: "tu@patekmp.com",
      usernamePlaceholder: "Nombre de Colección",
      signInBtn: "Sellar Cuerda en la Nube",
      signOutBtn: "Cerrar Caja",
      layoutSalmon: "Grandmaster Steel (Salmón)",
      layoutCyber: "Neon Matrix (Holograma)",
      layoutMinimal: "Minimal Orbit (Moderno)",
      layoutBlueprint: "Blueprint Engineer (Técnico)",
      layoutLiquid: "Liquid Capsule (Fusión)",
      connectedAs: "Identificado como:",
      activeCollector: "Coleccionista Oro"
    },
    en: {
      atelierSettings: "M&P | CALIBRATION ATELIER",
      tagline: "Haute Horlogerie Manufacture • Geneva 1845",
      generalPrefs: "Calibre Preferences",
      langLabel: "Interface Language",
      fullscreen: "Maximize Full Screen",
      exitFullscreen: "Exit Full Screen",
      currentTheme: "Casing & Dial Finish",
      accentColor: "Dial LED Accent",
      soundVolume: "Ticks & Mechanic Escapement",
      soundMute: "Mute Mechanical Escape",
      syncStatus: "Database Cloud Synchronization",
      loggedUser: "Registered Collector",
      guest: "Unconnected Guest",
      lastActive: "Last Cloud Sync Date",
      statusConnected: "Cloud Synchrony Active",
      statusOffline: "Local Mode (Offline Simulator)",
      close: "Lock Case Calibration",
      activeAlarms: "Active Alarms",
      pomodorosDone: "Completed Focus Cycles",
      notLoggedIn: "Synchrony is not active. Save your settings with real Firestore database.",
      emailPlaceholder: "your@patekmp.com",
      usernamePlaceholder: "Collector Moniker",
      signInBtn: "Sync Calibre with Cloud",
      signOutBtn: "Disconnect Sync",
      layoutSalmon: "Grandmaster Steel (Classic)",
      layoutCyber: "Neon Matrix (Hologram)",
      layoutMinimal: "Minimal Orbit (Avant-Garde)",
      layoutBlueprint: "Blueprint Engineer (Technical)",
      layoutLiquid: "Liquid Capsule (Hg Fluid)",
      connectedAs: "Connected as:",
      activeCollector: "Gold Collector"
    }
  };

  const currentTranslations = t[currentLang];

  // Track actual window fullscreen status changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Update real-time formatted "Última vez" dynamic timestamp
  useEffect(() => {
    if (userProfile) {
      setLastActiveTimeStr(new Date().toLocaleTimeString(currentLang === 'es' ? 'es-ES' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }) + ' UTC');
    } else {
      setLastActiveTimeStr('---');
    }
  }, [userProfile, isOpen, currentLang]);

  // Handle HTML document Fullscreen triggered on click
  const handleToggleFullscreen = () => {
    audioEngine.playCaseFlip();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch((err) => console.error("Could not activate fullscreen:", err));
    } else {
      document.exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch((err) => console.error("Could not disable fullscreen:", err));
    }
  };

  const handleLangToggle = (lang: 'es' | 'en') => {
    audioEngine.playCaseFlip();
    updatePreferences({ language: lang });
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg(currentLang === 'es' ? 'Ingrese un correo válido' : 'Please enter a valid email');
      return;
    }
    setErrorMsg('');
    try {
      await signIn(email, username);
    } catch (err) {
      setErrorMsg(currentLang === 'es' ? 'Error al contactar con la nube M&P' : 'Error connecting to the cloud server');
    }
  };

  if (!isOpen) return null;

  return (
    <div id="atelier-settings-backdrop" className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div 
        id="atelier-settings-modal" 
        className="w-full max-w-2xl bg-gradient-to-br from-[#0B1024] to-[#040612] border-2 border-mp-blue/20 rounded-2xl p-6 md:p-8 shadow-[0_0_50px_rgba(57,160,255,0.15)] relative max-h-[90vh] overflow-y-auto"
      >
        {/* Decorative Dial Indicators */}
        <div className="absolute top-4 right-4 text-mp-muted text-[8px] font-mono select-none opacity-25">
          CHRONOMETRIC CALIBRATION REGISTRY // VER: 4.10
        </div>

        {/* 1. Header Area with Brand Tagline */}
        <div className="flex items-start justify-between border-b border-mp-blue/15 pb-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-mp-blue to-mp-fuchsia flex items-center justify-center font-black text-white shadow-glow-blue select-none">
              M&P
            </div>
            <div>
              <h2 className="text-sm font-black text-white tracking-[0.2em] uppercase">
                {currentTranslations.atelierSettings}
              </h2>
              <p className="text-[10px] text-mp-muted uppercase tracking-widest mt-0.5">
                {currentTranslations.tagline}
              </p>
            </div>
          </div>
          <button 
            id="close-atelier-settings-btn"
            onClick={onClose}
            className="text-mp-muted hover:text-white bg-mp-bg/60 p-2 rounded-full border border-mp-blue/10 hover:border-mp-fuchsia/40 transition-all cursor-pointer text-xs"
          >
            ✕
          </button>
        </div>

        {/* 2. Main Settings Blocks Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* LEFT COL: CALIBRE & THEME PREFERENCES */}
          <div className="space-y-5">
            <h3 className="text-[10px] text-mp-blue font-black uppercase tracking-[0.2em] border-b border-mp-blue/10 pb-1.5 flex items-center">
              <Watch className="w-3.5 h-3.5 mr-1.5" />
              <span>{currentTranslations.generalPrefs}</span>
            </h3>

            {/* A. CAMBIO DE IDIOMA */}
            <div className="space-y-2">
              <label className="text-[9px] text-[#FF3FB4] uppercase tracking-widest font-bold flex items-center">
                <Globe className="w-3 h-3 mr-1.5" />
                {currentTranslations.langLabel}
              </label>
              <div className="flex p-0.5 bg-mp-bg/80 border border-mp-blue/15 rounded-lg">
                <button
                  id="lang-toggle-es-btn"
                  onClick={() => handleLangToggle('es')}
                  className={`flex-1 py-1.5 rounded text-[9.5px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                    currentLang === 'es' 
                      ? 'bg-gradient-to-r from-mp-blue to-mp-fuchsia text-white shadow-md' 
                      : 'text-mp-muted hover:text-white'
                  }`}
                >
                  Español 🇪🇸
                </button>
                <button
                  id="lang-toggle-en-btn"
                  onClick={() => handleLangToggle('en')}
                  className={`flex-1 py-1.5 rounded text-[9.5px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                    currentLang === 'en' 
                      ? 'bg-gradient-to-r from-mp-blue to-mp-fuchsia text-white shadow-md' 
                      : 'text-mp-muted hover:text-white'
                  }`}
                >
                  English 🇬🇧
                </button>
              </div>
            </div>

            {/* B. PANTALLA COMPLETA BUTTON */}
            <div className="space-y-2">
              <label className="text-[9px] text-mp-muted uppercase tracking-widest font-bold block">
                {currentLang === 'es' ? 'Dimensiones del Visor' : 'Viewport Area'}
              </label>
              <button
                id="toggle-fullscreen-btn"
                onClick={handleToggleFullscreen}
                className="w-full flex items-center justify-center space-x-2 bg-[#0B1024] hover:bg-[#121b3d] border border-mp-blue/20 hover:border-mp-blue/40 text-xs text-white font-extrabold py-2.5 px-4 rounded-lg transition-all active:scale-95 cursor-pointer"
              >
                {isFullscreen ? (
                  <>
                    <Minimize className="w-4 h-4 text-[#FF3FB4]" />
                    <span>{currentTranslations.exitFullscreen}</span>
                  </>
                ) : (
                  <>
                    <Maximize className="w-4 h-4 text-mp-blue" />
                    <span>{currentTranslations.fullscreen}</span>
                  </>
                )}
              </button>
            </div>

            {/* C. CAMBIO DE TEMA DIAL */}
            <div className="space-y-2">
              <label className="text-[9px] text-mp-muted uppercase tracking-widest font-bold flex items-center">
                <Palette className="w-3 h-3 mr-1.5" />
                {currentTranslations.currentTheme}
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {[
                  { id: 'salmon', label: currentTranslations.layoutSalmon },
                  { id: 'cyber', label: currentTranslations.layoutCyber, premium: true },
                  { id: 'minimal', label: currentTranslations.layoutMinimal },
                  { id: 'blueprint', label: currentTranslations.layoutBlueprint, premium: true },
                  { id: 'liquid', label: currentTranslations.layoutLiquid, premium: true }
                ].map((item) => (
                  <button
                    key={item.id}
                    id={`theme-select-${item.id}-btn`}
                    onClick={() => {
                      const premiumLayouts = ['cyber', 'blueprint', 'liquid'];
                      if (premiumLayouts.includes(item.id) && !isPremium) {
                        setTriggeredLayout(item.id as any);
                        setIsUpgradeOpen(true);
                        audioEngine.playCaseFlip();
                        return;
                      }
                      setActiveLayout(item.id as any);
                      audioEngine.playCaseFlip();
                    }}
                    className={`w-full py-2 px-3 rounded-lg text-left text-[10px] uppercase font-bold border transition-all cursor-pointer flex items-center justify-between ${
                      activeLayout === item.id 
                        ? 'bg-mp-blue/10 border-mp-blue text-white font-black' 
                        : 'bg-mp-bg/40 border-mp-blue/10 text-mp-muted hover:text-white hover:border-mp-blue/20'
                    }`}
                  >
                    <span className="flex items-center space-x-1.5">
                      <span>{item.label}</span>
                      {item.premium && !isPremium && (
                        <span className="text-[7.5px] bg-[#FF3FB4]/15 border border-[#FF3FB4]/35 px-1.5 py-0.5 rounded text-[#FF3FB4] uppercase tracking-wider font-extrabold flex items-center gap-0.5">
                          <Crown className="w-2.5 h-2.5 text-[#FF3FB4]" />
                          <span>Prestigio</span>
                        </span>
                      )}
                    </span>
                    {activeLayout === item.id && (
                      <span className="w-1.5 h-1.5 rounded-full bg-mp-blue shadow-glow-blue" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* D. AUDIO SLIDER (Ticks Escapement) */}
            <div className="space-y-2 bg-[#02030a] p-3 rounded-xl border border-mp-blue/10">
              <div className="flex justify-between items-center text-[9px] text-mp-muted uppercase tracking-widest font-bold">
                <span className="flex items-center">
                  <Volume2 className="w-3 h-3 mr-1" />
                  {currentTranslations.soundVolume}
                </span>
                <span className="text-white font-mono">{Math.round(preferences.soundVolume * 100)}%</span>
              </div>
              <input
                id="settings-audio-volume-range"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={preferences.soundVolume}
                onChange={(e) => updatePreferences({ soundVolume: parseFloat(e.target.value) })}
                className="w-full accent-mp-blue bg-[#101426] h-1 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[8px] text-mp-muted">
                <span>0.0 (OFF)</span>
                <span>1.0 (MAX)</span>
              </div>
            </div>

          </div>

          {/* RIGHT COL: DATABASE, AUTH & REAL-TIME STATUS */}
          <div className="space-y-5">
            <h3 className="text-[10px] text-[#FF3FB4] font-black uppercase tracking-[0.2em] border-b border-mp-blue/10 pb-1.5 flex items-center">
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
              <span>{currentTranslations.syncStatus}</span>
            </h3>

            {/* Account Metadata / Real-Time Sync Indicator */}
            <div className="p-4 bg-mp-bg/90 border border-mp-blue/15 rounded-xl space-y-3 relative overflow-hidden">
              <div className="absolute top-2 right-2 flex items-center space-x-1">
                <span className={`w-2 h-2 rounded-full ${userProfile ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                <span className="text-[8px] text-mp-muted font-bold block uppercase tracking-wider">
                  {userProfile ? 'CONNECTED' : 'STANDBY'}
                </span>
              </div>

              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-mp-blue to-[#FF3FB4] flex items-center justify-center font-bold text-white text-xs select-none">
                  {userProfile ? userProfile.username.substr(0, 2).toUpperCase() : 'G'}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    {userProfile ? currentTranslations.loggedUser : currentTranslations.guest}
                  </h4>
                  <p className="text-[9px] text-mp-muted truncate max-w-[200px]">
                    {userProfile ? userProfile.email : 'atelier_guest@patekmp.com'}
                  </p>
                </div>
              </div>

              {/* Dynamic Last Active Tag */}
              <div className="grid grid-cols-2 gap-2 text-center text-[10px] pt-1">
                <div className="p-2 bg-[#02030a] rounded border border-mp-blue/10">
                  <span className="text-[8.5px] text-mp-muted uppercase block tracking-wider">{currentTranslations.lastActive}</span>
                  <span className="text-[10px] font-bold text-mp-blue block mt-1">
                    {lastActiveTimeStr}
                  </span>
                </div>
                <div className="p-2 bg-[#02030a] rounded border border-mp-blue/10">
                  <span className="text-[8.5px] text-mp-muted uppercase block tracking-wider font-semibold">{currentTranslations.activeCollector}</span>
                  <span className="text-[10px] font-bold text-emerald-400 mt-1 block flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 inline mr-1 text-emerald-400" />
                    <span>Lvl 24</span>
                  </span>
                </div>
              </div>

              {/* Connected collectors items overview */}
              {userProfile && (
                <div className="border-t border-mp-blue/10 pt-3 flex justify-between text-[10px]">
                  <span className="text-mp-muted">{currentTranslations.activeAlarms}:</span>
                  <span className="text-white font-extrabold">{alarms.filter(a => a.active).length} / {alarms.length}</span>
                </div>
              )}
              {userProfile && (
                <div className="flex justify-between text-[10px]">
                  <span className="text-mp-muted">{currentTranslations.pomodorosDone}:</span>
                  <span className="text-[#FF3FB4] font-extrabold">{pomodoroFocusSessionsCount} ciclos</span>
                </div>
              )}
            </div>

            {/* REAL DATABASE & AUTHENTICATION CONNECTION WINDOW */}
            {userProfile ? (
              // Connected Sign Out trigger
              <div className="space-y-3">
                <div className="p-3 bg-emerald-950/20 border border-emerald-500/25 rounded-xl flex items-start space-x-2.5">
                  <CloudCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-[10px] leading-relaxed text-emerald-300 font-sans">
                    {currentTranslations.statusConnected}. {currentLang === 'es' 
                      ? 'Tus movimientos de corona reverso, favoritos y alarmas sincronizan de forma segura con la base de datos Firestore de Google.' 
                      : 'Your counter-clockwise parameters, alarms, and favorite dials are backed up instantly into Google Firestore.'}
                  </p>
                </div>
                
                <button
                  id="atelier-signout-btn"
                  onClick={signOut}
                  className="w-full flex items-center justify-center space-x-1.5 bg-[#FF3FB4]/10 border border-[#FF3FB4]/30 hover:bg-[#FF3FB4]/20 text-[#FF3FB4] py-2.5 px-4 rounded-lg text-xs font-bold transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{currentTranslations.signOutBtn}</span>
                </button>
              </div>
            ) : (
              // Auth Registry Input Form
              <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                <p className="text-[9px] text-mp-muted leading-relaxed uppercase tracking-wide">
                  {currentTranslations.notLoggedIn}
                </p>

                {errorMsg && (
                  <div className="p-2.5 bg-red-950/40 border border-red-500/20 text-red-400 text-xs rounded-lg">
                    {errorMsg}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[9px] text-[#39A0FF] font-bold uppercase tracking-widest block">
                    {currentLang === 'es' ? 'Correo Electrónico' : 'Email Address'}
                  </label>
                  <input
                    id="atelier-email-input"
                    type="email"
                    placeholder={currentTranslations.emailPlaceholder}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-mp-bg border border-mp-blue/15 text-white text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:border-mp-blue/50 font-mono"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-mp-muted font-bold uppercase tracking-widest block">
                    {currentLang === 'es' ? 'Apodo de Colección (Opcional)' : 'Collector Moniker (Optional)'}
                  </label>
                  <input
                    id="atelier-username-input"
                    type="text"
                    placeholder={currentTranslations.usernamePlaceholder}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-mp-bg border border-mp-blue/15 text-white text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:border-mp-blue/50 font-mono"
                  />
                </div>

                <button
                  id="atelier-signin-btn"
                  type="submit"
                  disabled={cloudSyncing}
                  className="w-full bg-gradient-to-r from-mp-blue to-mp-fuchsia text-white font-extrabold py-3 rounded-lg text-xs tracking-wider uppercase shadow-lg shadow-glow-blue cursor-pointer flex items-center justify-center space-x-1.5"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{cloudSyncing ? '...' : currentTranslations.signInBtn}</span>
                </button>
              </form>
            )}

          </div>

        </div>

        {/* 3. Global seal and Calibration footer */}
        <div className="mt-8 border-t border-mp-blue/15 pt-5 text-center flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <Award className="w-4 h-4 text-[#FF3FB4]" />
            <span className="text-[9px] text-mp-muted uppercase tracking-[0.15em] font-sans">
              Swiss Chronometre Certified • Geneva Seal Audited
            </span>
          </div>

          <button
            id="save-atelier-settings-btn"
            onClick={onClose}
            className="w-full sm:w-auto bg-gradient-to-r from-mp-blue to-[#8F5CFF] text-white px-6 py-2.5 rounded-lg text-[10px] uppercase font-black tracking-widest transition-all hover:shadow-[0_0_15px_rgba(57,160,255,0.4)] cursor-pointer"
          >
            ✓ {currentTranslations.close}
          </button>
        </div>

      </div>

      {/* Premium Checkout modal portal overlay inside Settings Calibration */}
      <PremiumCheckoutModal 
        isOpen={isUpgradeOpen} 
        onClose={() => setIsUpgradeOpen(false)} 
        triggeredByLayoutId={triggeredLayout} 
      />
    </div>
  );
}
