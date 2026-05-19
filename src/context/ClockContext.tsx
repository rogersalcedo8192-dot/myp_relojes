/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  ClockDirection,
  ClockMode,
  PomodoroPhase,
  LapTime,
  UserPreferences,
  UserProfile,
  PomodoroSession,
  Alarm,
  WorldTimezone
} from '../types';
import { audioEngine } from '../utils/AudioEngine';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  getDocs, 
  serverTimestamp 
} from 'firebase/firestore';
import { isRealFirebase, auth, db, handleFirestoreError, OperationType } from '../utils/firebase';

interface ClockContextType {
  // Navigation & Config
  activeLayout: 'salmon' | 'cyber' | 'minimal' | 'blueprint' | 'liquid';
  setActiveLayout: (layout: 'salmon' | 'cyber' | 'minimal' | 'blueprint' | 'liquid') => void;
  preferences: UserPreferences;
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  
  // Real-Time Clock Core
  currentTime: Date;
  timezoneTime: Date; // Configured timezone time
  isTicking: boolean;
  
  // Clock Direction
  direction: ClockDirection;
  setDirection: (direction: ClockDirection) => void;

  // Clock Modes
  currentMode: ClockMode;
  setMode: (mode: ClockMode) => void;

  // Stopwatch Logic
  stopwatchActive: boolean;
  stopwatchMs: number;
  laps: LapTime[];
  startStopwatch: () => void;
  pauseStopwatch: () => void;
  resetStopwatch: () => void;
  recordLap: (competitorName?: string, bibNumber?: string) => void;
  updateLapCompetitor: (lapNumber: number, competitorName: string, bibNumber: string) => void;

  // Timer Logic
  timerActive: boolean;
  timerTotalMs: number; // Configured total countdown time
  timerRemainingMs: number;
  startTimer: (ms?: number) => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  setTimerDuration: (ms: number) => void;

  // Pomodoro Cycles
  pomodoroActive: boolean;
  pomodoroPhase: PomodoroPhase;
  pomodoroRemainingMs: number;
  pomodoroTotalMs: number;
  pomodoroFocusSessionsCount: number;
  startPomodoro: () => void;
  pausePomodoro: () => void;
  resetPomodoro: () => void;
  skipPomodoroPhase: () => void;

  // NEW: World Clock Logic
  worldTimezones: WorldTimezone[];
  activeWorldTimezoneId: string;
  setActiveWorldTimezoneId: (id: string) => void;
  addWorldTimezone: (name: string, offset: number, tzCode: string, label?: string) => void;
  deleteWorldTimezone: (id: string) => void;

  // NEW: Alarms Logic
  alarms: Alarm[];
  addAlarm: (time: string, label: string, color?: string) => void;
  toggleAlarm: (id: string) => void;
  deleteAlarm: (id: string) => void;
  updateAlarm: (id: string, updates: Partial<Alarm>) => void;
  triggeredAlarm: Alarm | null;
  dismissTriggeredAlarm: () => void;

  // User Profile, Log, & Firebase Sync Simulation
  userProfile: UserProfile | null;
  profileLogs: PomodoroSession[];
  signIn: (email: string, username: string) => Promise<void>;
  signOut: () => void;
  addFavorite: (layoutId: string) => void;
  removeFavorite: (layoutId: string) => void;
  addSessionLog: (durationMinutes: number, notes: string) => void;
  saveCloudPreferences: () => Promise<void>;
  cloudSyncing: boolean;

  // NEW: Premium Subscription State
  isPremium: boolean;
  setPremium: (premium: boolean) => void;
}

const ClockContext = createContext<ClockContextType | undefined>(undefined);

const DEFAULT_PREFS: UserPreferences = {
  theme: 'salmon',
  direction: ClockDirection.CLOCKWISE,
  soundEnabled: true,
  soundVolume: 0.4,
  pomodoroFocusMinutes: 25,
  pomodoroBreakMinutes: 5,
  hapticIntensity: 'standard',
  displayType: 'analog',
  accentColor: '#39A0FF', // brand blue
  glowLevel: 'laser',
  shadowDepth: 'luxury-3d',
  backlightColor: '#FF3FB4', // brand fuchsia fanning
  metalFinish: 'brushed-steel',
  dialNumbersType: 'arabic',
  
  ringShape: 'circular',
  handStyle: 'sabres-modern',
  customNotesText: 'M&P\nCreamos el futuro del marketing.',
  language: 'es',
};

const DEFAULT_TIMEZONES: WorldTimezone[] = [
  { id: 'bogota', name: 'Bogotá (COT)', offset: -5, tzCode: 'America/Bogota', label: 'Estudio de Diseño' },
  { id: 'new-york', name: 'Nueva York (EST)', offset: -4, tzCode: 'America/New_York', label: 'Espec. Atlántico' },
  { id: 'london', name: 'Londres (GMT)', offset: 1, tzCode: 'Europe/London', label: 'Hora Tradicional' },
  { id: 'tokyo', name: 'Tokio (JST)', offset: 9, tzCode: 'Asia/Tokyo', label: 'Altos Calibres' },
];

const DEFAULT_ALARMS: Alarm[] = [
  { id: 'alarm-1', time: '08:00', label: 'Cuerda Mecánica Semanal', active: true, color: '#39A0FF' },
  { id: 'alarm-2', time: '18:00', label: 'Calibración de Escape Coaxial', active: false, color: '#FF3FB4' },
];

export const ClockProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation / Customisation State
  const [activeLayout, setActiveLayout] = useState<'salmon' | 'cyber' | 'minimal' | 'blueprint' | 'liquid'>('salmon');
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFS);
  const [cloudSyncing, setCloudSyncing] = useState<boolean>(false);

  // Timekeeper Core State
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [direction, setDirection] = useState<ClockDirection>(ClockDirection.CLOCKWISE);
  const [currentMode, setCurrentMode] = useState<ClockMode>(ClockMode.WORLD_CLOCK);

  // NEW: World Clock Offset-derived local timezone state
  const [worldTimezones, setWorldTimezones] = useState<WorldTimezone[]>(DEFAULT_TIMEZONES);
  const [activeWorldTimezoneId, setActiveWorldTimezoneId] = useState<string>('bogota');

  // NEW: Alarms State
  const [alarms, setAlarms] = useState<Alarm[]>(DEFAULT_ALARMS);
  const [triggeredAlarm, setTriggeredAlarm] = useState<Alarm | null>(null);
  const lastTriggeredMinuteRef = useRef<string>('');

  // Stopwatch State
  const [stopwatchActive, setStopwatchActive] = useState(false);
  const [stopwatchMs, setStopwatchMs] = useState(0);
  const [laps, setLaps] = useState<LapTime[]>([]);
  const stopwatchRef = useRef<number | null>(null);
  const lastStopwatchTickRef = useRef<number>(0);

  // Timer State
  const [timerActive, setTimerActive] = useState(false);
  const [timerTotalMs, setTimerTotalMs] = useState(5 * 60 * 1000); // 5 minutes default
  const [timerRemainingMs, setTimerRemainingMs] = useState(5 * 60 * 1000);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Pomodoro State
  const [pomodoroActive, setPomodoroActive] = useState(false);
  const [pomodoroPhase, setPomodoroPhase] = useState<PomodoroPhase>(PomodoroPhase.FOCUS);
  const [pomodoroFocusCount, setPomodoroFocusCount] = useState(0);
  const [pomodoroTotalMs, setPomodoroTotalMs] = useState(25 * 60 * 1000);
  const [pomodoroRemainingMs, setPomodoroRemainingMs] = useState(25 * 60 * 1000);
  const pomodoroIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // User Authentication & Persistence States (Firebase Mimic & Direct Storage)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLogs, setProfileLogs] = useState<PomodoroSession[]>([]);
  const [isPremium, setIsPremiumState] = useState<boolean>(false);

  // Sound Synchronisation Ref
  const lastSecondRef = useRef<number>(-1);

  // Sync Preferences to Audio Engine volume
  useEffect(() => {
    audioEngine.setEnabled(preferences.soundEnabled);
    audioEngine.setVolume(preferences.soundVolume);
  }, [preferences.soundEnabled, preferences.soundVolume]);

  // Load Preferences, Profile, Alarms & WorldZone from LocalStorage at launch
  useEffect(() => {
    const savedPrefs = localStorage.getItem('mp_time_preferences');
    if (savedPrefs) {
      try {
        const parsed = JSON.parse(savedPrefs);
        setPreferences({ ...DEFAULT_PREFS, ...parsed });
        if (parsed.direction) setDirection(parsed.direction);
        if (parsed.theme) {
          const matchedLayout = parsed.theme === 'ebony' ? 'salmon' : parsed.theme;
          setActiveLayout(matchedLayout);
        }
      } catch (e) {
        console.error('Error loading preferences', e);
      }
    }

    const savedZones = localStorage.getItem('mp_world_zones');
    if (savedZones) {
      try {
        setWorldTimezones(JSON.parse(savedZones));
      } catch (e) {}
    }

    const savedAlarms = localStorage.getItem('mp_alarms');
    if (savedAlarms) {
      try {
        setAlarms(JSON.parse(savedAlarms));
      } catch (e) {}
    }

    const savedProfile = localStorage.getItem('mp_time_profile');
    if (savedProfile) {
      try {
        setUserProfile(JSON.parse(savedProfile));
      } catch (e) {
        console.error('Error loading profile', e);
      }
    }

    const savedLogs = localStorage.getItem('mp_time_logs');
    if (savedLogs) {
      try {
        setProfileLogs(JSON.parse(savedLogs));
      } catch (e) {
        console.error('Error loading logs', e);
      }
    }

    const premiumSub = localStorage.getItem('mp_premium_subscribed');
    if (premiumSub === 'true') {
      setIsPremiumState(true);
    }
  }, []);

  // Compute timezoneTime Date object for current timezone
  const getSelectedTimezoneOffset = (): number => {
    const found = worldTimezones.find(tz => tz.id === activeWorldTimezoneId);
    return found ? found.offset : -5; // Bogota standard default
  };

  const getLocalDateForOffset = (d: Date, offsetHours: number): Date => {
    const utc = d.getTime() + (d.getTimezoneOffset() * 60000);
    return new Date(utc + (3600000 * offsetHours));
  };

  const timezoneTime = getLocalDateForOffset(currentTime, getSelectedTimezoneOffset());

  // Timekeeper clock ticker - fluid tracking & smart alarm checker
  useEffect(() => {
    const clockTimer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      // Trigger Swiss mechanical tick sound when seconds boundary is crossed
      const currentSecond = now.getSeconds();
      if (currentSecond !== lastSecondRef.current) {
        lastSecondRef.current = currentSecond;
        
        // Play tick/tock sequence based on seconds parity
        const isReverseVal = direction === ClockDirection.REVERSE;
        if (currentMode === ClockMode.WORLD_CLOCK) {
          if (currentSecond % 2 === 0) {
            audioEngine.playTick(isReverseVal);
          } else {
            audioEngine.playTock(isReverseVal);
          }
        }

        // --- ALARM TICK CHECK ---
        // Format local computer HH:MM (Alarms trigger according to actual system time)
        const pad = (n: number) => n.toString().padStart(2, '0');
        const systemHHMM = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
        
        if (systemHHMM !== lastTriggeredMinuteRef.current) {
          // Check if any alarm is set for this exact minute
          const triggered = alarms.find(al => al.active && al.time === systemHHMM);
          if (triggered) {
            lastTriggeredMinuteRef.current = systemHHMM;
            setTriggeredAlarm(triggered);
            audioEngine.playPremiumChime();
            // Show push notification as well
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification(`⏰ Alarma: ${triggered.label}`, {
                body: `¡Atención! Son las ${triggered.time}. Sintonía M&P activada.`,
                icon: '/favicon.ico',
              });
            }
          }
        }
      }
    }, 100);

    return () => clearInterval(clockTimer);
  }, [direction, currentMode, alarms]);

  // Handle ticking sounds when in other active countdown/countup modes
  useEffect(() => {
    if ((stopwatchActive || timerActive || pomodoroActive) && preferences.soundEnabled) {
      const tickSoundInterval = setInterval(() => {
        const soundSec = Math.floor(Date.now() / 1000) % 2;
        const isRev = direction === ClockDirection.REVERSE;
        if (soundSec === 0) {
          audioEngine.playTick(isRev);
        } else {
          audioEngine.playTock(isRev);
        }
      }, 1000);
      return () => clearInterval(tickSoundInterval);
    }
  }, [stopwatchActive, timerActive, pomodoroActive, direction, preferences.soundEnabled]);

  // Update Preferences helper
  const updatePreferences = (newPrefs: Partial<UserPreferences>) => {
    const updated = { ...preferences, ...newPrefs };
    setPreferences(updated);
    localStorage.setItem('mp_time_preferences', JSON.stringify(updated));
    saveCloudPreferences(newPrefs);
  };

  // --- NEW: World Clocks Operators ---
  const addWorldTimezone = (name: string, offset: number, tzCode: string, label?: string) => {
    const newZone: WorldTimezone = {
      id: `zone-${Math.random().toString(36).substr(2, 9)}`,
      name,
      offset,
      tzCode,
      label: label || 'Calibración Personal'
    };
    const updated = [...worldTimezones, newZone];
    setWorldTimezones(updated);
    localStorage.setItem('mp_world_zones', JSON.stringify(updated));
    audioEngine.playPremiumChime();
  };

  const deleteWorldTimezone = (id: string) => {
    // Keep at least one timezone
    if (worldTimezones.length <= 1) return;
    const updated = worldTimezones.filter(tz => tz.id !== id);
    setWorldTimezones(updated);
    localStorage.setItem('mp_world_zones', JSON.stringify(updated));
    if (activeWorldTimezoneId === id) {
      setActiveWorldTimezoneId(updated[0].id);
    }
    audioEngine.playCaseFlip();
  };

  // --- NEW: Alarm Operators ---
  const addAlarm = (time: string, label: string, color?: string) => {
    const newAlarm: Alarm = {
      id: `alarm-${Math.random().toString(36).substr(2, 9)}`,
      time,
      label: label || 'Nota rápida',
      active: true,
      color: color || '#39A0FF'
    };
    const updated = [...alarms, newAlarm];
    setAlarms(updated);
    localStorage.setItem('mp_alarms', JSON.stringify(updated));
    audioEngine.playPremiumChime();
  };

  const toggleAlarm = (id: string) => {
    const updated = alarms.map(al => al.id === id ? { ...al, active: !al.active } : al);
    setAlarms(updated);
    localStorage.setItem('mp_alarms', JSON.stringify(updated));
    audioEngine.playCaseFlip();
  };

  const deleteAlarm = (id: string) => {
    const updated = alarms.filter(al => al.id !== id);
    setAlarms(updated);
    localStorage.setItem('mp_alarms', JSON.stringify(updated));
    audioEngine.playCaseFlip();
  };

  const updateAlarm = (id: string, updates: Partial<Alarm>) => {
    const updated = alarms.map(al => al.id === id ? { ...al, ...updates } : al);
    setAlarms(updated);
    localStorage.setItem('mp_alarms', JSON.stringify(updated));
  };

  const dismissTriggeredAlarm = () => {
    setTriggeredAlarm(null);
    audioEngine.playCaseFlip();
  };

  // Stopwatch Animation Loop (for millisecond precision at high speed)
  const animStopwatch = (timestamp: number) => {
    if (!lastStopwatchTickRef.current) lastStopwatchTickRef.current = timestamp;
    const elapsed = timestamp - lastStopwatchTickRef.current;
    lastStopwatchTickRef.current = timestamp;

    setStopwatchMs((prev) => prev + elapsed);
    stopwatchRef.current = requestAnimationFrame(animStopwatch);
  };

  const startStopwatch = () => {
    if (stopwatchActive) return;
    setStopwatchActive(true);
    lastStopwatchTickRef.current = 0;
    stopwatchRef.current = requestAnimationFrame(animStopwatch);
  };

  const pauseStopwatch = () => {
    if (!stopwatchActive) return;
    setStopwatchActive(false);
    if (stopwatchRef.current) {
      cancelAnimationFrame(stopwatchRef.current);
      stopwatchRef.current = null;
    }
  };

  const resetStopwatch = () => {
    pauseStopwatch();
    setStopwatchMs(0);
    setLaps([]);
  };

  const recordLap = (competitorName?: string, bibNumber?: string) => {
    const currentLapTime = stopwatchMs;
    const lastLap = laps[0];
    const split = lastLap ? currentLapTime - lastLap.timeMs : currentLapTime;

    const newLap: LapTime = {
      lapNumber: laps.length + 1,
      timeMs: currentLapTime,
      splitMs: split,
      competitorName: competitorName || `Competidor #${laps.length + 1}`,
      bibNumber: bibNumber || `${laps.length + 1}`,
    };
    setLaps((prev) => [newLap, ...prev]);
  };

  const updateLapCompetitor = (lapNumber: number, competitorName: string, bibNumber: string) => {
    setLaps((prev) =>
      prev.map((lap) =>
        lap.lapNumber === lapNumber
          ? { ...lap, competitorName, bibNumber }
          : lap
      )
    );
  };

  // Timer Core Actions
  const setTimerDuration = (ms: number) => {
    setTimerTotalMs(ms);
    setTimerRemainingMs(ms);
  };

  const startTimer = (overrideMs?: number) => {
    if (timerActive) return;
    const targetMs = overrideMs !== undefined ? overrideMs : timerRemainingMs;
    setTimerRemainingMs(targetMs);
    setTimerActive(true);

    const step = 1000;
    timerIntervalRef.current = setInterval(() => {
      setTimerRemainingMs((prev) => {
        if (prev <= step) {
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
          setTimerActive(false);
          audioEngine.playPremiumChime();
          
          addSessionLog(Math.round(timerTotalMs / 60000), 'M&P Master Countdown Finished');
          
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('M&P | Temporizador', { body: '¡Cuenta regresiva completada!' });
          }

          return 0;
        }
        return prev - step;
      });
    }, step);
  };

  const pauseTimer = () => {
    setTimerActive(false);
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  };

  const resetTimer = () => {
    pauseTimer();
    setTimerRemainingMs(timerTotalMs);
  };

  // Pomodoro Focus / Rest Core Cycles
  const startPomodoro = () => {
    if (pomodoroActive) return;
    setPomodoroActive(true);

    const step = 1000;
    pomodoroIntervalRef.current = setInterval(() => {
      setPomodoroRemainingMs((prev) => {
        if (prev <= step) {
          audioEngine.playPremiumChime();
          
          let nextPhase: PomodoroPhase;
          let nextTotalMs: number;
          let alertBody = '';

          if (pomodoroPhase === PomodoroPhase.FOCUS) {
            nextPhase = PomodoroPhase.BREAK;
            nextTotalMs = preferences.pomodoroBreakMinutes * 60 * 1000;
            alertBody = 'Ciclo de enfoque completado. Excelente esfuerzo, toma un descanso.';
            
            setPomodoroFocusCount(c => c + 1);
            addSessionLog(preferences.pomodoroFocusMinutes, 'Pomodoro Focus Session Completed');
          } else {
            nextPhase = PomodoroPhase.FOCUS;
            nextTotalMs = preferences.pomodoroFocusMinutes * 60 * 1000;
            alertBody = 'Tiempo de descanso completado. El taller de diseño está listo, ¡hora de enfocar!';
          }

          setPomodoroPhase(nextPhase);
          setPomodoroTotalMs(nextTotalMs);
          
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('M&P | Pomodoro', { body: alertBody });
          }

          return nextTotalMs;
        }
        return prev - step;
      });
    }, step);
  };

  const pausePomodoro = () => {
    setPomodoroActive(false);
    if (pomodoroIntervalRef.current) {
      clearInterval(pomodoroIntervalRef.current);
      pomodoroIntervalRef.current = null;
    }
  };

  const resetPomodoro = () => {
    pausePomodoro();
    const duration = (pomodoroPhase === PomodoroPhase.FOCUS ? preferences.pomodoroFocusMinutes : preferences.pomodoroBreakMinutes) * 60 * 1000;
    setPomodoroTotalMs(duration);
    setPomodoroRemainingMs(duration);
  };

  const skipPomodoroPhase = () => {
    pausePomodoro();
    const nextPhase = pomodoroPhase === PomodoroPhase.FOCUS ? PomodoroPhase.BREAK : PomodoroPhase.FOCUS;
    const durationMinutes = nextPhase === PomodoroPhase.FOCUS ? preferences.pomodoroFocusMinutes : preferences.pomodoroBreakMinutes;
    const durationMs = durationMinutes * 60 * 1000;

    setPomodoroPhase(nextPhase);
    setPomodoroTotalMs(durationMs);
    setPomodoroRemainingMs(durationMs);
    audioEngine.playCaseFlip();
  };

  // Sync state transitions when preferences update
  useEffect(() => {
    if (currentMode === ClockMode.POMODORO && !pomodoroActive) {
      const minutes = pomodoroPhase === PomodoroPhase.FOCUS ? preferences.pomodoroFocusMinutes : preferences.pomodoroBreakMinutes;
      setPomodoroTotalMs(minutes * 60 * 1000);
      setPomodoroRemainingMs(minutes * 60 * 1000);
    }
  }, [preferences.pomodoroFocusMinutes, preferences.pomodoroBreakMinutes, currentMode, pomodoroPhase, pomodoroActive]);

  // Real Firebase Authentication & Firestore Sync listener
  useEffect(() => {
    if (!isRealFirebase || !auth || !db) return;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setCloudSyncing(true);
        const profileRef = doc(db, 'profiles', firebaseUser.uid);
        try {
          const docSnap = await getDoc(profileRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            const profile: UserProfile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              username: data.username || firebaseUser.email?.split('@')[0] || 'Member',
              favorites: data.favorites || [],
              createdAt: data.createdAt ? (data.createdAt.seconds ? new Date(data.createdAt.seconds * 1000).toISOString() : String(data.createdAt)) : new Date().toISOString()
            };
            setUserProfile(profile);
            localStorage.setItem('mp_time_profile', JSON.stringify(profile));

            // Sync user preferences from Firebase
            if (data.preferences) {
              setPreferences((prev) => ({ ...prev, ...data.preferences }));
              if (data.preferences.direction) setDirection(data.preferences.direction);
              if (data.preferences.theme) {
                const matchedTheme = data.preferences.theme === 'ebony' ? 'salmon' : data.preferences.theme;
                setActiveLayout(matchedTheme);
              }
            }

            // Sync user session logs from Firebase
            try {
              const sessionsSnap = await getDocs(collection(profileRef, 'sessions'));
              const sessionsList: PomodoroSession[] = [];
              sessionsSnap.forEach((doc) => {
                const s = doc.data();
                sessionsList.push({
                  id: doc.id,
                  timestamp: s.timestamp ? (s.timestamp.seconds ? new Date(s.timestamp.seconds * 1000).toISOString() : String(s.timestamp)) : new Date().toISOString(),
                  durationMinutes: s.durationMinutes || 0,
                  completed: s.completed || false,
                  notes: s.notes || ''
                });
              });
              setProfileLogs(sessionsList);
              localStorage.setItem('mp_time_logs', JSON.stringify(sessionsList));
            } catch (err) {
              console.warn("Error reading sessions from firestore", err);
            }
          }
        } catch (error) {
          console.error("Error fetching live profile document", error);
        } finally {
          setCloudSyncing(false);
        }
      } else {
        // Keeps local states
      }
    });

    return () => unsubscribe();
  }, []);

  // Firebase Real Integration and Scribe Persistence
  const signIn = async (email: string, username: string) => {
    setCloudSyncing(true);
    const pass = `${email}_mp_2026`;
    const safeNick = username || email.split('@')[0];

    if (isRealFirebase && auth && db) {
      try {
        let userCredential;
        try {
          userCredential = await signInWithEmailAndPassword(auth, email, pass);
        } catch (loginError: any) {
          if (loginError.code === 'auth/user-not-found' || loginError.code === 'auth/invalid-credential' || loginError.code === 'auth/invalid-email') {
            userCredential = await createUserWithEmailAndPassword(auth, email, pass);
          } else {
            throw loginError;
          }
        }

        const user = userCredential.user;
        const profileRef = doc(db, 'profiles', user.uid);
        const docSnap = await getDoc(profileRef);
        let activeProfile: UserProfile;

        if (!docSnap.exists()) {
          const initialPreferences = { ...preferences };
          await setDoc(profileRef, {
            uid: user.uid,
            email: email,
            username: safeNick,
            favorites: ['salmon', 'cyber', 'minimal'],
            createdAt: serverTimestamp(),
            preferences: initialPreferences,
            lastActive: new Date().toISOString()
          });

          activeProfile = {
            uid: user.uid,
            email: email,
            username: safeNick,
            favorites: ['salmon', 'cyber', 'minimal'],
            createdAt: new Date().toISOString()
          };
        } else {
          const d = docSnap.data();
          activeProfile = {
            uid: user.uid,
            email: email,
            username: d.username || safeNick,
            favorites: d.favorites || ['salmon'],
            createdAt: d.createdAt ? (d.createdAt.seconds ? new Date(d.createdAt.seconds * 1000).toISOString() : String(d.createdAt)) : new Date().toISOString()
          };
        }

        setUserProfile(activeProfile);
        localStorage.setItem('mp_time_profile', JSON.stringify(activeProfile));
        audioEngine.playPremiumChime();
      } catch (error) {
        console.error("Real Firebase Authentication Failed:", error);
        throw error;
      } finally {
        setCloudSyncing(false);
      }
    } else {
      // Robust offline-first fallback
      await new Promise((resolve) => setTimeout(resolve, 800));
      const simulatedUID = `uid_${Math.random().toString(36).substr(2, 9)}`;
      const newProfile: UserProfile = {
        uid: simulatedUID,
        email,
        username: safeNick,
        favorites: ['salmon', 'cyber', 'minimal'],
        createdAt: new Date().toISOString()
      };

      setUserProfile(newProfile);
      localStorage.setItem('mp_time_profile', JSON.stringify(newProfile));
      setCloudSyncing(false);
      audioEngine.playPremiumChime();
    }
  };

  const signOut = async () => {
    setCloudSyncing(true);
    if (isRealFirebase && auth) {
      try {
        await firebaseSignOut(auth);
      } catch (err) {
        console.error("Firebase signOut error:", err);
      }
    }
    setUserProfile(null);
    localStorage.removeItem('mp_time_profile');
    setCloudSyncing(false);
    audioEngine.playCaseFlip();
  };

  const setPremium = (subscribed: boolean) => {
    setIsPremiumState(subscribed);
    localStorage.setItem('mp_premium_subscribed', subscribed ? 'true' : 'false');
    audioEngine.playPremiumChime();
  };

  const saveCloudPreferences = async (updatedPrefs?: Partial<UserPreferences>) => {
    if (!userProfile) return;
    setCloudSyncing(true);
    
    const nextPrefs = { ...preferences, ...updatedPrefs };

    if (isRealFirebase && db && auth?.currentUser) {
      const profileRef = doc(db, 'profiles', auth.currentUser.uid);
      try {
        await updateDoc(profileRef, {
          preferences: nextPrefs,
          lastActive: new Date().toISOString()
        });
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.UPDATE, `profiles/${auth.currentUser.uid}`);
        } catch (e) {
          console.warn("Preferences save rejected by rules or missing permission:", e);
        }
      }
    } else {
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
    setCloudSyncing(false);
  };

  const addFavorite = async (layoutId: string) => {
    if (!userProfile) return;
    const nextFavorites = [...userProfile.favorites.filter((f) => f !== layoutId), layoutId];
    const updated = {
      ...userProfile,
      favorites: nextFavorites
    };
    setUserProfile(updated);
    localStorage.setItem('mp_time_profile', JSON.stringify(updated));

    if (isRealFirebase && db && auth?.currentUser) {
      const profileRef = doc(db, 'profiles', auth.currentUser.uid);
      try {
        await updateDoc(profileRef, {
          favorites: nextFavorites,
          lastActive: new Date().toISOString()
        });
      } catch (error) {
        console.warn("Could not sync favorites to cloud", error);
      }
    }
    await saveCloudPreferences();
  };

  const removeFavorite = async (layoutId: string) => {
    if (!userProfile) return;
    const nextFavorites = userProfile.favorites.filter((f) => f !== layoutId);
    const updated = {
      ...userProfile,
      favorites: nextFavorites
    };
    setUserProfile(updated);
    localStorage.setItem('mp_time_profile', JSON.stringify(updated));

    if (isRealFirebase && db && auth?.currentUser) {
      const profileRef = doc(db, 'profiles', auth.currentUser.uid);
      try {
        await updateDoc(profileRef, {
          favorites: nextFavorites,
          lastActive: new Date().toISOString()
        });
      } catch (error) {
        console.warn("Could not remove favorites from cloud", error);
      }
    }
    await saveCloudPreferences();
  };

  const addSessionLog = async (durationMinutes: number, notes: string) => {
    const logId = `log_${Math.random().toString(36).substr(2, 9)}`;
    const newLog: PomodoroSession = {
      id: logId,
      timestamp: new Date().toISOString(),
      durationMinutes,
      completed: true,
      notes,
    };

    const updatedLogs = [newLog, ...profileLogs].slice(0, 50);
    setProfileLogs(updatedLogs);
    localStorage.setItem('mp_time_logs', JSON.stringify(updatedLogs));

    if (isRealFirebase && db && auth?.currentUser) {
      const sessionRef = doc(db, 'profiles', auth.currentUser.uid, 'sessions', logId);
      try {
        await setDoc(sessionRef, {
          id: logId,
          durationMinutes,
          completed: true,
          notes,
          timestamp: serverTimestamp()
        });
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.CREATE, `profiles/${auth.currentUser.uid}/sessions/${logId}`);
        } catch (e) {
          console.warn("Session log save rejected by Firestore Rules:", e);
        }
      }
    }
  };

  return (
    <ClockContext.Provider
      value={{
        activeLayout,
        setActiveLayout: (l) => {
          setActiveLayout(l);
          audioEngine.playCaseFlip();
        },
        preferences,
        updatePreferences,
        currentTime,
        timezoneTime,
        isTicking: true,
        direction,
        setDirection: (d) => {
          setDirection(d);
          audioEngine.playCaseFlip();
        },
        currentMode,
        setMode: (m) => {
          setCurrentMode(m);
          audioEngine.playCaseFlip();
        },
        // Stopwatch
        stopwatchActive,
        stopwatchMs,
        laps,
        startStopwatch,
        pauseStopwatch,
        resetStopwatch,
        recordLap,
        updateLapCompetitor,
        // Timer
        timerActive,
        timerTotalMs,
        timerRemainingMs,
        startTimer,
        pauseTimer,
        resetTimer,
        setTimerDuration,
        // Pomodoro
        pomodoroActive,
        pomodoroPhase,
        pomodoroRemainingMs,
        pomodoroTotalMs,
        pomodoroFocusSessionsCount: pomodoroFocusCount,
        startPomodoro,
        pausePomodoro,
        resetPomodoro,
        skipPomodoroPhase,
        // World Clock
        worldTimezones,
        activeWorldTimezoneId,
        setActiveWorldTimezoneId,
        addWorldTimezone,
        deleteWorldTimezone,
        // Alarms
        alarms,
        addAlarm,
        toggleAlarm,
        deleteAlarm,
        updateAlarm,
        triggeredAlarm,
        dismissTriggeredAlarm,
        // User Sync Simulator
        userProfile,
        profileLogs,
        signIn,
        signOut,
        addFavorite,
        removeFavorite,
        addSessionLog,
        saveCloudPreferences,
        cloudSyncing,
        isPremium,
        setPremium,
      }}
    >
      {children}
    </ClockContext.Provider>
  );
};

export const useClock = () => {
  const context = useContext(ClockContext);
  if (context === undefined) {
    throw new Error('useClock must be used within a ClockProvider');
  }
  return context;
};
