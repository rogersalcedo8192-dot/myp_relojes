/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import logoUrl from '../assets/logo.png';

interface MPLogoProps {
  className?: string;
  glow?: boolean;
}

export default function MPLogo({ className = 'w-10 h-10', glow = true }: MPLogoProps) {
  return (
    <img
      src={logoUrl}
      alt="M&P"
      className={`${className} object-contain transition-transform duration-500 hover:rotate-12`}
      style={
        glow
          ? {
              filter:
                'drop-shadow(0 0 8px rgba(57, 160, 255, 0.45)) drop-shadow(0 0 12px rgba(255, 63, 180, 0.3))',
            }
          : undefined
      }
      draggable={false}
    />
  );
}
