import React from 'react';
import { AppMode } from '../../types';

interface BrandLogoProps {
  mode?: AppMode;
  size?: number;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ mode = 'neutral', size = 34 }) => {
  const primaryColor =
    mode === 'seller' ? '#059669' : mode === 'buyer' ? '#1D4ED8' : '#0F172A';
  const accentColor =
    mode === 'seller' ? '#0D9488' : mode === 'buyer' ? '#EA580C' : '#059669';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Circular reuse arrows */}
      <path
        d="M20 4.5C12.2 4.5 5.8 10.2 4.7 17.7"
        stroke={primaryColor}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M17.2 2.4L20.8 4.6L17.6 7.3"
        stroke={primaryColor}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 35.5C27.8 35.5 34.2 29.8 35.3 22.3"
        stroke={accentColor}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M22.8 37.6L19.2 35.4L22.4 32.7"
        stroke={accentColor}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Central reusable precision gear */}
      <circle cx="20" cy="20" r="6.2" stroke={primaryColor} strokeWidth="2.2" />
      <circle cx="20" cy="20" r="2.2" fill={accentColor} />
      <path
        d="M20 11.2V13.4M20 26.6V28.8M11.2 20H13.4M26.6 20H28.8M13.8 13.8L15.4 15.4M24.6 24.6L26.2 26.2M26.2 13.8L24.6 15.4M15.4 24.6L13.8 26.2"
        stroke={primaryColor}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
};
