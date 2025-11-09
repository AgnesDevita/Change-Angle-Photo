
import React, { useState, useEffect, useRef } from 'react';
import type { GeneratedContent } from '../types';
import { DownloadIcon } from './icons/DownloadIcon';
import { EyeIcon } from './icons/EyeIcon';
import { UpscaleIcon } from './icons/UpscaleIcon';
import { SpinnerIcon } from './icons/SpinnerIcon';

const generationMessages = [
    'Initializing AI Core...',
    'Analyzing Asset Geometry...',
    'Calculating Perspective Matrix...',
    'Rendering Photorealistic Textures...',
    'Applying Global Illumination...',
    'Finalizing Output...'
];

const upscaleMessages = [
    'Booting Upscale Matrix...',
    'Enhancing Pixel Resolution...',
    'Refining Surface Details...',
    'Applying Anti-Aliasing Filters...',
    'Finalizing High-Res Asset...'
];

const useCyclingMessages = (messages: string[], active: boolean) => {
    const [message, setMessage] = useState(messages[0]);

    useEffect(() => {
        if (active) {
            let index = 0;
            const interval = setInterval(() => {
                index = (index + 1) % messages.length;
                setMessage(messages[index]);
            }, 2000);
            return () => clearInterval(interval);
        } else {
            setMessage(messages[0]);
        }
    }, [active, messages]);

    return message;
};

const GenerationLoader: React.FC<{ originalImageUrl: string }> = ({ originalImageUrl }) => {
    const loadingMessage = useCyclingMessages(generationMessages, true);
    return (
        <div className="absolute inset-0 z-20 bg-base-bg/80 flex flex-col items-center justify-center rounded-sm backdrop-blur-sm p-4">
            <div className="relative w-2/3 h-2/3">
                <img 
                    src={originalImageUrl} 
                    alt="Loading Blueprint" 
                    className="w-full h-full object-contain blueprint-image"
                />
            </div>
            <p className="mt-4 text-lg uppercase tracking-widest text-glow-green" style={{ animation: 'text-flicker 1.5s infinite' }}>
                {loadingMessage}
            </p>
            <div className="w-2/3 mt-2 h-1 bg-glow-green/20 rounded-full overflow-hidden">
                <div className="h-full bg-glow-green" style={{ animation: 'progress-bar-fill 12s linear infinite' }}></div>
            </div>
        </div>
    );
};

const UpscalingLoader: React.FC = () => {
    const loadingMessage = useCyclingMessages(upscaleMessages, true);
    return (
        <div className="absolute inset-0 z-20 bg-base-bg/80 flex items-center justify-center rounded-sm backdrop-blur-sm animate-fade-in">
            <div className="flex flex-col items-center justify-center text-text-secondary">
                <UpscaleIcon className="animate-pulse h-10 w-10 text-glow-green" />
                <p className="mt-4 text-lg uppercase tracking-wider text-glow-green" style={{ animation: 'text-flicker 1.5s infinite' }}>
                    {loadingMessage}
                </p>
            </div>
        </div>
    );
};

interface GeneratedImageViewerProps {
  originalImage: { url: string; } | null;
  currentView: GeneratedContent | null;
  isLoading: boolean;
  isUpscaling: boolean;
  activeFilter: string;
  onRemove: () => void;
  onPreview: (imageUrl: string) => void;
  onFilterChange: (filter: string) => void;
  onUpscale: () => void;
  playClickSound: () => void;
}

const filters = [
  { value: 'none', label: 'None' },
  { value: 'grayscale(100%)', label: 'Grayscale' },
  { value: 'sepia(100%)', label: 'Sepia' },
  { value: 'blur(4px)', label: 'Blur' },
  { value: 'brightness(1.4)', label: 'Bright' },
  { value: 'contrast(1.8)', label: 'Contrast' },
  { value: 'invert(100%)', label: 'Invert' },
  { value: 'saturate(2)', label: 'Saturate' },
];

export const GeneratedImageViewer: React.FC<GeneratedImageViewerProps> = ({ originalImage, currentView, isLoading, isUpscaling, onRemove, onPreview, activeFilter, onFilterChange, onUpscale, playClickSound }) => {
  const imageStyle: React.CSSProperties = {
    filter: activeFilter === 'none' ? undefined : activeFilter,
    transition: 'filter 0.3s ease-out',
  };
  
  const [isGlowing, setIsGlowing] = useState(false);
  const prevViewImage = useRef<string | null | undefined>(null);

  useEffect(() => {
    // Trigger glow only when a *new* image appears (generation, restore, upscale)
    if (currentView?.image && currentView.image !== prevViewImage.current) {
        setIsGlowing(true);
        const timer = setTimeout(() => setIsGlowing(false), 1500); // Match animation duration
        prevViewImage.current = currentView.image;
        return () => clearTimeout(timer);
    }
  }, [currentView]);

  return (
    <div className={`relative w-full h-full tech-panel p-2 sm:p-4 flex flex-col items-center justify-start select-none ${isGlowing ? 'animate-glow-once' : ''}`}>
        {currentView?.image && !isLoading && (
            <button 
                onClick={onRemove}
                className="absolute top-3 right-3 z-20 tech-button danger p-1.5"
                style={{ clipPath: 'polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)' }}
                aria-label="Remove generated image"
                title="Remove generated image"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        )}
        <div className="w-full flex justify-between items-center mb-2">
            <h3 className="text-2xl uppercase font-bold tracking-widest text-glow-green" style={{ textShadow: '0 0 8px var(--glow-green)'}}>Generated View</h3>
            {currentView?.image && !isLoading && (
              <div className="flex items-center gap-2">
                <select 
                  id="filter-select"
                  title="Apply visual filter"
                  value={activeFilter} 
                  onChange={(e) => onFilterChange(e.target.value)}
                  className="bg-base-bg border border-metal-dark text-text-primary text-sm rounded-sm py-1 pl-2 pr-7 focus:ring-1 focus:ring-glow-violet focus:border-glow-violet focus:outline-none appearance-none cursor-pointer"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%238C8C95' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                    backgroundPosition: 'right 0.5rem center',
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: '1.25em 1.25em',
                  }}
                >
                  {filters.map(filter => (
                    <option key={filter.value} value={filter.value}>{filter.label}</option>
                  ))}
                </select>
              </div>
            )}
        </div>
        <div className="relative w-full aspect-[4/3] flex items-center justify-center group bg-base-bg/50 rounded-sm">
            {isLoading && originalImage && <GenerationLoader originalImageUrl={originalImage.url} />}
            
            {isUpscaling && !isLoading && <UpscalingLoader />}
            
            {currentView?.image ? (
                <>
                    <img 
                        src={currentView.image} 
                        alt={`Generated at Yaw ${currentView.yaw}°, Pitch ${currentView.pitch}°`} 
                        className={`object-contain w-full h-full rounded-sm transition-opacity ${(isLoading || isUpscaling) ? 'opacity-10' : ''}`}
                        style={imageStyle}
                    />
                    {isUpscaling && <div className="absolute inset-0 scan-grid"></div>}
                    <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 flex-wrap bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <a 
                            href={currentView.image}
                            download={`generated_view_yaw${currentView.yaw}_pitch${currentView.pitch}.png`}
                            className="flex items-center gap-2 py-2 px-4 rounded-md text-text-primary transition-all transform hover:scale-105 tech-button"
                            aria-label="Download Image"
                            title="Download Image"
                            onClick={playClickSound}
                        >
                            <DownloadIcon className="w-5 h-5"/>
                            <span>Download</span>
                        </a>
                         <button
                            onClick={() => { playClickSound(); onPreview(currentView.image!); }}
                            className="flex items-center gap-2 py-2 px-4 rounded-md text-text-primary transition-all transform hover:scale-105 tech-button"
                            aria-label="Preview Image"
                            title="Preview Image"
                        >
                            <EyeIcon className="w-5 h-5"/>
                            <span>Preview</span>
                        </button>
                        {!currentView.isUpscaled && (
                            <button
                                onClick={onUpscale}
                                disabled={isUpscaling || isLoading}
                                className="flex items-center gap-2 py-2 px-4 rounded-md text-text-primary transition-all transform hover:scale-105 tech-button"
                                aria-label="Upscale Image"
                                title="Upscale Image (2x)"
                            >
                                {isUpscaling ? (
                                    <>
                                        <SpinnerIcon className="w-5 h-5"/>
                                        <span>Upscaling...</span>
                                    </>
                                ) : (
                                    <>
                                        <UpscaleIcon className="w-5 h-5"/>
                                        <span>Upscale</span>
                                    </>
                                )}
                            </button>
                        )}
                         {currentView.isUpscaled && (
                            <div
                                className="flex items-center gap-2 py-2 px-4 rounded-md bg-green-800/80 text-green-200"
                                title="Image has been upscaled"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span>Upscaled</span>
                            </div>
                        )}
                    </div>
                </>
            ) : (
                !isLoading && (
                <div className="text-center text-text-secondary h-full flex items-center justify-center uppercase text-sm tracking-widest">
                    <p>AI-Generated view will appear here.</p>
                </div>
                )
            )}
        </div>

        <div className="w-full bg-base-bg/30 mt-3 p-3 rounded-sm text-sm text-text-secondary h-28 overflow-y-auto custom-scrollbar border border-metal-dark/30">
            {currentView?.text && !isLoading ? (
                <p className="break-words text-left">{currentView.text}</p>
            ) : (
                <div className="flex items-center justify-center h-full">
                    <p className="text-text-secondary uppercase text-xs tracking-wider">
                        {isLoading ? 'Analyzing perspective...' : 'AI analysis will appear here.'}
                    </p>
                </div>
            )}
        </div>
    </div>
  );
};