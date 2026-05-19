/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum ClockDirection {
  CLOCKWISE = 'clockwise',
  REVERSE = 'reverse', // Counter-clockwise giro
}

export enum ClockMode {
  WORLD_CLOCK = 'world_clock', // World Clock with timezones
  STOPWATCH = 'stopwatch',     // High-precision stopwatch
  TIMER = 'timer',             // Countdown timer
  ALARMS = 'alarms',           // Multi-alarm scheduler
  POMODORO = 'pomodoro',       // Work/rest focus cycles
}

export enum PomodoroPhase {
  FOCUS = 'focus',
  BREAK = 'break',
}

export interface LapTime {
  lapNumber: number;
  timeMs: number;
  splitMs: number;
  competitorName?: string;
  bibNumber?: string;
}

export interface Alarm {
  id: string;
  time: string; // "HH:MM"
  label: string; // notes/custom title
  active: boolean;
  color?: string; // customize specific alarm hue
}

export interface WorldTimezone {
  id: string;
  name: string;
  offset: number; // Offset in hours relative to GMT
  tzCode: string; // e.g. "UTC", "America/New_York", "Europe/London", "Asia/Tokyo", "America/Bogota"
  label: string;
}

export interface UserPreferences {
  theme: 'salmon' | 'ebony' | 'cyber' | 'minimal' | 'blueprint' | 'liquid';
  direction: ClockDirection;
  soundEnabled: boolean;
  soundVolume: number; // 0.0 to 1.0
  pomodoroFocusMinutes: number;
  pomodoroBreakMinutes: number;
  hapticIntensity: 'off' | 'subtle' | 'standard' | 'intense';
  
  // Customization Suite
  displayType: 'analog' | 'digital' | 'hourglass';
  accentColor: string; // custom hex color or preset
  glowLevel: 'none' | 'soft' | 'laser' | 'pulsing';
  shadowDepth: 'none' | 'subtle' | 'luxury-3d';
  backlightColor: string; // LED underglow leakage
  metalFinish: 'brushed-steel' | 'forged-carbon' | 'rose-gold' | 'neon-circuit';
  dialNumbersType: 'arabic' | 'roman' | 'minimal-dots';
  
  // Core clock customization elements
  ringShape: 'circular' | 'gear' | 'cushion-octagonal' | 'cockpit-square';
  handStyle: 'vintage-spade' | 'cyber-laser' | 'sabres-modern' | 'minimal-dashed';
  customNotesText: string; // Custom notes printed on bottom of watch face
  language?: 'es' | 'en'; // Language switcher (es / en)
}

export interface UserProfile {
  uid: string;
  email: string;
  username: string;
  favorites: string[]; // Layout names or configurations saved
  createdAt: string;
}

export interface PomodoroSession {
  id: string;
  timestamp: string;
  durationMinutes: number;
  completed: boolean;
  notes: string;
}
