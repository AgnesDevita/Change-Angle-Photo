
import React, { useState, useRef, useEffect } from 'react';
import { MannequinControl } from './MannequinControl';
import { PromptPreview } from './PromptPreview';
import { MagicWandIcon } from './icons/MagicWandIcon';
import { SparkleIcon } from './icons/SparkleIcon';
import { SpinnerIcon } from './icons/SpinnerIcon';
import { StyleIcon } from './icons/StyleIcon';
import { LockIcon } from './icons/LockIcon';

interface ControlPanelProps {
    yaw: number;
    pitch: number;
    shotType?: string;
    style: string;
    focusDetail: string;
    promptInfluence: number;
    isFocusDetailFixed: boolean;
    isAutoPromptLoading: boolean;
    isLockAnimating: boolean;
    onManualAngleChange: (newYaw: number, newPitch: number) => void;
    onPerspectiveChange: (newYaw: number, newPitch: number, shotType?: string) => void;
    onStyleChange: (style: string) => void;
    onFocusDetailChange: (detail: string) => void;
    onPromptInfluenceChange: (value: number) => void;
    onToggleFixFocusDetail: () => void;
    onGenerateAutoPrompt: () => void;
    onGenerate: () => void;
    isLoading: boolean;
    playClickSound: () => void;
}

const presets = [
    { name: 'Front', yaw: 0, pitch: 0 },
    { name: 'Right', yaw: 90, pitch: 0 },
    { name: 'Back', yaw: 180, pitch: 0 },
    { name: 'Left', yaw: -90, pitch: 0 },
    { name: 'Top', yaw: 0, pitch: 85 },
    { name: 'Bird\'s Eye', nameAbbr: 'Bird', yaw: 0, pitch: 90 },
    { name: 'Isometric', yaw: 45, pitch: 35 },
    { name: 'Dutch Angle', nameAbbr: 'Dutch', yaw: 25, pitch: -25 },
    { name: 'Worm\'s Eye', nameAbbr: 'Worm', yaw: 0, pitch: -90 },
    { name: 'Wide Shot', yaw: 0, pitch: 20, shotType: 'wide' },
    { name: 'Close Up', yaw: 0, pitch: 0, shotType: 'closeup' },
    { name: 'Extreme CU', nameAbbr: 'XCU', yaw: 0, pitch: 0, shotType: 'extreme-closeup' },
];

const styles = [
    'Default', 'Elegant', 'Photomodel', 'Edgy', 'Cheerful', 'Cool Pose',
    'Minimalist', 'Vintage', 'Futuristic', 'Streetwear', 'High Fashion',
    'Sporty', 'Bohemian', 'Gothic', 'Punk', 'Casual', 'Formal',
    'Artistic', 'Dramatic', 'Playful', 'Glamorous'
];

export const ControlPanel: React.FC<ControlPanelProps> = ({ 
    yaw, pitch, shotType, style, focusDetail, promptInfluence, isFocusDetailFixed, isAutoPromptLoading, isLockAnimating,
    onManualAngleChange, onPerspectiveChange, onStyleChange, onFocusDetailChange, onPromptInfluenceChange, onToggleFixFocusDetail, onGenerateAutoPrompt,
    onGenerate, isLoading, playClickSound 
}) => {
  const [isStylePickerOpen, setIsStylePickerOpen] = useState(false);
  const stylePickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (stylePickerRef.current && !stylePickerRef.current.contains(event.target as Node)) {
        setIsStylePickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleStyleSelect = (selectedStyle: string) => {
    playClickSound();
    onStyleChange(selectedStyle === 'Default' ? '' : selectedStyle);
    setIsStylePickerOpen(false);
  }
  
  const handlePresetClick = (preset) => {
    playClickSound();
    onPerspectiveChange(preset.yaw, preset.pitch, preset.shotType);
  }

  const currentStyleName = style === '' ? 'Default' : style;

  return (
    <div className="tech-panel p-4 sm:p-6 h-full flex flex-col">
        <div>
            <h2 className="text-3xl font-bold mb-4 text-center select-none uppercase tracking-wider">
                <span className="text-glow-violet" style={{ textShadow: '0 0 8px var(--glow-violet)' }}>CAMERA</span>
                <span className="text-glow-ice-blue"> CONTROL</span>
            </h2>
            <div className="flex justify-center">
                <MannequinControl 
                    yaw={yaw}
                    pitch={pitch}
                    onAngleUpdate={onManualAngleChange}
                    disabled={isLoading}
                    playClickSound={playClickSound}
                />
            </div>
            
            <div className="mt-6">
                <h3 className="text-center text-text-secondary font-semibold mb-2 uppercase tracking-widest text-sm">Presets</h3>
                <div className="grid grid-cols-3 gap-2">
                    {presets.map((preset) => {
                        const isPresetActive = preset.shotType
                            ? shotType === preset.shotType && yaw === preset.yaw && pitch === preset.pitch
                            : !shotType && yaw === preset.yaw && pitch === preset.pitch;
                        
                        return (
                            <button
                                key={preset.name}
                                onClick={() => handlePresetClick(preset)}
                                disabled={isLoading}
                                className={`py-2 px-1 text-sm tech-button ${isPresetActive ? 'active' : ''}`}
                            >
                                {preset.nameAbbr || preset.name}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="mt-6 relative" ref={stylePickerRef}>
                <label htmlFor="style-select-button" className="block text-center text-text-secondary font-semibold mb-2 uppercase tracking-widest text-sm">Style / Pose</label>
                <button
                    id="style-select-button"
                    onClick={() => { playClickSound(); setIsStylePickerOpen(prev => !prev); }}
                    disabled={isLoading}
                    className="w-full tech-button px-3 py-2 text-sm flex items-center justify-between"
                    aria-haspopup="true"
                    aria-expanded={isStylePickerOpen}
                >
                    <span className="flex items-center gap-2">
                      <StyleIcon styleName={currentStyleName} className="w-5 h-5" />
                      {currentStyleName}
                    </span>
                    <svg className={`w-4 h-4 text-text-secondary transition-transform ${isStylePickerOpen ? 'transform rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
                {isStylePickerOpen && (
                    <div className="absolute z-20 top-full mt-2 w-full max-h-60 overflow-y-auto custom-scrollbar bg-base-bg border border-glow-violet rounded-lg shadow-lg p-2 animate-fade-in">
                        <div className="grid grid-cols-3 gap-2">
                            {styles.map(s => (
                                <button
                                    key={s}
                                    onClick={() => handleStyleSelect(s)}
                                    className={`flex flex-col items-center justify-center p-2 rounded-md text-xs text-center transition-colors tech-button ${currentStyleName === s ? 'active' : ''}`}
                                >
                                    <StyleIcon styleName={s} className="w-8 h-8 mb-1" />
                                    <span>{s}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-6">
                <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                        <label htmlFor="custom-focus" className="text-text-secondary font-semibold uppercase tracking-widest text-sm">Focus Detail</label>
                        <button 
                            onClick={onGenerateAutoPrompt}
                            disabled={isLoading || isAutoPromptLoading}
                            className="text-text-secondary hover:text-glow-green disabled:text-metal-dark disabled:cursor-wait transition-colors"
                            title="Auto-generate focus details"
                        >
                            {isAutoPromptLoading ? <SpinnerIcon className="w-5 h-5" /> : <SparkleIcon className="w-5 h-5" />}
                        </button>
                    </div>
                    <div className="flex items-center gap-2" title="Keep this prompt after generating">
                        <input
                            type="checkbox"
                            id="fix-prompt-checkbox"
                            name="fix-prompt-checkbox"
                            checked={isFocusDetailFixed}
                            onChange={onToggleFixFocusDetail}
                            disabled={isLoading}
                            className="w-4 h-4 text-glow-violet bg-panel-bg border-metal-dark rounded focus:ring-glow-green focus:ring-offset-base-bg cursor-pointer disabled:cursor-not-allowed"
                        />
                        <label htmlFor="fix-prompt-checkbox" className="text-sm text-text-secondary cursor-pointer select-none flex items-center gap-1">
                            <LockIcon className={`w-3 h-3 ${isLockAnimating ? 'animate-icon-pop' : ''}`} />
                            <span>LOCK</span>
                        </label>
                    </div>
                </div>
                <input
                    type="text"
                    id="custom-focus"
                    name="custom-focus"
                    value={focusDetail}
                    onChange={(e) => onFocusDetailChange(e.target.value)}
                    disabled={isLoading || isAutoPromptLoading}
                    placeholder={isAutoPromptLoading ? "ANALYZING ASSET..." : "e.g., 'the cranial casing'"}
                    className={`w-full border border-metal-dark rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-glow-violet disabled:opacity-50 ${isAutoPromptLoading ? 'cursor-wait' : ''}`}
                />
            </div>
            
            <div className="mt-6">
                 <label htmlFor="prompt-influence" className="block text-center text-text-secondary font-semibold mb-2 uppercase tracking-widest text-sm">
                    Directive Influence: <span className="font-bold text-glow-green">{promptInfluence}%</span>
                 </label>
                 <input
                    type="range"
                    id="prompt-influence"
                    name="prompt-influence"
                    min="0"
                    max="100"
                    step="5"
                    value={promptInfluence}
                    onChange={(e) => onPromptInfluenceChange(parseInt(e.target.value, 10))}
                    disabled={isLoading}
                    className="w-full h-2 bg-metal-dark rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-glow-green [&::-moz-range-thumb]:bg-glow-green disabled:opacity-50"
                    title="Controls directive influence on generation."
                />
            </div>

            <div className="font-mono w-full flex justify-around mt-6 text-lg bg-base-bg/50 p-3 rounded-sm border border-metal-dark/50">
                <span className="text-text-secondary">Yaw: <span className="text-text-primary">{yaw}°</span></span>
                <span className="text-text-secondary">Pitch: <span className="text-text-primary">{pitch}°</span></span>
            </div>
            <PromptPreview yaw={yaw} pitch={pitch} shotType={shotType} />
        </div>
        <div className="mt-auto pt-6">
            <button
                onClick={onGenerate}
                disabled={isLoading}
                className="w-full font-bold py-3 px-4 rounded-lg flex items-center justify-center text-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-bg focus:ring-glow-green generate-button disabled:bg-slate-600 disabled:shadow-none disabled:cursor-wait disabled:opacity-50"
            >
                <MagicWandIcon className="w-6 h-6 mr-2"/>
                {isLoading ? 'GENERATING...' : 'GENERATE'}
            </button>
        </div>
    </div>
  );
};