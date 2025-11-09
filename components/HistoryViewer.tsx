
import React from 'react';
import type { GeneratedContent } from '../types';
import { EyeIcon } from './icons/EyeIcon';
import { RestoreIcon } from './icons/RestoreIcon';
import { TrashIcon } from './icons/TrashIcon';

interface HistoryViewerProps {
  history: GeneratedContent[];
  onRestore: (view: GeneratedContent) => void;
  onDelete: (index: number) => void;
  onPreview: (imageUrl: string) => void;
  playClickSound: () => void;
}

export const HistoryViewer: React.FC<HistoryViewerProps> = ({ history, onRestore, onDelete, onPreview, playClickSound }) => {
  return (
    <div className="tech-panel p-4 sm:p-6 flex flex-col">
      <h2 className="text-2xl font-bold mb-4 text-center uppercase tracking-widest" style={{ color: 'var(--glow-ice-blue)', textShadow: '0 0 8px var(--glow-ice-blue)' }}>Archive</h2>
      {history.length === 0 ? (
        <div className="flex-grow flex items-center justify-center text-text-secondary min-h-[100px] uppercase text-sm tracking-wider">
          <p>Generated assets are stored here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 overflow-y-auto max-h-[400px] custom-scrollbar pr-2">
          {history.map((item, index) => (
            <div 
              key={index} 
              className="relative aspect-square rounded-sm overflow-hidden group cursor-pointer border-2 border-transparent hover:border-glow-green transition-colors"
              style={{ clipPath: 'polygon(0% 5px, 5px 0%, 100% 0%, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0% 100%)' }}
              title={`Yaw: ${item.yaw}°, Pitch: ${item.pitch}°`}
              onClick={() => onRestore(item)}
            >
              <img 
                src={item.image!} 
                alt={`History item ${index}`} 
                className="w-full h-full object-cover" 
              />
              <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 p-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRestore(item);
                  }}
                  className="p-1.5 rounded-full bg-panel-bg text-text-primary hover:bg-glow-violet hover:text-white transform hover:scale-110 transition-all"
                  title="Restore View"
                >
                  <RestoreIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    playClickSound();
                    onPreview(item.image!);
                  }}
                  className="p-1.5 rounded-full bg-panel-bg text-text-primary hover:bg-glow-violet hover:text-white transform hover:scale-110 transition-all"
                  title="Preview"
                >
                  <EyeIcon className="w-4 h-4" />
                </button>
                 <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(index);
                  }}
                  className="p-1.5 rounded-full bg-red-900/80 text-gray-200 hover:bg-danger-glow hover:text-white transform hover:scale-110 transition-all"
                  title="Delete"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};