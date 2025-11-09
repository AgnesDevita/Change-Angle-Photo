
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { LockIcon } from './icons/LockIcon';

const CORRECT_PIN = '1705';

interface PinEntryProps {
  onSuccess: () => void;
}

export const PinEntry: React.FC<PinEntryProps> = ({ onSuccess }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  
  const playClickSound = () => {
    const audio = document.getElementById('audio-click') as HTMLAudioElement;
    if (audio) {
        audio.currentTime = 0;
        audio.play().catch(console.error);
    }
  };


  const handlePinChange = useCallback((value: string) => {
    playClickSound();
    if (pin.length < 4) {
      setError('');
      setPin(p => p + value);
    }
  }, [pin.length]);

  const handleDelete = useCallback(() => {
    playClickSound();
    setError('');
    setPin(p => p.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    playClickSound();
    setError('');
    setPin('');
  }, []);

  const handleSubmit = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    if (pin === CORRECT_PIN) {
      onSuccess();
    } else {
      setError('ACCESS DENIED. PLEASE RETRY.');
      setPin('');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }
  }, [pin, onSuccess]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleSubmit();
      } else if (!isNaN(parseInt(e.key, 10))) {
        handlePinChange(e.key);
      } else if (e.key === 'Backspace') {
        handleDelete();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleSubmit, handlePinChange, handleDelete]);

  return (
    <div className="fixed inset-0 z-50 bg-base-bg/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className={`w-full max-w-xs tech-panel p-6 sm:p-8 text-center ${isShaking ? 'animate-shake' : ''}`}>
        <LockIcon className="w-12 h-12 mx-auto mb-4 text-glow-green" />
        <h1 className="text-2xl font-bold text-text-primary mb-2 uppercase tracking-widest">Access Code</h1>
        <p className="text-text-secondary mb-6 uppercase text-sm">System access restricted</p>

        <div className="flex justify-center items-center gap-3 mb-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className={`w-4 h-4 transition-all duration-200 border-2 ${
                pin.length > index ? 'bg-glow-green border-glow-green' : 'bg-transparent border-metal-dark'
              }`}
              style={{ clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)'}}
            ></div>
          ))}
        </div>
        
        <input 
            ref={inputRef}
            type="password"
            value={pin}
            readOnly
            maxLength={4}
            className="opacity-0 absolute"
            aria-label="PIN input"
        />

        {error && (
            <p className="text-red-400 text-sm mb-4 h-5 font-mono">{error}</p>
        )}
        {!error && <div className="h-5 mb-4"></div>}
        
        <div className="grid grid-cols-3 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                <button
                    key={num}
                    onClick={() => handlePinChange(num)}
                    className="p-3 rounded-full bg-base-bg/50 text-text-primary text-2xl font-bold hover:bg-glow-violet/30 transition-colors focus:outline-none focus:ring-2 focus:ring-glow-green"
                >
                    {num}
                </button>
            ))}
             <button
                onClick={handleClear}
                className="p-3 rounded-full bg-base-bg/50 text-text-secondary text-lg font-semibold hover:bg-glow-violet/30 transition-colors focus:outline-none focus:ring-2 focus:ring-glow-green"
            >
                C
            </button>
            <button
                onClick={() => handlePinChange('0')}
                className="p-3 rounded-full bg-base-bg/50 text-text-primary text-2xl font-bold hover:bg-glow-violet/30 transition-colors focus:outline-none focus:ring-2 focus:ring-glow-green"
            >
                0
            </button>
            <button
                onClick={handleDelete}
                className="p-3 rounded-full bg-base-bg/50 text-text-secondary text-lg font-semibold hover:bg-glow-violet/30 transition-colors focus:outline-none focus:ring-2 focus:ring-glow-green flex items-center justify-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z" />
              </svg>
            </button>
        </div>
        
        <form onSubmit={handleSubmit}>
            <button
                type="submit"
                disabled={pin.length !== 4}
                className="w-full mt-6 tech-button bg-glow-violet/50 font-bold py-3 px-4 text-lg disabled:cursor-not-allowed"
            >
                Authenticate
            </button>
        </form>
      </div>
       <style>
        {`
          @keyframes shake {
            10%, 90% { transform: translate3d(-1px, 0, 0); }
            20%, 80% { transform: translate3d(2px, 0, 0); }
            30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
            40%, 60% { transform: translate3d(4px, 0, 0); }
          }
          .animate-shake {
            animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
          }
        `}
      </style>
    </div>
  );
};