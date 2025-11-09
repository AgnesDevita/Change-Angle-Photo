
import React from 'react';

interface StyleIconProps extends React.SVGProps<SVGSVGElement> {
  styleName: string;
}

export const StyleIcon: React.FC<StyleIconProps> = ({ styleName, ...props }) => {
  const getIcon = () => {
    switch (styleName) {
      case 'Elegant':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M4 20s2-8 8-8 8 8 8 8" />
            <path d="M12 12A4 4 0 1 0 8 8" />
          </svg>
        );
      case 'Photomodel':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M12 3l-1.45 2.95L8 7.3l3.55 2.15L12 13l1.45-3.55L17 7.3l-2.55-1.35z" />
            <path d="M12 13v8" />
            <path d="M9 21h6" />
            <path d="M5 3L3 5" />
            <path d="M19 3l2 2" />
          </svg>
        );
      case 'Edgy':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
        );
      case 'Cheerful':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <circle cx="12" cy="12" r="10" />
            <path d="M8 14s1.5 2 4 2 4-2 4-2" />
            <line x1="9" y1="9" x2="9.01" y2="9" />
            <line x1="15" y1="9" x2="15.01" y2="9" />
          </svg>
        );
      case 'Cool Pose':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M5 12h14" />
            <path d="M3 8a4 4 0 014-4h10a4 4 0 014 4v8a4 4 0 01-4 4H7a4 4 0 01-4-4z" />
            <path d="M8 12v-2" />
            <path d="M16 12v-2" />
          </svg>
        );
      case 'Minimalist':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <line x1="4" y1="12" x2="20" y2="12" />
          </svg>
        );
      case 'Vintage':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="12" cy="12" r="4" />
            <line x1="12" y1="3" x2="12" y2="5" />
            <line x1="12" y1="19" x2="12" y2="21" />
            <line x1="3" y1="12" x2="5" y2="12" />
            <line x1="19" y1="12" x2="21" y2="12" />
          </svg>
        );
      case 'Futuristic':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M4 12h1" />
            <path d="M19 12h1" />
            <path d="M8 18l-4-4 4-4" />
            <path d="M16 6l4 4-4 4" />
            <path d="M12 20v-4" />
            <path d="M12 8V4" />
          </svg>
        );
      case 'Streetwear':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M8 21h8" />
            <path d="M12 17V3" />
            <path d="M12 3h4l2 4-2 4h-4" />
            <path d="M12 3H8L6 7l2 4h4" />
          </svg>
        );
      case 'High Fashion':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        );
      case 'Sporty':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M6 3l12 4-12 4-1.5-2z" />
            <path d="M6 13l12 4-12 4-1.5-2z" />
          </svg>
        );
      case 'Bohemian':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M12 20.5c-2.5 0-5-2.5-5-5s2.5-5 5-5 5 2.5 5 5-2.5 5-5 5z" />
            <path d="M12 10V3.5" />
            <path d="M12 3.5L10 2" />
            <path d="M12 3.5L14 2" />
            <path d="M19 6l-2 2" />
            <path d="M5 6l2 2" />
          </svg>
        );
      case 'Gothic':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M12 3v5" />
            <path d="M9 8h6" />
            <path d="M9 21h6" />
            <path d="M12 17v4" />
            <path d="M4 21h16" />
            <path d="M4 12l8-9 8 9" />
          </svg>
        );
      case 'Punk':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3v18" />
            <path d="M3 12h18" />
            <path d="M17 7l-10 10" />
            <path d="M7 7l10 10" />
          </svg>
        );
      case 'Casual':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M20 12v8H4v-8" />
            <path d="M16 4h-3a4 4 0 00-4 4v8" />
          </svg>
        );
      case 'Formal':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M12 3L8 7v10h8V7l-4-4z" />
            <path d="M8 7h8" />
            <path d="M10 12l2 2 2-2" />
          </svg>
        );
      case 'Artistic':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M12 3c-5 5-5 13 0 18s13-5 18 0" />
            <path d="M3 12c5-5 13-5 18 0s-5 13 0 18" />
          </svg>
        );
      case 'Dramatic':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M2 12h20" />
            <path d="M12 2v20" />
            <path d="M4 4l16 16" />
            <path d="M4 20L20 4" />
          </svg>
        );
      case 'Playful':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M12 2c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6 2.69-6 6-6z" />
            <path d="M12 14c-4.42 0-8 3.58-8 8h16c0-4.42-3.58-8-8-8z" />
          </svg>
        );
      case 'Glamorous':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        );
      case 'Default':
      default:
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        );
    }
  };

  return getIcon();
};
