/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ClockProvider, useClock } from './context/ClockContext';
import { ClockDirection } from './types';

// Layouts importing
import GrandmasterSteel from './components/layouts/GrandmasterSteel';
import NeonMatrix from './components/layouts/NeonMatrix';
import MinimalistOrbit from './components/layouts/MinimalistOrbit';
import BlueprintEngineer from './components/layouts/BlueprintEngineer';
import GravityLiquid from './components/layouts/GravityLiquid';
import DigitalModern from './components/layouts/DigitalModern';

// Custom Modules importing
import PersonalizationSuite from './components/PersonalizationSuite';
import CommandCenter from './components/CommandCenter';
import AuthPanel from './components/AuthPanel';
import CollectorLog from './components/CollectorLog';
import MPLogo from './components/MPLogo';
import LiveChronographViewer from './components/LiveChronographViewer';
import AtelierSettings from './components/AtelierSettings';
import FullscreenTheater from './components/FullscreenTheater';

// Lucide Icons
import { 
  HelpCircle, 
  Award, 
  Pocket, 
  Eye, 
  Sliders, 
  Palette, 
  Watch, 
  BookOpen, 
  Settings,
  CircleDot,
  CloudLightning,
  Sparkles,
  Maximize,
  Minimize
} from 'lucide-react';
import { audioEngine } from './utils/AudioEngine';

function ClockDashboard() {
  const { 
    activeLayout, 
    setActiveLayout, 
    direction, 
    userProfile, 
    addFavorite, 
    removeFavorite, 
    preferences 
  } = useClock();

  const [audioStarted, setAudioStarted] = useState(false);
  const [showFaq, setShowFaq] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Sync actual fullscreen state with browser changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    audioEngine.playCaseFlip();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch((err) => console.error("Fullscreen error:", err));
    } else {
      document.exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch((err) => console.error("Exit fullscreen error:", err));
    }
  };
  
  // Custom Screen states
  const [activeTab, setActiveTab] = useState<'watch' | 'personalize' | 'command' | 'logs'>('watch');

  // Swiss collector references
  const layoutSpecs = {
    salmon: {
      name: "The Grandmaster Steel",
      reference: "Ref. 5270P-04",
      casing: "Acero Pulido 316L y platino macizo con diamante incrustado",
      crystal: "Cristal de Zafiro abombado con doble tratamiento antirreflejante",
      calibre: "Calibre CH 29-535 PS Q, carga manual con rueda de pilares",
      details: "Inspirado en la alta relojería clásica genevesa con esfera color salmón de lujo o ébano profundo. Una pieza distinguida con el más alto nivel de pulido manual."
    },
    cyber: {
      name: "Neon Matrix (Cyberpunk)",
      reference: "Ref. XB-2099",
      casing: "Titanio forjado al carbono con recubrimiento DLC negro profundo",
      crystal: "Polímero de Zafiro reforzado con rejilla holográfica integrada",
      calibre: "Intel-T1000 de oscilación atómica con acoplamiento reversivo",
      details: "Código digital en cascada neón verde-fucsia en terminal de comando. Al encender el temporizador Pomodoro, todo el flujo de código transmuta su tono a rojo láser alertando sincronización de enfoque."
    },
    minimal: {
      name: "The Minimalist Orbit",
      reference: "Ref. ORB-01M",
      casing: "Aluminio aeroespacial anodizado mate con pulido de arena fina",
      crystal: "Vidrio templado con reducción de refracción espectral",
      calibre: "E_Dial-600 sin manecillas físicas, bobinas magnéticas flotantes",
      details: "Sin números ni índices. Tres órbitas luminosas concéntricas de escala decreciente se van completando con el paso del tiempo. En modo contador, las órbitas se drenan hacia atrás en una sutil cuenta regresiva."
    },
    blueprint: {
      name: "Blueprint Engineer",
      reference: "Ref. ENG-408",
      casing: "Acero cepillado con marcas de corte industrial grabado por láser",
      crystal: "Cristal acrílico pulido de alta transparencia y cero aumento",
      calibre: "Calibre de engranajes transparentes auto-ensamblados interactivos",
      details: "Fondo técnico azul cianótipo texturizado con líneas de cotas industriales y engranajes mecánicos blancos dentados entrelazados en tiempo real. Al invertir el giro del motor, la tracción mecánica trabaja al revés."
    },
    liquid: {
      name: "Gravity Liquid Capsule",
      reference: "Ref. HG-800",
      casing: "Cápsula de Vidrio Borosilicato reforzado y base de fibra de carbono",
      crystal: "Contenedor hermético sellado al vacío hidrofóbico",
      calibre: "Hg-Fluid 4.0 con imanes dipolares en suspensión",
      details: "Las manecillas convencionales se sustituyen por gotas esféricas de mercurio líquido de color oro y fucsia. Mueve tu ratón sobre el vidrio para simular inclinación de gravedad y agitar las gotas antes de realinearse."
    }
  };

  const currentSpec = layoutSpecs[activeLayout] || layoutSpecs.salmon;

  // Manual trigger for first-tick Web Audio support
  const handleStartAudio = () => {
    audioEngine.playTick(direction === ClockDirection.REVERSE);
    setAudioStarted(true);
  };

  const handleTabChange = (tabId: 'watch' | 'personalize' | 'command' | 'logs') => {
    setActiveTab(tabId);
    // Play professional case flip sound on screen flip
    audioEngine.playCaseFlip();
    if (!audioStarted) {
      setAudioStarted(true);
    }
  };

  const isFav = userProfile?.favorites.includes(activeLayout);

  const toggleFavorite = () => {
    if (!userProfile) return;
    if (isFav) {
      removeFavorite(activeLayout);
    } else {
      addFavorite(activeLayout);
    }
  };

  return (
    <div className="min-h-screen bg-mp-bg text-mp-text font-mono selection:bg-mp-fuchsia/30 selection:text-white flex flex-col justify-between">
      {/* Immersive Fullscreen Theater mode */}
      {isFullscreen && (
        <FullscreenTheater onClose={() => setIsFullscreen(false)} />
      )}
      
      {/* 1. APP BAR HEADER */}
      <header className="border-b border-mp-blue/10 bg-mp-card/90 backdrop-blur-xl sticky top-0 z-40 px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Brand Signature and Interactive Settings Trigger */}
          <div 
            id="brand-signature-container"
            onClick={() => {
              setShowSettings(true);
              audioEngine.playCaseFlip();
              if (!audioStarted) setAudioStarted(true);
            }}
            className="flex items-center space-x-3 cursor-pointer group hover:opacity-95 select-none transition-all"
            title={preferences.language === 'en' ? "Open Settings Calibration" : "Abrir Calibración de Ajustes"}
          >
            <div className="relative">
              <MPLogo className="w-12 h-12 transform group-hover:scale-105 group-hover:rotate-12 duration-500" />
              <div className="absolute -bottom-1 -right-1 bg-gradient-to-r from-mp-blue to-mp-fuchsia text-[7px] text-white px-1.5 py-0.5 rounded-full border border-mp-bg font-black tracking-widest leading-none shadow-md shadow-glow-blue/20">
                SET
              </div>
            </div>
            <div>
              <h1 className="text-[13px] font-black text-white tracking-[0.25em] flex items-center">
                <span>M&P | TIME ARCHITECTS</span>
                <span className="ml-2 text-[8px] px-2 py-0.5 rounded bg-mp-blue/15 border border-mp-blue/25 text-mp-blue font-bold shadow-glow-blue/10">
                  HAUTE CALIBRE
                </span>
              </h1>
              <p className="text-[9px] text-mp-muted uppercase tracking-widest mt-0.5 group-hover:text-mp-fuchsia duration-300">
                {preferences.language === 'en' ? "Manufacture de Haute Horlogerie • Config" : "Manufacture de Haute Horlogerie • Ajustes"}
              </p>
            </div>
          </div>

          {/* Interactive Navigation Tabs for dedicated screens */}
          <nav className="flex items-center justify-center gap-1.5 p-1 bg-mp-bg/60 rounded-xl border border-mp-blue/15 w-full md:w-auto">
            {[
              { id: 'watch', label: '♛ HOME', icon: Watch },
              { id: 'personalize', label: '⚙ CUSTOM', icon: Palette },
              { id: 'command', label: '⏱ TOOLS', icon: Sliders },
              { id: 'logs', label: '📋 BITÁCORA', icon: BookOpen }
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`app-tab-${tab.id}`}
                  onClick={() => handleTabChange(tab.id as any)}
                  className={`flex-1 md:flex-none flex items-center justify-center space-x-1 px-4 py-2.5 rounded-lg text-[9.5px] font-black uppercase transition-all tracking-wider cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-mp-blue to-mp-fuchsia text-white shadow-lg shadow-glow-blue font-extrabold'
                      : 'text-mp-muted hover:text-mp-text hover:bg-mp-card/50'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{tab.label.split(' ')[1]}</span>
                </button>
              );
            })}
          </nav>

          {/* Cloud Synchronization and User profile syncing */}
          <div className="flex items-center space-x-3.5">
            {/* Real-time Fullscreen Button Toggle */}
            <button
              id="header-fullscreen-toggle"
              onClick={toggleFullscreen}
              className="flex items-center justify-center p-2 rounded-full border border-mp-blue/15 bg-mp-bg/50 hover:bg-mp-blue/10 hover:border-mp-fuchsia/40 text-mp-muted hover:text-white transition-all duration-300 active:scale-90 cursor-pointer shadow-glow-blue/5"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Mode"}
            >
              {isFullscreen ? (
                <Minimize className="w-4 h-4 text-mp-fuchsia animate-pulse" />
              ) : (
                <Maximize className="w-4 h-4 text-mp-blue hover:scale-105" />
              )}
            </button>

            <div className="hidden lg:flex flex-col text-right leading-none">
              <span className="text-[9px] text-mp-muted uppercase tracking-widest">CLOUD ENGINE</span>
              <span className="text-[9px] font-bold text-mp-blue mt-1 flex items-center justify-end">
                <span className="w-1.5 h-1.5 rounded-full bg-mp-blue mr-1 animate-pulse" />
                Firestore Syncing
              </span>
            </div>
            
            <AuthPanel />
          </div>

        </div>
      </header>

      {/* 2. TAB CONTROL SCREEN HOUSING */}
      <main className="max-w-7xl mx-auto w-full px-4 py-6 md:px-8 flex-1 flex flex-col justify-center">

        {/* Browser Auto-Play Audio Bypass wind prompt */}
        {!audioStarted && (
          <div className="w-full max-w-md mx-auto mb-6 bg-gradient-to-br from-[#0B1024] to-[#050816] border-2 border-dashed border-mp-blue/35 rounded-2xl p-5 text-center shadow-2xl relative overflow-hidden backdrop-blur-md">
            <div className="absolute top-0 right-0 p-3 opacity-15">
              <Sparkles className="w-20 h-20 text-mp-fuchsia animate-spin-slow" />
            </div>
            <Award className="w-7 h-7 text-mp-fuchsia mx-auto mb-2 animate-bounce" />
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-1">
              DAR INICIO A LA CUERDA SUIZA
            </h4>
            <p className="text-[10px] text-mp-muted leading-relaxed mb-3 font-sans max-w-xs mx-auto">
              Los navegadores exigen interacción para liberar los sonidos mecánicos reales de cuerda y escape de áncora suiza.
            </p>
            <button
              id="wind-mechanism-btn"
              onClick={handleStartAudio}
              className="bg-gradient-to-r from-mp-blue to-mp-fuchsia text-white font-black px-5 py-2.5 text-[10px] rounded-full uppercase tracking-widest transition-all active:scale-95 shadow-glow-blue cursor-pointer"
            >
              ► Activar Escape Acústico
            </button>
          </div>
        )}

        {/* =============================================================== */}
        {/* SCREEN 1: THE HIGH-FIDELITY MAIN WATCH SCREEN                   */}
        {/* =============================================================== */}
        {activeTab === 'watch' && (
          <div className="flex flex-col items-center justify-center animate-fadeIn py-2 md:py-6">
            
            {/* Master Consolidated Live Chronograph Visualizer Suite */}
            <LiveChronographViewer />

            {/* Spec Sheet ribbon underneath clock */}
            <div className="max-w-xl mx-auto w-full mt-6 bg-[#0B1024]/70 border border-mp-blue/15 p-5 rounded-2xl flex flex-col sm:flex-row gap-5 items-center justify-between text-left shadow-2xl">
              <div className="flex-1 space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-[9px] text-[#FF3FB4] font-black uppercase tracking-widest">Calibre Certificado</span>
                  <span className="px-1.5 py-0.5 bg-[#39A0FF]/15 rounded text-[8px] text-mp-blue border border-mp-blue/20 font-bold tracking-wider">{currentSpec.reference}</span>
                </div>
                <h3 className="text-sm font-extrabold text-white">{currentSpec.name}</h3>
                <p className="text-[10.5px] text-mp-muted leading-relaxed font-sans">{currentSpec.details}</p>
              </div>

              <div className="flex flex-col gap-2 w-full sm:w-auto min-w-[160px]">
                {userProfile && (
                  <button
                    id="ribbon-favorite-btn"
                    onClick={toggleFavorite}
                    className={`w-full py-2 px-4 rounded-xl border text-[9px] font-bold uppercase transition-all tracking-wider cursor-pointer ${
                      isFav
                        ? 'bg-mp-fuchsia/15 text-mp-fuchsia border-mp-fuchsia/30'
                        : 'bg-mp-bg border-mp-blue/25 text-mp-muted hover:text-white'
                    }`}
                  >
                    <span>{isFav ? '★ Guardado' : '☆ Agregar a Fav'}</span>
                  </button>
                )}

                <button
                  id="ribbon-faq-btn"
                  onClick={() => setShowFaq(!showFaq)}
                  className="w-full py-2 px-4 bg-mp-bg/60 border border-mp-blue/15 hover:border-mp-blue/30 text-[9px] font-bold uppercase tracking-wider rounded-xl text-mp-text flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-mp-blue" />
                  <span>{showFaq ? 'Cerrar FAQ' : 'Ficha Técnica'}</span>
                </button>
              </div>
            </div>

            {/* FAQ details popup */}
            {showFaq && (
              <div className="w-full max-w-xl mx-auto mt-4 p-5 bg-[#0B1024]/90 rounded-2xl border border-mp-blue/15 text-[11px] text-[#A6B0D3] space-y-3.5 leading-relaxed shadow-xl">
                <div>
                  <span className="text-white font-extrabold uppercase block tracking-wider mb-1">¿Por qué hay un sentido de giro Retro-Reverso?</span>
                  <p className="font-sans">Nuestra manufactura implementa una dirección anti-horaria (giro de derecha a izquierda) para rebelarse ante la convención tradicional del paso del tiempo. Sincroniza al milisegundo tu motor a contramano, ahora con numeración dinámica invertida para máxima legibilidad.</p>
                </div>
                <div className="h-px bg-mp-blue/10" />
                <div>
                  <span className="text-white font-extrabold uppercase block tracking-wider mb-1 font-mono">Especificaciones del Calibre</span>
                  <ul className="list-disc pl-4 space-y-1 font-sans">
                    <li><strong className="text-mp-blue font-mono">Caja:</strong> {currentSpec.casing}</li>
                    <li><strong className="text-mp-blue font-mono">Cristal:</strong> {currentSpec.crystal}</li>
                    <li><strong className="text-mp-blue font-mono">Frecuencia:</strong> 28.800 Alternancias por Hora (4 Hz)</li>
                  </ul>
                </div>
              </div>
            )}

          </div>
        )}

        {/* =============================================================== */}
        {/* SCREEN 2: THE PERSONALIZATION LAB STUDIO                        */}
        {/* =============================================================== */}
        {activeTab === 'personalize' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn py-2">
            
            {/* Live interactive clock preview panel */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center border border-mp-blue/15 bg-gradient-to-b from-[#0B1024]/40 to-transparent p-5 rounded-2xl relative shadow-2xl min-h-[400px]">
              <div className="absolute top-4 left-4 text-[9px] font-black text-mp-fuchsia bg-mp-fuchsia/10 border border-mp-fuchsia/25 px-2.5 py-0.5 rounded-full tracking-widest uppercase animate-pulse">
                ► VISTA EN VIVO (REALTIME)
              </div>

              <div className="w-full flex items-center justify-center transform scale-90 sm:scale-100 transition-all">
                {preferences?.displayType === 'digital' ? (
                  <DigitalModern />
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
            </div>

            {/* Customizer controls module of precision options */}
            <div className="lg:col-span-7">
              <PersonalizationSuite />
            </div>

          </div>
        )}

        {/* =============================================================== */}
        {/* SCREEN 3: CHROMO & RACING MANAGEMENT CENTER                    */}
        {/* =============================================================== */}
        {activeTab === 'command' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn py-2">
            
            {/* Live timers feedback column */}
            <div className="lg:col-span-4 bg-gradient-to-br from-[#0B1024] to-[#050816] p-5 rounded-2xl border border-mp-blue/15 shadow-xl text-center space-y-5">
              <h4 className="text-[10px] uppercase tracking-widest text-[#FF3FB4] font-black block border-b border-white/5 pb-2">
                RECEPTOR HORAS CHRONO
              </h4>
              <div className="w-full flex items-center justify-center p-2">
                {preferences?.displayType === 'digital' ? (
                  <DigitalModern />
                ) : (
                  <div className="transform scale-90">
                    {activeLayout === 'salmon' && <GrandmasterSteel />}
                    {activeLayout === 'cyber' && <NeonMatrix />}
                    {activeLayout === 'minimal' && <MinimalistOrbit />}
                    {activeLayout === 'blueprint' && <BlueprintEngineer />}
                    {activeLayout === 'liquid' && <GravityLiquid />}
                  </div>
                )}
              </div>
              <p className="text-[10.5px] text-[#A6B0D3] leading-relaxed font-sans px-2">
                "Esta consola regula las tracciones del motor (cycles Pomodoro, cuenta regresiva y el cronógrafo premium). Registra la llegada de corredores deportivos desde el módulo derecho."
              </p>
            </div>

            {/* Controls Console */}
            <div className="lg:col-span-8">
              <CommandCenter />
            </div>

          </div>
        )}

        {/* =============================================================== */}
        {/* SCREEN 4: INTUITIVE TRACK LOGS AND SESSIONS                     */}
        {/* =============================================================== */}
        {activeTab === 'logs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn py-2">
            
            <div className="lg:col-span-5 bg-gradient-to-b from-[#0B1024]/90 to-[#050816]/30 p-5 rounded-2xl border border-mp-blue/15 shadow-xl space-y-4">
              <div>
                <span className="text-[9px] text-mp-blue font-black uppercase tracking-widest block">ESPECIFICACIÓN BIOCORP</span>
                <h3 className="text-white font-extrabold text-sm uppercase mt-0.5">Sintonizador Swiss Calibre</h3>
              </div>
              
              <div className="text-[11px] leading-relaxed space-y-3.5 text-[#A6B0D3] font-sans">
                <p>Nuestra plataforma conecta los cronómetros deportivos locales con almacenamiento dinámico, permitiendo un rendimiento de 60fps constantes para atletas y coleccionistas.</p>
                
                <div className="p-3.5 bg-black/40 border border-mp-blue/15 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[8.5px] font-bold text-white uppercase block">BASE DE DATOS</span>
                    <span className="text-[10px] text-emerald-400 font-bold block mt-0.5">• Conexión en la nube local</span>
                  </div>
                  <CloudLightning className="w-5 h-5 text-emerald-400 animate-pulse" />
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] text-[#FF3FB4] uppercase font-bold block font-mono">TICK MECÁNICO OSCILANTE</span>
                  <p className="italic">El ancas suiza simula una frecuencia acústica perfecta que el coleccionista puede silenciar cómodamente en la sección de Cronógrafo.</p>
                </div>
              </div>
            </div>

            {/* Logs Component */}
            <div className="lg:col-span-7">
              <CollectorLog />
            </div>

          </div>
        )}

      </main>

      {/* 3. APP BAR FOOTER */}
      <footer className="border-t border-mp-blue/10 bg-mp-card/40 py-6 text-center text-[#A6B0D3] text-[10px] mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-left font-mono">
            <span className="font-black text-white block tracking-widest text-[9.5px] uppercase">
              M&P | TIME ARCHITECTS GENÈVE
            </span>
            <span className="text-[8.5px] block text-mp-muted mt-1 uppercase leading-snug">
              Simulation de haute horlogerie • All rights reserved &copy; 2026. Powered by React, Recharts & Web Audio APIs.
            </span>
          </div>

          <div className="flex items-center space-x-6 text-[9px] uppercase tracking-widest">
            <span className="hover:text-white transition-colors cursor-pointer" onClick={() => handleTabChange('watch')}>
              COLECCIÓN DE CALIBRES
            </span>
            <span className="text-mp-blue">•</span>
            <span className="hover:text-white transition-colors cursor-pointer" onClick={() => handleTabChange('personalize')}>
              ESPECIFICACIONES DE DISEÑO
            </span>
          </div>
        </div>
      </footer>

      {/* Atelier Geneva Settings and Calibration Dialog Panel */}
      <AtelierSettings 
        isOpen={showSettings} 
        onClose={() => {
          setShowSettings(false);
          audioEngine.playCaseFlip();
        }} 
      />

    </div>
  );
}

export default function App() {
  return (
    <ClockProvider>
      <ClockDashboard />
    </ClockProvider>
  );
}
