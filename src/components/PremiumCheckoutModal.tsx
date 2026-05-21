/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useClock } from '../context/ClockContext';
import { ClockLayoutId } from '../types';
import { clockLayouts, getClockLayout } from '../layoutRegistry';
import { audioEngine } from '../utils/AudioEngine';
import { 
  Sparkles, 
  CheckCircle2, 
  CreditCard, 
  ShieldCheck, 
  Coins, 
  Code, 
  Layers, 
  Tv, 
  Crown, 
  ArrowRight,
  Info,
  KeyRound,
  Database
} from 'lucide-react';

interface PremiumCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  triggeredByLayoutId?: ClockLayoutId | '';
}

export default function PremiumCheckoutModal({ isOpen, onClose, triggeredByLayoutId = '' }: PremiumCheckoutModalProps) {
  const { isPremium, setPremium, preferences } = useClock();
  const premiumLayoutNames = clockLayouts.filter((layout) => layout.premium).map((layout) => layout.name);

  // Selected subscription tier
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');
  
  // Custom states for the high-end credit card form
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  
  // Interaction & transaction statuses
  const [isProcessing, setIsProcessing] = useState(false);
  const [successAnimation, setSuccessAnimation] = useState(false);
  const [activeTab, setActiveTab] = useState<'checkout' | 'devGuide'>('checkout');

  if (!isOpen) return null;

  // Format card number with spacing spaces matching professional checkout flows
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    const parts = value.match(/.{1,4}/g) || [];
    setCardNumber(parts.join(' '));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length > 2) {
      setCardExpiry(value.slice(0, 2) + '/' + value.slice(2));
    } else {
      setCardExpiry(value);
    }
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 3);
    setCardCvv(value);
  };

  // Process payment simulation
  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    audioEngine.playCaseFlip();

    // High fidelity load response
    setTimeout(() => {
      setIsProcessing(false);
      setSuccessAnimation(true);
      setPremium(true);
      audioEngine.playPremiumChime();
    }, 1800);
  };

  const handleDemoUnlock = () => {
    setSuccessAnimation(true);
    setPremium(true);
    audioEngine.playPremiumChime();
  };

  return (
    <div id="premium-checkout-backdrop" className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div 
        id="premium-checkout-surface" 
        className="w-full max-w-4xl bg-gradient-to-br from-[#0c122b] to-[#040612] border-2 border-mp-blue/35 rounded-2xl p-5 md:p-8 shadow-[0_0_80px_rgba(255,63,180,0.2)] relative max-h-[92vh] overflow-y-auto font-mono text-white"
      >
        {/* Elite Glowing Badge Header */}
        <div className="absolute top-4 right-10 flex items-center space-x-1.5 bg-mp-fuchsia/15 border border-mp-fuchsia/30 px-3 py-1 rounded-full text-[8.5px] tracking-widest text-[#FF3FB4] uppercase font-bold animate-pulse">
          <Crown className="w-3 h-3 text-[#FF3FB4]" />
          <span>M&P MEMBER UPGRADE</span>
        </div>

        {/* Modal close */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-mp-muted hover:text-white bg-mp-bg/60 p-2 rounded-full border border-mp-blue/10 hover:border-mp-fuchsia/40 transition-all cursor-pointer text-xs"
        >
          ✕
        </button>

        {/* 1. Header Area block */}
        <div className="border-b border-mp-blue/15 pb-4 mb-6">
          <h2 className="text-sm md:text-base font-black tracking-[0.25em] text-white flex items-center">
            <Sparkles className="w-5 h-5 text-mp-fuchsia mr-2 animate-bounce" />
            <span>M&P HAUTE HORLOGERIE PREMIUM</span>
          </h2>
          <p className="text-[10px] text-mp-muted uppercase mt-1 tracking-widest leading-relaxed">
            Elimina la publicidad de tus visores y desbloquea el calibre de manufactura completa.
          </p>
        </div>

        {/* 2. Switcher tabs (Checkout Sandbox vs. Technical Implementation Blueprint) */}
        <div className="flex bg-[#040612] rounded-xl p-1 border border-mp-blue/15 mb-6">
          <button
            onClick={() => setActiveTab('checkout')}
            className={`flex-1 py-2 rounded-lg text-[9.5px] font-black uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center space-x-2 ${
              activeTab === 'checkout'
                ? 'bg-gradient-to-r from-[#FF3FB4] to-[#8F5CFF] text-white shadow-lg'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Pasarela Simulada (Adquirir)</span>
          </button>
          <button
            onClick={() => setActiveTab('devGuide')}
            className={`flex-1 py-2 rounded-lg text-[9.5px] font-black uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center space-x-2 ${
              activeTab === 'devGuide'
                ? 'bg-gradient-to-r from-mp-blue to-[#1e40af] text-white shadow-lg'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>¿Cómo se programa esto con Stripe? (Guía de Código)</span>
          </button>
        </div>

        {/* 3. SCREEN A: CHANNELS TAB */}
        {activeTab === 'checkout' && (
          <>
            {successAnimation ? (
              // PURCHASE SUCCESS SCREEN
              <div className="text-center py-10 px-4 space-y-6 animate-scaleUp">
                <div className="w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 animate-pulse" />
                </div>
                
                <div>
                  <h3 className="text-base font-black text-white uppercase tracking-widest">
                    🎉 ¡CALIBRE PRESTIGIO ADQUIRIDO!
                  </h3>
                  <p className="text-xs text-emerald-300 mt-2 max-w-md mx-auto leading-relaxed">
                    Suscripción activada con éxito. Has desbloqueado las plantillas especiales, eliminado toda publicidad de la interfaz y configurado tu estatus de Miembro Elite M&P.
                  </p>
                </div>

                <div className="bg-[#02040c] border border-emerald-500/20 max-w-md mx-auto p-4 rounded-xl text-left space-y-2 text-[10px]">
                  <div className="flex justify-between border-b border-white/5 pb-2 text-zinc-400 uppercase font-black tracking-wider">
                    <span>Estatus de Factura</span>
                    <span className="text-emerald-400">PAGADO (SIMULADOR)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Servicio:</span>
                    <span className="text-white">M&P Atelier Premium Pass</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sujeto de Factura:</span>
                    <span className="text-white font-mono">{selectedPlan === 'yearly' ? '$11.88 USD Facturado Anualmente' : '$1.99 USD Facturado Mensual'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Mecanismos habilitados:</span>
                    <span className="text-mp-fuchsia">Ad free + Todo Calibres (Neon/Liquid/Eng)</span>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  className="bg-gradient-to-r from-emerald-500 to-[#00fa80] hover:shadow-lg text-white font-black px-8 py-3 rounded-full text-[10.5px] uppercase tracking-widest cursor-pointer scale-102 hover:scale-105 duration-300 transform"
                >
                  Regresar a la Manufactura
                </button>
              </div>
            ) : (
              // CHECKOUT FORM AND SHOWCASE INDEX
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* UPGRADE DETAILS COL (5 spans) */}
                <div className="lg:col-span-5 space-y-4">
                  <span className="text-[9.5px] font-black text-mp-fuchsia uppercase tracking-widest block">
                    Beneficios del Pase Premium
                  </span>

                  {triggeredByLayoutId && (
                    <div className="p-3.5 bg-mp-fuchsia/10 border border-[#FF3FB4]/35 rounded-xl text-[10.5px] leading-relaxed text-[#FF3FB4]">
                      El diseno {getClockLayout(triggeredByLayoutId).name} requiere el pase de manufactura premium.
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-start space-x-3.5 p-3 bg-[#030614]/80 border border-mp-blue/15 rounded-xl">
                      <div className="w-8 h-8 rounded-full bg-mp-blue/10 flex items-center justify-center shrink-0 border border-mp-blue/20">
                        <Layers className="w-4 h-4 text-mp-blue" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">{premiumLayoutNames.length} Esferas de Lujo Adicionales</h4>
                        <p className="text-[10px] text-zinc-400 font-sans mt-0.5 leading-relaxed">
                          {premiumLayoutNames.join(', ')}.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3.5 p-3 bg-[#030614]/80 border border-mp-blue/15 rounded-xl">
                      <div className="w-8 h-8 rounded-full bg-[#FF3FB4]/10 flex items-center justify-center shrink-0 border border-[#FF3FB4]/20">
                        <Tv className="w-4 h-4 text-[#FF3FB4]" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">Cero Publicidad (Ads Block)</h4>
                        <p className="text-[10px] text-zinc-400 font-sans mt-0.5 leading-relaxed">
                          Adiós a los banners promocionales y anuncios en el pie de página de la aplicación para una navegación libre.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3.5 p-3 bg-emerald-950/10 border border-emerald-500/10 rounded-xl">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 border border-emerald-500/20">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">Acceso a Multi-dispositivos</h4>
                        <p className="text-[10px] text-zinc-400 font-sans mt-0.5 leading-relaxed">
                          Sincroniza tus alarmas avanzadas de calibración y ajustes de sintonía en computadoras, tabletas y teléfonos en vivo.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Pricing Comparison selector cards block */}
                  <div className="pt-2">
                    <span className="text-[8.5px] font-bold text-mp-blue uppercase tracking-widest block mb-2">
                      Selecciona tu plan de suscripción
                    </span>

                    <div className="grid grid-cols-2 gap-3">
                      {/* Plan A: Anual */}
                      <div 
                        onClick={() => {
                          setSelectedPlan('yearly');
                          audioEngine.playCaseFlip();
                        }}
                        className={`p-3 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                          selectedPlan === 'yearly'
                            ? 'border-emerald-400 bg-emerald-500/5 shadow-md shadow-emerald-400/5'
                            : 'border-mp-blue/15 bg-mp-bg hover:border-mp-blue/20'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-[8px] bg-emerald-500 text-black px-1.5 py-0.5 rounded font-black tracking-widest leading-none">50% AHORRO</span>
                          <input 
                            type="radio" 
                            name="plan-select" 
                            checked={selectedPlan === 'yearly'} 
                            onChange={() => {}}
                            className="accent-emerald-400"
                          />
                        </div>
                        <div className="mt-2 text-left">
                          <span className="text-[9.5px] font-black uppercase text-zinc-200 block">Plan Anual</span>
                          <span className="text-lg font-black text-white block mt-1 tabular-nums">$0.99<span className="text-[10px] text-zinc-400 font-mono">/mes</span></span>
                          <span className="text-[8px] text-[#A6B0D3] block mt-0.5 leading-relaxed">Billed annually ($11.88 USD)</span>
                        </div>
                      </div>

                      {/* Plan B: Mensual */}
                      <div 
                        onClick={() => {
                          setSelectedPlan('monthly');
                          audioEngine.playCaseFlip();
                        }}
                        className={`p-3 rounded-xl border flex flex-col justify-between cursor-pointer transition-all ${
                          selectedPlan === 'monthly'
                            ? 'border-mp-fuchsia bg-[#FF3FB4]/5 shadow-md shadow-[#FF3FB4]/5'
                            : 'border-mp-blue/15 bg-mp-bg hover:border-mp-blue/20'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-[8px] bg-zinc-800 text-zinc-300 px-1.5 py-0.5 rounded font-black tracking-widest leading-none">REGULAR</span>
                          <input 
                            type="radio" 
                            name="plan-select" 
                            checked={selectedPlan === 'monthly'} 
                            onChange={() => {}}
                            className="accent-mp-fuchsia"
                          />
                        </div>
                        <div className="mt-2 text-left">
                          <span className="text-[9.5px] font-black uppercase text-zinc-200 block">Plan Mensual</span>
                          <span className="text-lg font-black text-white block mt-1 tabular-nums">$1.99<span className="text-[10px] text-zinc-400 font-mono">/mes</span></span>
                          <span className="text-[8px] text-[#A6B0D3] block mt-0.5 leading-relaxed">Cancel anytime dynamically</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* INTERACTIVE BILLING CHECKOUT MODULE (7 spans) */}
                <form onSubmit={handleCheckoutSubmit} className="lg:col-span-7 bg-[#050816]/70 border border-mp-blue/20 p-5 md:p-6 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-mp-blue/10 pb-3">
                    <span className="text-[10px] font-extrabold text-white uppercase tracking-widest flex items-center">
                      <CreditCard className="w-4 h-4 text-mp-blue mr-2" />
                      Pasarela Escrow Segura
                    </span>
                    <span className="text-[8.5px] text-zinc-500 font-sans">
                      🔒 Encriptación AES de 256 bits
                    </span>
                  </div>

                  <div className="space-y-3.5 text-left">
                    {/* Tarjeta de crédito */}
                    <div className="space-y-1">
                      <label className="text-[9px] text-[#39A0FF] font-bold uppercase tracking-widest block">
                        Número de Tarjeta Credito/Debito
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="4000 1234 5678 9010"
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          className="w-full bg-mp-bg border border-mp-blue/25 focus:border-mp-fuchsia text-white rounded-lg px-3.5 py-2.5 text-xs font-mono tracking-widest placeholder-zinc-700 focus:outline-none"
                          required
                        />
                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center space-x-1 opacity-60">
                          <Coins className="w-4 h-4 text-[#FF3FB4]" />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Vencimiento */}
                      <div className="space-y-1">
                        <label className="text-[9px] text-mp-muted font-bold uppercase tracking-widest block">
                          Vencimiento (MM/AA)
                        </label>
                        <input
                          type="text"
                          placeholder="12/28"
                          value={cardExpiry}
                          onChange={handleExpiryChange}
                          className="w-full bg-mp-bg border border-mp-blue/25 focus:border-mp-fuchsia text-white rounded-lg px-3 py-2.5 text-xs font-mono tracking-widest placeholder-zinc-700 focus:outline-none"
                          required
                        />
                      </div>

                      {/* Código de seguridad */}
                      <div className="space-y-1">
                        <label className="text-[9px] text-mp-muted font-bold uppercase tracking-widest block">
                          CVV (3 Dígitos)
                        </label>
                        <input
                          type="password"
                          placeholder="***"
                          value={cardCvv}
                          onChange={handleCvvChange}
                          className="w-full bg-mp-bg border border-mp-blue/25 focus:border-mp-fuchsia text-white rounded-lg px-3 py-2.5 text-xs font-mono tracking-widest placeholder-zinc-700 focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    {/* Nombre del titular */}
                    <div className="space-y-1">
                      <label className="text-[9px] text-mp-muted font-bold uppercase tracking-widest block">
                        Nombre en la Tarjeta
                      </label>
                      <input
                        type="text"
                        placeholder="ALTA MANUFACTURA SUIZA"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        className="w-full bg-mp-bg border border-mp-blue/25 focus:border-mp-fuchsia text-white rounded-lg px-3 py-2.5 text-xs font-mono placeholder-zinc-700 uppercase focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  {/* Dynamic Pricing checkout call to action bar */}
                  <div className="p-3.5 bg-mp-bg border border-mp-blue/15 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="text-[8px] text-mp-muted uppercase block tracking-wider">Total a Facturar Hoy:</span>
                      <span className="text-sm font-black text-white tabular-nums">
                        {selectedPlan === 'yearly' ? '$11.88 USD' : '$1.99 USD'}
                      </span>
                    </div>
                    <div className="text-right text-[8px] text-emerald-400 font-bold uppercase">
                      ✓ Acceso premium de por vida en este demo.
                    </div>
                  </div>

                  {/* Submission and Bypass triggers */}
                  <div className="space-y-2">
                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full bg-gradient-to-r from-mp-fuchsia to-mp-blue text-white font-extrabold py-3.5 rounded-lg text-xs uppercase tracking-widest transition-all cursor-pointer shadow-lg shadow-glow-fuchsia duration-300 transform active:scale-98 flex items-center justify-center space-x-2"
                    >
                      {isProcessing ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-t-transparent border-white rounded-full animate-spin mr-2" />
                          <span>Procesando con Pasarela M&P...</span>
                        </>
                      ) : (
                        <>
                          <span>Pagar y Configurar Premium</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleDemoUnlock}
                      className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 py-1.5 rounded text-[8px] uppercase tracking-widest cursor-pointer font-bold transition-all text-center block"
                    >
                      ⚡ Omitir pago en el simulador y desbloquear con 1 Clic
                    </button>
                  </div>
                </form>

              </div>
            )}
          </>
        )}

        {/* 4. SCREEN B: DEVELOPMENT BLUEPRINTS TECHNICAL TABS */}
        {activeTab === 'devGuide' && (
          <div className="space-y-5 text-left animate-fadeIn">
            
            <div className="p-4 bg-mp-blue/10 border border-mp-blue/30 rounded-xl flex items-start space-x-3.5">
              <Info className="w-5 h-5 text-mp-blue shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="text-white font-bold text-xs uppercase block tracking-wide">¿Cómo se estructura esta monetización en tu producción real?</span>
                <p className="text-[10.5px] leading-relaxed text-[#A6B0D3] font-sans">
                  Para monetizar de verdad con tus plantillas de pago y remover publicidad, la herramienta estándar y de mayor seguridad mundial es <b>Stripe Billing & Subscriptions</b> combinado con <b>Google Cloud Firestore (Firebase)</b>. Aquí tienes la guía técnica paso a paso para activarlo en tu proyecto.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-3 bg-[#030614] border border-mp-blue/15 rounded-xl">
                <div className="flex items-center space-x-2 mb-1.5">
                  <KeyRound className="w-4 h-4 text-mp-fuchsia" />
                  <span className="text-white font-bold text-[10px] uppercase">1. Precios de Stripe</span>
                </div>
                <p className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                  Creas un producto de suscripción en tu portal de Stripe. Defínelo con dos precios recurrentes: la cuota mensual de <b>$1.99 USD</b> y la anual de <b>$11.88 USD / año</b>.
                </p>
              </div>

              <div className="p-3 bg-[#030614] border border-mp-blue/15 rounded-xl">
                <div className="flex items-center space-x-2 mb-1.5">
                  <ArrowRight className="w-4 h-4 text-mp-blue" />
                  <span className="text-white font-bold text-[10px] uppercase">2. Sesión Checkout</span>
                </div>
                <p className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                  Cuando el usuario elige un plan, tu servidor backend de Node.js crea una sesión en Stripe y redirecciona al cliente al formulario seguro de entrada de tarjeta de Stripe.
                </p>
              </div>

              <div className="p-3 bg-[#030614] border border-mp-blue/15 rounded-xl">
                <div className="flex items-center space-x-2 mb-1.5">
                  <Database className="w-4 h-4 text-emerald-400" />
                  <span className="text-white font-bold text-[10px] uppercase">3. Webhooks & Firestore</span>
                </div>
                <p className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                  Stripe envía un webhook seguro a tu API backend tras procesar el pago. Tu servidor verifica la firma y actualiza el campo de usuario <code>isPremium: true</code> en Firestore.
                </p>
              </div>
            </div>

            {/* Practical micro code blocks */}
            <div className="space-y-3.5">
              <span className="text-[10px] font-black text-mp-blue uppercase tracking-widest block">
                ✦ Arquitectura de Código de Backend Real (Express + Stripe Webhooks)
              </span>

              {/* Server Create Session Route Code snippet */}
              <div className="space-y-1.5 bg-[#02030a] p-3.5 rounded-xl border border-white/5 font-mono text-[9.5px]">
                <div className="flex justify-between text-zinc-500 font-sans border-b border-white/5 pb-1 mb-2 text-[8px]">
                  <span>ENDPOINT BACKEND (CREAR SESIÓN CHECKOUT)</span>
                  <span className="text-mp-fuchsia">server.ts / api.ts</span>
                </div>
                <pre className="overflow-x-auto text-emerald-400 font-mono select-all">
{`import Stripe from 'stripe';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Endpoint para inciar el flujo de pago con Stripe
app.post('/api/create-checkout', async (req, res) => {
  const { priceId, userEmail, userId } = req.body;
  
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      customer_email: userEmail,
      metadata: { userId }, // Guardar ID de Firebase
      success_url: 'https://tu-app.com/success?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: 'https://tu-app.com/premium',
    });
    
    res.json({ url: session.url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});`}
                </pre>
              </div>

              {/* Webhook endpoint handle code snippet */}
              <div className="space-y-1.5 bg-[#02030a] p-3.5 rounded-xl border border-white/5 font-mono text-[9.5px]">
                <div className="flex justify-between text-zinc-500 font-sans border-b border-white/5 pb-1 mb-2 text-[8px]">
                  <span>WEBHOOK CONTROLLER (NOTIFICACIÓN DE STRIPE A FIRESTORE)</span>
                  <span className="text-mp-blue">stripe-webhook.ts</span>
                </div>
                <pre className="overflow-x-auto text-[#00FF66] font-mono select-all">
{`import { db } from './firebase-admin'; // Firestore SDK

app.post('/api/webhooks', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature']!;
  let event;

  try {
    // Validar autenticidad de la firma enviado por Stripe
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    return res.status(400).send(\`Webhook Error: \${err.message}\`);
  }

  // Si la suscripción fue exitosa o modificada, desbloqueamos en Firebase Firestore 
  if (event.type === 'checkout.session.completed' || event.type === 'customer.subscription.updated') {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.userId;

    if (userId) {
      await db.collection('profiles').doc(userId).update({
        isPremium: true,
        premiumSubscriptionId: session.subscription,
        premiumPlan: 'active'
      });
    }
  }
  
  res.json({ received: true });
});`}
                </pre>
              </div>

              {/* Summary education footnote */}
              <div className="text-[9px] text-[#A6B0D3] leading-relaxed font-sans mt-2">
                <b>💡 Resumen:</b> Con este diseño ya estás totalmente preparado para monetizar. En el frontend de React, simplemente validas si <code>isPremium === true</code> en el objeto del usuario. Si es falso, muestras los anuncios (banners de publicidad) y restringes las plantillas avanzadas redireccionando a este portal de facturación en Stripe.
              </div>
            </div>

          </div>
        )}

        {/* Footer info line with lock info */}
        <div className="mt-6 border-t border-mp-blue/15 pt-4 text-center text-[9px] text-mp-muted flex flex-col md:flex-row items-center justify-between gap-3">
          <span>
            PVP sugerido mundial: $1.99 USD/m ó $11.88 USD/año. Despreocúpate de anuncios.
          </span>
          <button
            onClick={onClose}
            className="text-white hover:text-mp-fuchsia font-extrabold uppercase shrink-0 tracking-widest cursor-pointer text-[9.5px]"
          >
            Volver al Simulador
          </button>
        </div>

      </div>
    </div>
  );
}
