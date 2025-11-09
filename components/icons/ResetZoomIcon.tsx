import React from 'react';

export const ResetZoomIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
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
    <path d="M21 7v6h-6" />
    <path d="M3 17v-6h6" />
    <path d="M21 13a9 9 0 0 1-9 8 9 9 0 0 1-9-8" />
    <path d="M3 11a9 9 0 0 1 9-8 9 9 0 0 1 9 8" />
  </svg>
);