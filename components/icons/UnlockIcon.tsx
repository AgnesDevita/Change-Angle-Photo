
import React from 'react';

export const UnlockIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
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
    <rect x="4" y="10" width="16" height="10" rx="1" />
    <path d="M8 10V6a4 4 0 1 1 8 0" />
     <path d="M12 15v2" />
  </svg>
);