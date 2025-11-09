import React from 'react';
import { KeyboardIcon } from './icons/KeyboardIcon';

interface ManualPromptInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}

export const ManualPromptInput: React.FC<ManualPromptInputProps> = ({ value, onChange, disabled }) => {
  return (
    <div className="tech-panel p-4 sm:p-6 flex flex-col h-full">
      <div className="flex items-center gap-3 mb-3">
        <KeyboardIcon className="w-6 h-6 text-glow-ice-blue" />
        <h3 className="text-xl uppercase font-bold tracking-widest text-glow-ice-blue" style={{ textShadow: '0 0 8px var(--glow-ice-blue)' }}>
          Manual Override
        </h3>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Enter a custom prompt here. This will override 'Style' and 'Focus Detail' settings. Camera angle will still be applied."
        className="w-full flex-grow bg-[var(--metal-light)] border border-metal-dark rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-glow-violet disabled:opacity-50 custom-scrollbar resize-none text-[var(--base-bg)] placeholder:text-[var(--metal-dark)]"
        rows={4}
      />
      <p className="text-xs text-text-secondary mt-2">Overrides 'Style' & 'Focus Detail'. Camera perspective is preserved.</p>
    </div>
  );
};