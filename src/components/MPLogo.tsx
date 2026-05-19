/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface MPLogoProps {
  className?: string;
  glow?: boolean;
}

export default function MPLogo({ className = 'w-10 h-10', glow = true }: MPLogoProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} transition-transform duration-500 hover:rotate-12`}
      style={glow ? { filter: 'drop-shadow(0 0 8px rgba(57, 160, 255, 0.45)) drop-shadow(0 0 12px rgba(255, 63, 180, 0.3))' } : {}}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Gradients matching the blue-fuchsia spectrum */}
        <linearGradient id="ringGrad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#39A0FF" />
          <stop offset="50%" stopColor="#8F5CFF" />
          <stop offset="100%" stopColor="#FF3FB4" />
        </linearGradient>

        <linearGradient id="faceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1E1E30" />
          <stop offset="60%" stopColor="#0B0B16" />
          <stop offset="100%" stopColor="#020205" />
        </linearGradient>

        <linearGradient id="armorHighlight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4F4F7A" />
          <stop offset="50%" stopColor="#25253D" />
          <stop offset="100%" stopColor="#070712" />
        </linearGradient>

        {/* Glow Filters for Cyber Eyes */}
        <filter id="eyeGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* BACKGROUND FIELD */}
      <circle cx="50" cy="50" r="48" fill="#030308" />

      {/* OUTER RADIAL GEAR-RING (Ring with custom notches at the 10 o'clock position) */}
      {/* Blue/Fuchsia glowing circle */}
      <circle
        cx="50"
        cy="50"
        r="44"
        fill="none"
        stroke="url(#ringGrad)"
        strokeWidth="4"
      />

      {/* Mechanical Gear Notches at top-left (around 10 o'clock position) */}
      <g stroke="url(#ringGrad)" strokeWidth="4" strokeLinecap="round" fill="none">
        {/* Notch 1 (~295 deg) */}
        <line x1="18.5" y1="31.8" x2="11.5" y2="28" />
        <path d="M 18.5 31.8 C 17 33.5, 15.5 35 15.5 35" strokeWidth="2" opacity="0.4" />
        {/* Notch 2 (~315 deg) */}
        <line x1="22.1" y1="22.1" x2="16.5" y2="16.5" />
        {/* Notch 3 (~335 deg) */}
        <line x1="31.8" y1="18.5" x2="28.1" y2="11.5" />
      </g>

      {/* Secondary inner thin tech indicator lines */}
      <circle
        cx="50"
        cy="50"
        r="39"
        fill="none"
        stroke="#39A0FF"
        strokeWidth="0.75"
        strokeDasharray="4 8 16 8"
        className="animate-spin-slow origin-center opacity-40"
        style={{ transformOrigin: '50px 50px' }}
      />
      <circle
        cx="50"
        cy="50"
        r="41"
        fill="none"
        stroke="#FF3FB4"
        strokeWidth="0.5"
        strokeDasharray="40 20"
        className="origin-center opacity-30"
        style={{ transformOrigin: '50px 50px', transform: 'rotate(45deg)' }}
      />

      {/* THE CYBERNETIC ARCHITECT FACE (Cyborg/Robot Head) */}
      <g id="cyborg-face">
        {/* Neck/Collar connection */}
        <path
          d="M 40 76 L 36 85 L 64 85 L 60 76 Z"
          fill="#121224"
          stroke="#39A0FF"
          strokeWidth="1"
          opacity="0.8"
        />
        <path
          d="M 50 76 L 50 85"
          stroke="#FF3FB4"
          strokeWidth="1"
          opacity="0.6"
        />

        {/* Head Base/Jaw Silhouette */}
        <path
          d="M 33 42 C 33 26, 67 26, 67 42 C 67 48, 64 61, 58 72 L 50 79 L 42 72 C 36 61, 33 48, 33 42 Z"
          fill="url(#faceGrad)"
          stroke="#2C2C4D"
          strokeWidth="1.5"
        />

        {/* Outer armored temple plates */}
        <path
          d="M 33 42 C 33 34, 38 31, 41 29 L 36 43 L 37 54 L 33 42 Z"
          fill="url(#armorHighlight)"
          stroke="url(#ringGrad)"
          strokeWidth="0.5"
          opacity="0.8"
        />
        <path
          d="M 67 42 C 67 34, 62 31, 59 29 L 64 43 L 63 54 L 67 42 Z"
          fill="url(#armorHighlight)"
          stroke="url(#ringGrad)"
          strokeWidth="0.5"
          opacity="0.8"
        />

        {/* Forensic Brow and forehead armor panel */}
        <path
          d="M 41 29 L 50 35 L 59 29 L 56 42 L 50 45 L 44 42 Z"
          fill="#252542"
          stroke="#404070"
          strokeWidth="1"
        />
        <line x1="50" y1="21" x2="50" y2="35" stroke="#FF3FB4" strokeWidth="1" opacity="0.6" />

        {/* Cheek side-plates */}
        <path
          d="M 35 50 L 42 56 L 43 68 L 38 65 Z"
          fill="#16162B"
          stroke="#2F2F54"
          strokeWidth="1"
        />
        <path
          d="M 65 50 L 58 56 L 57 68 L 62 65 Z"
          fill="#16162B"
          stroke="#2F2F54"
          strokeWidth="1"
        />

        {/* Glowing Visor / Cybernetic Eyes */}
        {/* Left eye */}
        <polygon
          points="39,47 47,47 45,51 38,50"
          fill="#E6F4FF"
          stroke="#39A0FF"
          strokeWidth="1"
          filter="url(#eyeGlow)"
        />
        {/* Right eye */}
        <polygon
          points="61,47 53,47 55,51 62,50"
          fill="#E6F4FF"
          stroke="#39A0FF"
          strokeWidth="1"
          filter="url(#eyeGlow)"
        />

        {/* Nose bridge and ventilation lines */}
        <polygon
          points="49,45 51,45 52,56 48,56"
          fill="#0D0D1A"
          stroke="#39A0FF"
          strokeWidth="0.5"
          opacity="0.7"
        />

        {/* Symmetrical jaw panels */}
        <path
          d="M 43 68 L 50 78 L 45 72 Z"
          fill="#2A1E38"
          stroke="#FF3FB4"
          strokeWidth="0.5"
          opacity="0.8"
        />
        <path
          d="M 57 68 L 50 78 L 55 72 Z"
          fill="#2A1E38"
          stroke="#FF3FB4"
          strokeWidth="0.5"
          opacity="0.8"
        />

        {/* Mouth/chin plate indicator */}
        <line x1="47" y1="62" x2="53" y2="62" stroke="#2D2D4E" strokeWidth="1" />
        <line x1="46" y1="65" x2="54" y2="65" stroke="#39A0FF" strokeWidth="0.75" opacity="0.6" />
      </g>

      {/* Outer subtle tech crosshairs */}
      <line x1="50" y1="2" x2="50" y2="6" stroke="#39A0FF" strokeWidth="1" opacity="0.5" />
      <line x1="50" y1="94" x2="50" y2="98" stroke="#39A0FF" strokeWidth="1" opacity="0.5" />
      <line x1="2" y1="50" x2="6" y2="50" stroke="#FF3FB4" strokeWidth="1" opacity="0.5" />
      <line x1="94" y1="50" x2="98" y2="50" stroke="#FF3FB4" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}
