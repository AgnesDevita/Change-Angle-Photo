
import React, { useCallback, useRef, useState } from 'react';
import { ResetIcon } from './icons/ResetIcon';
import { LockIcon } from './icons/LockIcon';
import { UnlockIcon } from './icons/UnlockIcon';

interface MannequinControlProps {
    yaw: number;
    pitch: number;
    onAngleUpdate: (newYaw: number, newPitch: number) => void;
    disabled: boolean;
    playClickSound: () => void;
}

export const MannequinControl: React.FC<MannequinControlProps> = ({ yaw, pitch, onAngleUpdate, disabled, playClickSound }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isLocked, setIsLocked] = useState(false);

    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (disabled || isLocked || !containerRef.current) return;
        
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const yawRange = 180; 
        const pitchRange = 90;

        const newYaw = ((x - centerX) / centerX) * yawRange;
        const newPitch = -((y - centerY) / centerY) * pitchRange;

        onAngleUpdate(Math.round(newYaw), Math.round(newPitch));

    }, [disabled, isLocked, onAngleUpdate]);
    
    const handleClick = () => {
        if (!disabled) {
            playClickSound();
            setIsLocked(prev => !prev);
        }
    };
    
    const handleReset = (e) => {
        e.stopPropagation();
        playClickSound();
        onAngleUpdate(0, 0);
    }

    const cursorStyle = disabled ? 'wait' : isLocked ? 'pointer' : 'crosshair';

    return (
        <div
            ref={containerRef}
            className="relative w-56 h-56 sm:w-64 sm:h-64 perspective-[1000px] select-none touch-none flex items-center justify-center p-4 transition-all duration-300"
            style={{
                cursor: cursorStyle,
                background: 'radial-gradient(circle, rgba(92, 0, 255, 0.1) 0%, transparent 65%)',
            }}
            onMouseMove={handleMouseMove}
            onClick={handleClick}
            title={`Yaw: ${yaw}°, Pitch: ${pitch}° | Click to ${isLocked ? 'unlock' : 'lock'}`}
        >
            {/* Background HUD Rings */}
            <div className="absolute inset-2 z-0 border border-glow-violet/20 rounded-full"></div>
            <div className="absolute inset-8 z-0 border border-glow-violet/20 rounded-full"></div>
            <div className="absolute w-full h-px bg-glow-violet/20 top-1/2"></div>
            <div className="absolute h-full w-px bg-glow-violet/20 left-1/2"></div>
            

            {/* Controls */}
             <button
                onClick={handleReset}
                disabled={disabled}
                className="absolute bottom-2 right-2 z-20 p-1.5 rounded-full bg-panel-bg/80 text-text-secondary hover:bg-glow-violet hover:text-white transition-all transform hover:scale-110 disabled:opacity-50"
                aria-label="Reset view"
                title="Reset view"
            >
                <ResetIcon className="w-5 h-5" />
            </button>

            <button
                onClick={handleClick}
                disabled={disabled}
                className="absolute bottom-2 left-2 z-20 p-1.5 rounded-full bg-panel-bg/80 text-text-secondary hover:bg-glow-violet hover:text-white transition-all transform hover:scale-110 disabled:opacity-50"
                aria-label={isLocked ? 'Unlock controls' : 'Lock controls'}
                title={isLocked ? 'Unlock controls' : 'Lock controls'}
            >
                {isLocked ? <LockIcon className="w-5 h-5" /> : <UnlockIcon className="w-5 h-5" />}
            </button>
            

            {/* Gyroscope */}
            <div
                className="w-4/5 h-4/5 relative transition-transform duration-100 ease-out z-10"
                style={{ transformStyle: 'preserve-3d', transform: `rotateX(${-pitch}deg) rotateY(${yaw}deg)` }}
            >
                {/* Rings */}
                <div className="absolute inset-0 border-2 border-glow-violet/80 rounded-full" style={{ transform: 'rotateY(90deg)' }}></div>
                <div className="absolute inset-[15%] border border-glow-green/70 rounded-full" style={{ transform: 'rotateX(60deg) rotateY(30deg)' }}></div>
                <div className="absolute inset-[30%] border border-glow-ice-blue/60 rounded-full" style={{ transform: 'rotateX(-50deg) rotateY(-40deg)' }}></div>

                {/* Core */}
                <div className="absolute top-1/2 left-1/2 w-8 h-8 -mt-4 -ml-4 rounded-full bg-glow-green" style={{ transform: 'translateZ(0px)', boxShadow: '0 0 20px var(--glow-green), inset 0 0 5px white' }}></div>
                
                {/* Arrow indicating front */}
                <div 
                    className="absolute w-0 h-0 top-[calc(50%-5px)] left-[calc(50%-10px)]"
                    style={{
                        transform: 'translateZ(80px) rotateX(90deg)',
                        borderLeft: '10px solid transparent',
                        borderRight: '10px solid transparent',
                        borderTop: '15px solid var(--glow-green)',
                        filter: 'drop-shadow(0 0 5px var(--glow-green))'
                    }}
                >
                </div>
            </div>
        </div>
    );
};