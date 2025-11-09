
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { BrushIcon } from './icons/BrushIcon';
import { EraserIcon } from './icons/EraserIcon';
import { RestoreIcon } from './icons/RestoreIcon';
import { TrashIcon } from './icons/TrashIcon';

interface ImageEditorModalProps {
  imageUrl: string;
  onSave: (maskDataUrl: string) => void;
  onClose: () => void;
}

const colors = ['#FFFFFF', '#EF4444', '#F97316', '#EAB308', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899', '#000000'];

export const ImageEditorModal: React.FC<ImageEditorModalProps> = ({ imageUrl, onSave, onClose }) => {
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const history = useRef<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'brush' | 'eraser'>('brush');
  const [color, setColor] = useState('#EF4444');
  const [lineWidth, setLineWidth] = useState(15);
  
  const getCanvasContext = () => canvasRef.current?.getContext('2d');

  const saveHistory = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = getCanvasContext();
    if (!canvas || !ctx) return;

    const newHistory = history.current.slice(0, historyIndex + 1);
    newHistory.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    history.current = newHistory;
    setHistoryIndex(newHistory.length - 1);
  }, [historyIndex]);

  const handleResize = useCallback(() => {
    const image = imageRef.current;
    const canvas = canvasRef.current;
    const ctx = getCanvasContext();
    if (!image || !canvas || !ctx) return;

    const { width, height, top, left } = image.getBoundingClientRect();
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.style.top = `${top}px`;
    canvas.style.left = `${left}px`;
    
    if (historyIndex >= 0) {
        ctx.putImageData(history.current[historyIndex], 0, 0);
    }
  }, [historyIndex]);

  useEffect(() => {
    const image = imageRef.current;
    if (image) {
      const handleLoad = () => handleResize();
      image.addEventListener('load', handleLoad);
      window.addEventListener('resize', handleResize);
      if (image.complete) handleLoad();
      return () => {
        image.removeEventListener('load', handleLoad);
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [handleResize]);
  
  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const touch = 'touches' in e ? e.touches[0] : null;
    const clientX = touch ? touch.clientX : (e as React.MouseEvent).clientX;
    const clientY = touch ? touch.clientY : (e as React.MouseEvent).clientY;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
  };

  const startDrawing = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const coords = getCoordinates(e);
    if (!coords) return;
    const ctx = getCanvasContext();
    if (!ctx) return;
    setIsDrawing(true);
    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = tool === 'brush' ? 'source-over' : 'destination-out';
  }, [color, lineWidth, tool]);

  const draw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();
    const coords = getCoordinates(e);
    if (!coords) return;
    const ctx = getCanvasContext();
    if (!ctx) return;
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  }, [isDrawing]);

  const finishDrawing = useCallback(() => {
    if (!isDrawing) return;
    const ctx = getCanvasContext();
    if (!ctx) return;
    ctx.closePath();
    setIsDrawing(false);
    saveHistory();
  }, [isDrawing, saveHistory]);

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      getCanvasContext()?.putImageData(history.current[newIndex], 0, 0);
    } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        const canvas = canvasRef.current;
        const ctx = getCanvasContext();
        if (!canvas || !ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.current.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      getCanvasContext()?.putImageData(history.current[newIndex], 0, 0);
    }
  }, [historyIndex]);

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = getCanvasContext();
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    saveHistory();
  };
  
  const handleApplyMask = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onSave(canvas.toDataURL('image/png'));
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.ctrlKey || event.metaKey) {
        if (event.key === 'z') { event.preventDefault(); handleUndo(); }
        if (event.key === 'y') { event.preventDefault(); handleRedo(); }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [onClose, handleUndo, handleRedo]);

  return (
    <div
      className="fixed inset-0 z-50 bg-base-bg/80 backdrop-blur-md flex flex-col items-center justify-center animate-fade-in"
      aria-modal="true"
      role="dialog"
    >
      <div className="absolute top-4 z-50 tech-panel p-2 flex flex-wrap items-center justify-center gap-2 sm:gap-4">
        <div className="flex items-center gap-1">
            <button onClick={() => setTool('brush')} className={`p-2 rounded-md transition-colors tech-button ${tool === 'brush' ? 'active' : ''}`} title="Brush"><BrushIcon className="w-6 h-6"/></button>
            <button onClick={() => setTool('eraser')} className={`p-2 rounded-md transition-colors tech-button ${tool === 'eraser' ? 'active' : ''}`} title="Eraser"><EraserIcon className="w-6 h-6"/></button>
        </div>
        <div className="h-8 w-px bg-metal-dark/50 hidden sm:block"></div>
        <div className="flex items-center gap-2">
            <span className="text-text-secondary text-sm">Size:</span>
            <input type="range" min="1" max="100" value={lineWidth} onChange={e => setLineWidth(Number(e.target.value))} className="w-24 h-2 bg-metal-dark rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-glow-green [&::-moz-range-thumb]:bg-glow-green" />
        </div>
         <div className="h-8 w-px bg-metal-dark/50 hidden sm:block"></div>
        <div className="flex items-center gap-2">
            {colors.map(c => (
                <button key={c} onClick={() => setColor(c)} style={{backgroundColor: c}} className={`w-7 h-7 rounded-full border-2 transition-all ${color === c ? 'border-glow-green scale-110 ring-2 ring-glow-green ring-offset-2 ring-offset-slate-800' : 'border-metal-dark hover:border-metal-light'}`} />
            ))}
            <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-8 h-8 p-0 border-2 border-metal-dark rounded-full cursor-pointer appearance-none bg-transparent [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-none" />
        </div>
         <div className="h-8 w-px bg-metal-dark/50 hidden sm:block"></div>
         <div className="flex items-center gap-1">
            <button onClick={handleUndo} disabled={historyIndex < 0} className="p-2 rounded-md tech-button disabled:opacity-50" title="Undo (Ctrl+Z)"><RestoreIcon className="w-6 h-6 transform -scale-x-100" /></button>
            <button onClick={handleRedo} disabled={historyIndex >= history.current.length - 1} className="p-2 rounded-md tech-button disabled:opacity-50" title="Redo (Ctrl+Y)"><RestoreIcon className="w-6 h-6" /></button>
            <button onClick={handleClear} className="p-2 rounded-md tech-button" title="Clear All"><TrashIcon className="w-6 h-6" /></button>
        </div>
      </div>
      
      <div className="relative w-full h-full flex items-center justify-center p-20">
        <img
          ref={imageRef}
          src={imageUrl}
          alt="Image to edit"
          className="object-contain max-w-full max-h-full"
          crossOrigin="anonymous"
        />
        <canvas
            ref={canvasRef}
            className="absolute cursor-crosshair"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={finishDrawing}
            onMouseLeave={finishDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={finishDrawing}
        />
      </div>

       <div className="absolute bottom-4 z-50 flex items-center gap-4">
        <button onClick={onClose} className="py-2 px-6 tech-button bg-metal-dark/20 border-metal-dark font-semibold">Cancel</button>
        <button onClick={handleApplyMask} className="py-2 px-6 tech-button bg-glow-green/80 border-glow-green text-black font-bold flex items-center gap-2"><BrushIcon className="w-5 h-5" /> Apply Marking</button>
       </div>
    </div>
  );
};
