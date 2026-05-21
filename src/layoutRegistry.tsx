/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ClockLayoutId, UserPreferences } from './types';
import GrandmasterSteel from './components/layouts/GrandmasterSteel';
import NeonMatrix from './components/layouts/NeonMatrix';
import MinimalistOrbit from './components/layouts/MinimalistOrbit';
import BlueprintEngineer from './components/layouts/BlueprintEngineer';
import GravityLiquid from './components/layouts/GravityLiquid';
import {
  AuroraSkeleton,
  BauhausCeramic,
  LunarPhase,
  MarineChronometer,
  RacingCarbon,
} from './components/layouts/ExpandedCollection';

export interface ClockLayoutSpec {
  name: string;
  reference: string;
  casing: string;
  crystal: string;
  calibre: string;
  details: string;
}

export interface ClockLayoutDefinition {
  id: ClockLayoutId;
  name: string;
  shortLabel: string;
  theaterLabel: string;
  settingsLabel: {
    es: string;
    en: string;
  };
  subtitle: string;
  bg: string;
  premium: boolean;
  preset: Partial<UserPreferences>;
  spec: ClockLayoutSpec;
  Component: React.ComponentType;
}

export const clockLayouts = [
  {
    id: 'salmon',
    name: 'Grandmaster Steel',
    shortLabel: 'Grandmaster',
    theaterLabel: 'Grandm.',
    settingsLabel: {
      es: 'Grandmaster Steel (Salmon)',
      en: 'Grandmaster Steel (Classic)',
    },
    subtitle: 'Ref. 5270P - Geneve Classic Salmon',
    bg: 'from-stone-900 to-amber-950/20',
    premium: false,
    preset: {
      accentColor: '#FF7F50',
      backlightColor: '#39A0FF',
      metalFinish: 'brushed-steel',
      ringShape: 'cushion-octagonal',
      handStyle: 'vintage-spade',
      dialNumbersType: 'roman',
      customNotesText: 'CHRONOMETRE GENEVE CERTIFIED',
    },
    spec: {
      name: 'The Grandmaster Steel',
      reference: 'Ref. 5270P-04',
      casing: 'Acero Pulido 316L y platino macizo con diamante incrustado',
      crystal: 'Cristal de Zafiro abombado con doble tratamiento antirreflejante',
      calibre: 'Calibre CH 29-535 PS Q, carga manual con rueda de pilares',
      details:
        'Inspirado en la alta relojeria clasica genevesa con esfera color salmon de lujo o ebano profundo. Una pieza distinguida con el mas alto nivel de pulido manual.',
    },
    Component: GrandmasterSteel,
  },
  {
    id: 'cyber',
    name: 'Neon Matrix',
    shortLabel: 'Neon Matrix',
    theaterLabel: 'Neon',
    settingsLabel: {
      es: 'Neon Matrix (Holograma)',
      en: 'Neon Matrix (Hologram)',
    },
    subtitle: 'Ref. XB-2099 - Cyberpunk Carbon Spectrum',
    bg: 'from-stone-950 to-purple-950/30',
    premium: true,
    preset: {
      accentColor: '#FF3FB4',
      backlightColor: '#00FFA3',
      metalFinish: 'forged-carbon',
      ringShape: 'gear',
      handStyle: 'cyber-laser',
      dialNumbersType: 'arabic',
      customNotesText: 'NEON MATRIX COAXIAL ESC',
    },
    spec: {
      name: 'Neon Matrix (Cyberpunk)',
      reference: 'Ref. XB-2099',
      casing: 'Titanio forjado al carbono con recubrimiento DLC negro profundo',
      crystal: 'Polimero de Zafiro reforzado con rejilla holografica integrada',
      calibre: 'Intel-T1000 de oscilacion atomica con acoplamiento reversivo',
      details:
        'Codigo digital en cascada neon verde-fucsia en terminal de comando. Al encender el temporizador Pomodoro, todo el flujo de codigo transmuta su tono a rojo laser alertando sincronizacion de enfoque.',
    },
    Component: NeonMatrix,
  },
  {
    id: 'minimal',
    name: 'Minimalist Orbit',
    shortLabel: 'Orbit Min',
    theaterLabel: 'Orbit',
    settingsLabel: {
      es: 'Minimal Orbit (Moderno)',
      en: 'Minimal Orbit (Avant-Garde)',
    },
    subtitle: 'Ref. ORB-01M - Aerospace Soft Platinum',
    bg: 'from-zinc-950 to-emerald-950/20',
    premium: false,
    preset: {
      accentColor: '#00FFA3',
      backlightColor: '#39A0FF',
      metalFinish: 'rose-gold',
      ringShape: 'circular',
      handStyle: 'minimal-dashed',
      dialNumbersType: 'minimal-dots',
      customNotesText: 'ORBIT SLATE MINIMAL',
    },
    spec: {
      name: 'The Minimalist Orbit',
      reference: 'Ref. ORB-01M',
      casing: 'Aluminio aeroespacial anodizado mate con pulido de arena fina',
      crystal: 'Vidrio templado con reduccion de refraccion espectral',
      calibre: 'E_Dial-600 sin manecillas fisicas, bobinas magneticas flotantes',
      details:
        'Sin numeros ni indices. Tres orbitas luminosas concentricas de escala decreciente se van completando con el paso del tiempo. En modo contador, las orbitas se drenan hacia atras en una sutil cuenta regresiva.',
    },
    Component: MinimalistOrbit,
  },
  {
    id: 'marine',
    name: 'Marine Chronometer',
    shortLabel: 'Marine',
    theaterLabel: 'Marine',
    settingsLabel: {
      es: 'Marine Chronometer (Nautico)',
      en: 'Marine Chronometer (Nautical)',
    },
    subtitle: 'Ref. SEA-1845 - Deck Chronometer Blue',
    bg: 'from-[#041225] to-[#0b3b5b]/50',
    premium: false,
    preset: {
      accentColor: '#38BDF8',
      backlightColor: '#0EA5E9',
      metalFinish: 'brushed-steel',
      ringShape: 'circular',
      handStyle: 'vintage-spade',
      dialNumbersType: 'roman',
      customNotesText: 'MARINE C.O.S.C. DECK CERTIFIED',
    },
    spec: {
      name: 'Marine Chronometer',
      reference: 'Ref. SEA-1845',
      casing: 'Acero naval pulido con bisel blanco esmaltado',
      crystal: 'Cristal mineral curvo con tratamiento anti-salitre',
      calibre: 'M-Deck 1845 con escape nautico compensado',
      details:
        'Una plantilla gratuita de lectura clara, inspirada en cronometros de cubierta y navegacion tradicional. Ideal para usuarios nuevos que necesitan precision sin ruido visual.',
    },
    Component: MarineChronometer,
  },
  {
    id: 'bauhaus',
    name: 'Bauhaus Ceramic',
    shortLabel: 'Bauhaus',
    theaterLabel: 'Bauhaus',
    settingsLabel: {
      es: 'Bauhaus Ceramic (Limpio)',
      en: 'Bauhaus Ceramic (Clean)',
    },
    subtitle: 'Ref. BHS-1926 - Ceramic Functional Dial',
    bg: 'from-[#f5f0e7] to-[#111111]/30',
    premium: false,
    preset: {
      accentColor: '#EF4444',
      backlightColor: '#1D4ED8',
      metalFinish: 'brushed-steel',
      ringShape: 'circular',
      handStyle: 'minimal-dashed',
      dialNumbersType: 'minimal-dots',
      customNotesText: 'FORM FOLLOWS FUNCTION',
    },
    spec: {
      name: 'Bauhaus Ceramic',
      reference: 'Ref. BHS-1926',
      casing: 'Ceramica blanca satinada con contorno negro mate',
      crystal: 'Cristal plano de alta legibilidad con bajo reflejo',
      calibre: 'B-Form 26 de lectura funcional minimalista',
      details:
        'Plantilla gratuita pensada para claridad, contraste y uso diario. Sus acentos primarios demuestran personalizacion sin entrar todavia en acabados de lujo.',
    },
    Component: BauhausCeramic,
  },
  {
    id: 'blueprint',
    name: 'Blueprint Engineer',
    shortLabel: 'Blueprint',
    theaterLabel: 'Bluepr.',
    settingsLabel: {
      es: 'Blueprint Engineer (Tecnico)',
      en: 'Blueprint Engineer (Technical)',
    },
    subtitle: 'Ref. ENG-408 - Technical Blueprint Cyan',
    bg: 'from-[#030d22] to-[#041a44]/50',
    premium: true,
    preset: {
      accentColor: '#3080FF',
      backlightColor: '#FF3FB4',
      metalFinish: 'neon-circuit',
      ringShape: 'cockpit-square',
      handStyle: 'sabres-modern',
      dialNumbersType: 'arabic',
      customNotesText: 'CYANOTYPE MASTER PLAN v3',
    },
    spec: {
      name: 'Blueprint Engineer',
      reference: 'Ref. ENG-408',
      casing: 'Acero cepillado con marcas de corte industrial grabado por laser',
      crystal: 'Cristal acrilico pulido de alta transparencia y cero aumento',
      calibre: 'Calibre de engranajes transparentes auto-ensamblados interactivos',
      details:
        'Fondo tecnico azul cianotipo texturizado con lineas de cotas industriales y engranajes mecanicos blancos dentados entrelazados en tiempo real. Al invertir el giro del motor, la traccion mecanica trabaja al reves.',
    },
    Component: BlueprintEngineer,
  },
  {
    id: 'liquid',
    name: 'Gravity Liquid',
    shortLabel: 'Grav Fluid',
    theaterLabel: 'Fluid',
    settingsLabel: {
      es: 'Liquid Capsule (Fusion)',
      en: 'Liquid Capsule (Hg Fluid)',
    },
    subtitle: 'Ref. HG-800 - Borosilicate Gold Mercury',
    bg: 'from-neutral-950 to-rose-950/20',
    premium: true,
    preset: {
      accentColor: '#F59E0B',
      backlightColor: '#EF4444',
      metalFinish: 'forged-carbon',
      ringShape: 'circular',
      handStyle: 'sabres-modern',
      dialNumbersType: 'minimal-dots',
      customNotesText: 'LIQUID GRAVITY HG WATERFALL',
    },
    spec: {
      name: 'Gravity Liquid Capsule',
      reference: 'Ref. HG-800',
      casing: 'Capsula de Vidrio Borosilicato reforzado y base de fibra de carbono',
      crystal: 'Contenedor hermetico sellado al vacio hidrofobico',
      calibre: 'Hg-Fluid 4.0 con imanes dipolares en suspension',
      details:
        'Las manecillas convencionales se sustituyen por gotas esfericas de mercurio liquido de color oro y fucsia. Mueve tu raton sobre el vidrio para simular inclinacion de gravedad y agitar las gotas antes de realinearse.',
    },
    Component: GravityLiquid,
  },
  {
    id: 'aurora',
    name: 'Aurora Skeleton',
    shortLabel: 'Aurora',
    theaterLabel: 'Aurora',
    settingsLabel: {
      es: 'Aurora Skeleton (Prestigio)',
      en: 'Aurora Skeleton (Prestige)',
    },
    subtitle: 'Ref. AUR-77 - Openworked Light Engine',
    bg: 'from-[#030712] to-[#3b0764]/40',
    premium: true,
    preset: {
      accentColor: '#A78BFA',
      backlightColor: '#FF3FB4',
      metalFinish: 'neon-circuit',
      ringShape: 'gear',
      handStyle: 'cyber-laser',
      dialNumbersType: 'minimal-dots',
      customNotesText: 'AURORA OPENWORKED CALIBRE',
    },
    spec: {
      name: 'Aurora Skeleton',
      reference: 'Ref. AUR-77',
      casing: 'Titanio negro con camara esqueletada multicolor',
      crystal: 'Zafiro domo con iridiscencia aurora',
      calibre: 'A-77 Skeleton con puentes luminosos flotantes',
      details:
        'Plantilla premium con efecto esqueletado, brillos aurora y profundidad mecanica para usuarios que quieren un reloj llamativo y coleccionable.',
    },
    Component: AuroraSkeleton,
  },
  {
    id: 'racing',
    name: 'Racing Carbon GT',
    shortLabel: 'Racing GT',
    theaterLabel: 'Racing',
    settingsLabel: {
      es: 'Racing Carbon GT (Competicion)',
      en: 'Racing Carbon GT (Competition)',
    },
    subtitle: 'Ref. GT-63 - Track Carbon Chrono',
    bg: 'from-[#09090b] to-[#7f1d1d]/35',
    premium: true,
    preset: {
      accentColor: '#F97316',
      backlightColor: '#EF4444',
      metalFinish: 'forged-carbon',
      ringShape: 'cockpit-square',
      handStyle: 'sabres-modern',
      dialNumbersType: 'arabic',
      customNotesText: 'GT CARBON TRACK EDITION',
    },
    spec: {
      name: 'Racing Carbon GT',
      reference: 'Ref. GT-63',
      casing: 'Carbono forjado con jaula deportiva y anillo rojo',
      crystal: 'Cristal de zafiro plano con lectura de alto contraste',
      calibre: 'GT-63 Track Chrono con respuesta visual inmediata',
      details:
        'Plantilla premium para cronometraje deportivo, con textura de carbono, acento de carrera y presencia agresiva de alto rendimiento.',
    },
    Component: RacingCarbon,
  },
  {
    id: 'lunar',
    name: 'Lunar Phase',
    shortLabel: 'Lunar',
    theaterLabel: 'Lunar',
    settingsLabel: {
      es: 'Lunar Phase (Astronomico)',
      en: 'Lunar Phase (Astronomical)',
    },
    subtitle: 'Ref. LUN-29 - Astral Moonphase Silver',
    bg: 'from-[#020617] to-[#334155]/35',
    premium: true,
    preset: {
      accentColor: '#94A3B8',
      backlightColor: '#CBD5E1',
      metalFinish: 'rose-gold',
      ringShape: 'circular',
      handStyle: 'vintage-spade',
      dialNumbersType: 'roman',
      customNotesText: 'LUNAR PHASE OBSERVATORY',
    },
    spec: {
      name: 'Lunar Phase',
      reference: 'Ref. LUN-29',
      casing: 'Plata cepillada con fondo nocturno astronomico',
      crystal: 'Zafiro transparente con halo lunar suave',
      calibre: 'LUN-29 Moonphase con subesfera astral',
      details:
        'Plantilla premium de tono elegante y astronomico. Ideal para usuarios que buscan una estetica nocturna, refinada y diferenciada.',
    },
    Component: LunarPhase,
  },
] satisfies ClockLayoutDefinition[];

export const defaultClockLayoutId: ClockLayoutId = 'salmon';

export const premiumClockLayoutIds = clockLayouts
  .filter((layout) => layout.premium)
  .map((layout) => layout.id);

export function getClockLayout(layoutId: ClockLayoutId | string | undefined) {
  return clockLayouts.find((layout) => layout.id === layoutId) ?? clockLayouts[0];
}

export function isPremiumClockLayout(layoutId: ClockLayoutId | string | undefined) {
  return clockLayouts.some((layout) => layout.id === layoutId && layout.premium);
}

export function renderClockLayout(layoutId: ClockLayoutId) {
  const LayoutComponent = getClockLayout(layoutId).Component;
  return <LayoutComponent />;
}
