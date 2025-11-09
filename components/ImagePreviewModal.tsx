import React, { useEffect, useState, useRef, useCallback } from 'react';
import { ZoomInIcon } from './icons/ZoomInIcon';
import { ZoomOutIcon } from './icons/ZoomOutIcon';
import { ResetZoomIcon } from './icons/ResetZoomIcon';

interface ImagePreviewModalProps {
  imageUrl: string;
  onClose: () => void;
  playClickSound: () => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 8;
const ZOOM_SENSITIVITY = 0.005;

interface TransformState {
  scale: number;
  x: number;
  y: number;
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({ imageUrl, onClose, playClickSound }) => {
  const [transform, setTransform] = useState<TransformState>({ scale: 1, x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const lastPanPoint = useRef({ x: 0, y: 0 });
  const lastTouchDist = useRef(0);

  const getDisplayedImageSize = useCallback(() => {
    const container = containerRef.current;
    const image = imageRef.current;
    if (!container || !image || !image.naturalWidth) return { width: 0, height: 0 };
    
    const containerRect = container.getBoundingClientRect();
    const imageAspectRatio = image.naturalWidth / image.naturalHeight;
    const containerAspectRatio = containerRect.width / containerRect.height;

    let width = containerRect.width;
    let height = containerRect.height;

    if (imageAspectRatio > containerAspectRatio) {
      height = width / imageAspectRatio;
    } else {
      width = height * imageAspectRatio;
    }
    return { width, height };
  }, []);

  const updateTransform = useCallback((updater: (prev: TransformState) => TransformState) => {
    setTransform(prev => {
      const newState = updater(prev);
      const container = containerRef.current;
      if (!container) return newState;

      const clampedScale = Math.max(MIN_SCALE, Math.min(newState.scale, MAX_SCALE));

      if (clampedScale <= MIN_SCALE) {
        return { scale: 1, x: 0, y: 0 };
      }

      const { width: dispWidth, height: dispHeight } = getDisplayedImageSize();
      const maxPanX = (dispWidth * clampedScale - dispWidth) / 2;
      const maxPanY = (dispHeight * clampedScale - dispHeight) / 2;
      
      const clampedX = Math.max(-maxPanX, Math.min(newState.x, maxPanX));
      const clampedY = Math.max(-maxPanY, Math.min(newState.y, maxPanY));

      return { scale: clampedScale, x: clampedX, y: clampedY };
    });
  }, [getDisplayedImageSize]);

  const resetTransform = useCallback(() => {
    playClickSound();
    setTransform({ scale: 1, x: 0, y: 0 });
  }, [playClickSound]);

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    
    // Position of cursor relative to the center of the container
    const mouseX = e.clientX - rect.left - rect.width / 2;
    const mouseY = e.clientY - rect.top - rect.height / 2;

    updateTransform(prev => {
      const newScale = prev.scale - e.deltaY * ZOOM_SENSITIVITY * prev.scale;
      const scaleFactor = (newScale / prev.scale) - 1;

      // Adjust translation to keep point under cursor stationary
      const newX = prev.x - (mouseX - prev.x) * scaleFactor;
      const newY = prev.y - (mouseY - prev.y) * scaleFactor;

      return { scale: newScale, x: newX, y: newY };
    });
  }, [updateTransform]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    if (transform.scale <= 1) return;
    setIsPanning(true);
    lastPanPoint.current = { x: e.clientX, y: e.clientY };
  }, [transform.scale]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isPanning) return;
    const deltaX = e.clientX - lastPanPoint.current.x;
    const deltaY = e.clientY - lastPanPoint.current.y;
    lastPanPoint.current = { x: e.clientX, y: e.clientY };
    
    updateTransform(prev => ({
      scale: prev.scale,
      x: prev.x + deltaX,
      y: prev.y + deltaY,
    }));
  }, [isPanning, updateTransform]);

  const handleMouseUp = useCallback(() => setIsPanning(false), []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (transform.scale <= 1 && e.touches.length === 1) return;

    if (e.touches.length === 1) {
      setIsPanning(true);
      lastPanPoint.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    } else if (e.touches.length === 2) {
      setIsPanning(false);
      lastTouchDist.current = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  }, [transform.scale]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    if (e.touches.length === 1 && isPanning) {
      const deltaX = e.touches[0].clientX - lastPanPoint.current.x;
      const deltaY = e.touches[0].clientY - lastPanPoint.current.y;
      lastPanPoint.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      updateTransform(prev => ({
          scale: prev.scale,
          x: prev.x + deltaX,
          y: prev.y + deltaY,
      }));
    } else if (e.touches.length === 2) {
        const newDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const scaleFactor = newDist / lastTouchDist.current;
        lastTouchDist.current = newDist;

        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left - rect.width/2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top - rect.height/2;

        updateTransform(prev => {
          const newScale = prev.scale * scaleFactor;
          const scaleChange = (newScale / prev.scale) - 1;
          const newX = prev.x - (midX - prev.x) * scaleChange;
          const newY = prev.y - (midY - prev.y) * scaleChange;
          return { scale: newScale, x: newX, y: newY };
        });
    }
  }, [isPanning, updateTransform]);

  const handleTouchEnd = useCallback(() => {
    setIsPanning(false);
    lastTouchDist.current = 0;
  }, []);
  
  const zoomIn = () => { playClickSound(); updateTransform(prev => ({...prev, scale: prev.scale * 1.5 })); };
  const zoomOut = () => { playClickSound(); updateTransform(prev => ({...prev, scale: prev.scale / 1.5 })); };

  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => handleMouseMove(e);
    const handleGlobalMouseUp = () => handleMouseUp();
    
    if (isPanning) {
      window.addEventListener('mousemove', handleGlobalMouseMove);
      window.addEventListener('mouseup', handleGlobalMouseUp);
    }

    const currentContainer = containerRef.current;
    if (currentContainer) {
      currentContainer.addEventListener('wheel', handleWheel, { passive: false });
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      if (currentContainer) {
        currentContainer.removeEventListener('wheel', handleWheel);
      }
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [onClose, isPanning, handleMouseMove, handleMouseUp, handleWheel]);
  
  const handleClose = () => {
    playClickSound();
    onClose();
  }

  const isZoomed = transform.scale > 1;

  return (
    <div
      className="fixed inset-0 z-50 bg-base-bg/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
      onClick={handleClose}
      aria-modal="true"
      role="dialog"
    >
      <button
        onClick={handleClose}
        className="absolute top-4 right-4 z-50 tech-button danger p-2"
        style={{ clipPath: 'polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)' }}
        aria-label="Close preview"
        title="Close (Esc)"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div
        ref={containerRef}
        className={`relative max-w-screen-xl max-h-[90vh] w-full h-full flex items-center justify-center overflow-hidden ${isZoomed ? (isPanning ? 'pannable panning' : 'pannable') : ''}`}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={handleMouseDown}
        onDoubleClick={resetTransform}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <img
          ref={imageRef}
          src={imageUrl}
          alt="Generated view preview"
          className="object-contain max-w-full max-h-full border-2 border-glow-violet/50 shadow-2xl shadow-glow-violet/20"
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            transition: isPanning ? 'none' : 'transform 0.1s ease-out',
          }}
        />
      </div>

       <div className="zoom-controls">
            <button onClick={zoomOut} disabled={transform.scale <= MIN_SCALE} className="p-2 tech-button" title="Zoom Out">
                <ZoomOutIcon className="w-6 h-6" />
            </button>
            <button onClick={resetTransform} disabled={transform.scale <= MIN_SCALE} className="p-2 tech-button" title="Reset View">
                <ResetZoomIcon className="w-6 h-6" />
            </button>
            <button onClick={zoomIn} disabled={transform.scale >= MAX_SCALE} className="p-2 tech-button" title="Zoom In">
                <ZoomInIcon className="w-6 h-6" />
            </button>
        </div>
    </div>
  );
};
