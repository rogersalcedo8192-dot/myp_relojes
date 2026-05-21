/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Moon, Navigation, Sparkles, TimerReset } from 'lucide-react';
import { useClock } from '../../context/ClockContext';

function getAngles(time: Date) {
  const seconds = time.getSeconds();
  const minutes = time.getMinutes() + seconds / 60;
  const hours = (time.getHours() % 12) + minutes / 60;

  return {
    second: seconds * 6,
    minute: minutes * 6,
    hour: hours * 30,
  };
}

function Hand({
  angle,
  length,
  width,
  color,
  glow,
}: {
  angle: number;
  length: string;
  width: string;
  color: string;
  glow?: string;
}) {
  return (
    <div
      className="absolute left-1/2 top-1/2 origin-bottom rounded-full"
      style={{
        width,
        height: length,
        marginLeft: `calc(${width} / -2)`,
        marginTop: `calc(${length} * -1)`,
        transform: `rotate(${angle}deg)`,
        backgroundColor: color,
        boxShadow: glow ? `0 0 14px ${glow}` : undefined,
      }}
    />
  );
}

function Markers({ color = 'rgba(255,255,255,0.55)', longEvery = 3 }: { color?: string; longEvery?: number }) {
  return (
    <>
      {Array.from({ length: 12 }).map((_, index) => (
        <div
          key={index}
          className="absolute left-1/2 top-1/2 origin-center"
          style={{ transform: `rotate(${index * 30}deg) translateY(-132px)` }}
        >
          <span
            className="block rounded-full"
            style={{
              width: index % longEvery === 0 ? 3 : 2,
              height: index % longEvery === 0 ? 18 : 9,
              backgroundColor: color,
            }}
          />
        </div>
      ))}
    </>
  );
}

export function MarineChronometer() {
  const { timezoneTime, preferences } = useClock();
  const angles = getAngles(timezoneTime);
  const accent = preferences.accentColor || '#39A0FF';

  return (
    <div className="relative w-80 h-80 rounded-full bg-[#071a2f] border-[12px] border-[#d9e5ef] shadow-2xl overflow-hidden">
      <div className="absolute inset-3 rounded-full border border-[#39A0FF]/30 bg-[radial-gradient(circle_at_center,#113a5d_0%,#071a2f_60%,#020817_100%)]" />
      <div className="absolute inset-8 rounded-full border border-white/10" />
      <Markers color="#d9e5ef" />
      <Navigation className="absolute left-1/2 top-9 h-5 w-5 -translate-x-1/2 text-[#d9e5ef]" />
      <div className="absolute inset-x-0 bottom-16 text-center">
        <span className="text-[9px] font-black tracking-[0.28em] text-[#d9e5ef]">MARINE C.O.S.C.</span>
      </div>
      <Hand angle={angles.hour} length="82px" width="7px" color="#d9e5ef" />
      <Hand angle={angles.minute} length="112px" width="5px" color="#f7fbff" />
      <Hand angle={angles.second} length="124px" width="2px" color={accent} glow={accent} />
      <div className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d9e5ef] border-4 border-[#071a2f]" />
    </div>
  );
}

export function BauhausCeramic() {
  const { timezoneTime, preferences } = useClock();
  const angles = getAngles(timezoneTime);
  const accent = preferences.accentColor || '#EF4444';

  return (
    <div className="relative w-80 h-80 rounded-full bg-[#f6f2ea] border-[14px] border-[#101010] shadow-2xl overflow-hidden">
      <div className="absolute inset-5 rounded-full border border-black/10" />
      {Array.from({ length: 12 }).map((_, index) => (
        <span
          key={index}
          className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#111]"
          style={{ transform: `rotate(${index * 30}deg) translateY(-118px)` }}
        />
      ))}
      <div className="absolute left-1/2 top-16 -translate-x-1/2 text-center">
        <span className="text-[10px] font-black tracking-[0.22em] text-[#111]">BAUHAUS</span>
      </div>
      <div className="absolute left-12 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full bg-[#1d4ed8]" />
      <div className="absolute right-12 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full bg-[#facc15]" />
      <Hand angle={angles.hour} length="78px" width="9px" color="#111" />
      <Hand angle={angles.minute} length="116px" width="5px" color="#111" />
      <Hand angle={angles.second} length="125px" width="2px" color={accent} glow={accent} />
      <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EF4444]" />
    </div>
  );
}

export function AuroraSkeleton() {
  const { timezoneTime, preferences } = useClock();
  const angles = getAngles(timezoneTime);
  const accent = preferences.accentColor || '#A78BFA';

  return (
    <div className="relative w-80 h-80 rounded-full border-[10px] border-[#1f2937] bg-[#060712] shadow-2xl overflow-hidden">
      <div className="absolute inset-0 bg-[conic-gradient(from_160deg,#39A0FF33,#FF3FB466,#00FF6633,#39A0FF33)] opacity-80" />
      <div className="absolute inset-8 rounded-full border border-white/15 bg-black/35 backdrop-blur-sm" />
      {Array.from({ length: 7 }).map((_, index) => (
        <div
          key={index}
          className="absolute rounded-full border border-white/10 bg-black/25"
          style={{
            width: 48 + index * 10,
            height: 48 + index * 10,
            left: `${18 + (index % 3) * 25}%`,
            top: `${16 + (index % 4) * 14}%`,
          }}
        />
      ))}
      <Markers color="rgba(255,255,255,0.72)" />
      <Sparkles className="absolute left-1/2 top-10 h-5 w-5 -translate-x-1/2 text-[#FF3FB4]" />
      <Hand angle={angles.hour} length="80px" width="7px" color="#F8FAFC" glow="#39A0FF" />
      <Hand angle={angles.minute} length="112px" width="4px" color="#C4B5FD" glow="#A78BFA" />
      <Hand angle={angles.second} length="126px" width="2px" color={accent} glow={accent} />
      <div className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black border-2 border-white/40" />
    </div>
  );
}

export function RacingCarbon() {
  const { timezoneTime, preferences } = useClock();
  const angles = getAngles(timezoneTime);
  const accent = preferences.accentColor || '#F97316';

  return (
    <div className="relative w-80 h-80 rounded-full bg-[#070707] border-[12px] border-[#18181b] shadow-2xl overflow-hidden">
      <div className="absolute inset-0 opacity-25 bg-[linear-gradient(45deg,#fff_8%,transparent_8%,transparent_50%,#fff_50%,#fff_58%,transparent_58%,transparent)] bg-[length:18px_18px]" />
      <div className="absolute inset-6 rounded-full border-4 border-[#27272a] bg-[#09090b]" />
      <div className="absolute left-1/2 top-12 -translate-x-1/2 rounded bg-[#ef4444] px-3 py-1 text-[9px] font-black tracking-[0.2em] text-white">
        GT-R
      </div>
      <Markers color="#f4f4f5" />
      <TimerReset className="absolute bottom-14 left-1/2 h-5 w-5 -translate-x-1/2 text-[#f97316]" />
      <Hand angle={angles.hour} length="76px" width="10px" color="#e4e4e7" />
      <Hand angle={angles.minute} length="110px" width="6px" color="#fafafa" />
      <Hand angle={angles.second} length="126px" width="2px" color={accent} glow={accent} />
      <div className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-8 border-[#ef4444] bg-black" />
    </div>
  );
}

export function LunarPhase() {
  const { timezoneTime, preferences } = useClock();
  const angles = getAngles(timezoneTime);
  const accent = preferences.accentColor || '#94A3B8';

  return (
    <div className="relative w-80 h-80 rounded-full border-[12px] border-[#cbd5e1] bg-[#0f172a] shadow-2xl overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_36%,#334155_0%,#0f172a_44%,#020617_100%)]" />
      <div className="absolute left-1/2 top-14 h-20 w-20 -translate-x-1/2 rounded-full bg-[#e2e8f0] shadow-[0_0_30px_rgba(226,232,240,0.45)]">
        <div className="absolute right-0 top-0 h-20 w-14 rounded-full bg-[#0f172a]" />
      </div>
      <Markers color="#cbd5e1" />
      <Moon className="absolute bottom-16 left-1/2 h-5 w-5 -translate-x-1/2 text-[#e2e8f0]" />
      <Hand angle={angles.hour} length="78px" width="8px" color="#e2e8f0" />
      <Hand angle={angles.minute} length="112px" width="5px" color="#f8fafc" />
      <Hand angle={angles.second} length="126px" width="2px" color={accent} glow={accent} />
      <div className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#cbd5e1] border-4 border-[#0f172a]" />
    </div>
  );
}
