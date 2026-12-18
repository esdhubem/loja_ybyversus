import React, { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductVisualProps {
  src: string;
  alt: string;
  className?: string;
}

function StudioVectorArtwork({ variant }: { variant: string }) {
  switch (variant) {
    case 'dress':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F4F2" />
          <path d="M168 42 C185 32, 215 32, 232 42" stroke="#A18852" strokeWidth="3" fill="none" />
          <path d="M166 56 L160 112 L240 112 L234 56 L220 56 L216 74 L184 74 L180 56 Z" fill="#5C6450" />
          <path d="M160 114 L126 254 L274 254 L240 114 Z" fill="#4D5443" />
          <line x1="184" y1="114" x2="170" y2="254" stroke="#3E4436" strokeWidth="1.5" />
          <line x1="216" y1="114" x2="230" y2="254" stroke="#3E4436" strokeWidth="1.5" />
        </svg>
      );
    case 'shirt-women':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F4F2" />
          <path d="M148 64 L112 104 L128 214 L148 212 L152 248 L248 248 L252 212 L272 214 L288 104 L252 64 L222 54 L200 72 L178 54 Z" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="2" />
          <line x1="200" y1="72" x2="200" y2="248" stroke="#E4E4E7" strokeWidth="2" />
          <circle cx="200" cy="96" r="2.5" fill="#A1A1AA" />
          <circle cx="200" cy="128" r="2.5" fill="#A1A1AA" />
          <circle cx="200" cy="160" r="2.5" fill="#A1A1AA" />
          <circle cx="200" cy="192" r="2.5" fill="#A1A1AA" />
        </svg>
      );
    case 'tshirt-men':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F4F2" />
          <path d="M150 62 L100 104 L122 146 L146 134 L146 250 L254 250 L254 134 L278 146 L300 104 L250 62 L224 56 C214 74, 186 74, 176 56 Z" fill="#27272A" />
          <path d="M174 58 C186 78, 214 78, 226 58" stroke="#3F3F46" strokeWidth="6" fill="none" />
        </svg>
      );
    case 'jacket-men':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F4F2" />
          <path d="M156 54 L104 94 L88 214 L124 220 L138 134 L138 248 L262 248 L262 134 L276 220 L312 214 L296 94 L244 54 L222 46 L178 46 Z" fill="#3F3F46" />
          <line x1="200" y1="52" x2="200" y2="248" stroke="#18181B" strokeWidth="3" />
          <rect x="150" y="168" width="32" height="4" rx="2" fill="#18181B" />
          <rect x="218" y="168" width="32" height="4" rx="2" fill="#18181B" />
        </svg>
      );
    case 'essential-oil':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F4F2" />
          <ellipse cx="200" cy="248" rx="64" ry="10" fill="#E4E4E0" />
          <rect x="180" y="54" width="40" height="36" rx="4" fill="#18181B" />
          <rect x="164" y="90" width="72" height="152" rx="10" fill="#92400E" />
          <rect x="172" y="122" width="56" height="82" rx="2" fill="#FAFAF9" />
          <line x1="184" y1="146" x2="216" y2="146" stroke="#18181B" strokeWidth="2.5" />
          <line x1="180" y1="162" x2="220" y2="162" stroke="#71717A" strokeWidth="1.5" />
          <circle cx="200" cy="184" r="6" fill="#8B7BA8" />
        </svg>
      );
    case 'matcha':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F4F2" />
          <ellipse cx="200" cy="244" rx="92" ry="11" fill="#E4E4E0" />
          <rect x="148" y="92" width="104" height="146" rx="6" fill="#27272A" />
          <rect x="144" y="84" width="112" height="22" rx="4" fill="#3F3F46" />
          <rect x="162" y="126" width="76" height="72" rx="2" fill="#FAFAF9" />
          <circle cx="200" cy="156" r="14" fill="#4D7C3E" />
          <line x1="176" y1="182" x2="224" y2="182" stroke="#27272A" strokeWidth="2" />
        </svg>
      );
    case 'chelsea-boot':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F4F2" />
          <ellipse cx="200" cy="244" rx="122" ry="12" fill="#E4E4E0" />
          <path d="M126 76 L204 76 L210 156 L296 184 C312 190, 316 218, 294 222 L118 222 L118 158 Z" fill="#6E4730" />
          <rect x="148" y="96" width="32" height="62" rx="14" fill="#27272A" />
          <path d="M114 222 L302 222 L302 238 L224 238 L216 232 L182 232 L176 238 L114 238 Z" fill="#18181B" />
        </svg>
      );
    case 'loafer':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F4F2" />
          <ellipse cx="200" cy="236" rx="126" ry="12" fill="#E4E4E0" />
          <path d="M98 148 C118 148, 134 170, 168 170 C196 170, 212 146, 226 146 L298 182 C314 190, 314 214, 294 216 L98 216 Z" fill="#A66A3E" />
          <rect x="184" y="156" width="34" height="14" rx="4" fill="#7D4E2B" />
          <rect x="94" y="216" width="208" height="12" rx="4" fill="#27272A" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <rect width="400" height="300" fill="#F4F4F2" />
          <rect x="140" y="90" width="120" height="120" rx="12" fill="#D4D4D8" />
        </svg>
      );
  }
}

export const ProductVisual: React.FC<ProductVisualProps> = ({ src, alt, className = '' }) => {
  const [hasError, setHasError] = useState(false);

  if (src.startsWith('svg-card:')) {
    const variant = src.replace('svg-card:', '');
    return (
      <div className={`w-full h-full overflow-hidden bg-[#F4F4F2] ${className}`}>
        <StudioVectorArtwork variant={variant} />
      </div>
    );
  }

  if (hasError || !src) {
    return (
      <div
        className={`w-full h-full bg-[#F4F4F2] flex flex-col items-center justify-center gap-2 p-6 text-zinc-500 ${className}`}
      >
        <Package className="w-8 h-8 stroke-[1.5]" />
        <span className="text-xs font-medium text-center line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};
