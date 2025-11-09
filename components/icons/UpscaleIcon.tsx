
import React from 'react';

export const UpscaleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <path d="M12 3v18" />
    <path d="M3 12h18" />
    <path d="M18 9v6" />
    <path d="M6 9v6" />
    <path d="M9 6h6" />
    <path d="M9 18h6" />
  </svg>
);