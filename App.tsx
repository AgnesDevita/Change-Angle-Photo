
import React, { useState, useCallback, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ControlPanel } from './components/ControlPanel';
import { generateImageView, generateFocusPrompt } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import type { GeneratedContent } from './types';
import { GeneratedImageViewer } from './components/GeneratedImageViewer';
import { ImagePreviewModal } from './components/ImagePreviewModal';
import { SupportIcon } from './components/icons/SupportIcon';
import { HistoryViewer } from './components/HistoryViewer';
import { upscaleImage } from './utils/imageUtils';
import { PinEntry } from './components/PinEntry';
import { ManualPromptInput } from './components/ManualPromptInput';

const playSound = (id: string, loop: boolean = false) => {
    const audio = document.getElementById(id) as HTMLAudioElement;
    if (audio) {
        audio.currentTime = 0;
        audio.loop = loop;
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                // Ignore AbortError which occurs when play() is interrupted by pause() in quick succession.
                // This is a common and expected browser behavior, not a critical error.
                if (error.name !== 'AbortError') {
                    console.error('Audio playback failed:', error);
                }
            });
        }
    }
};

const stopSound = (id: string) => {
    const audio = document.getElementById(id) as HTMLAudioElement;
    if (audio) {
        audio.pause();
        audio.currentTime = 0;
    }
}

const playClickSound = () => playSound('audio-click');
const playSuccessSound = () => playSound('audio-success');
const playRemoveSound = () => playSound('audio-remove');
const playToggleSound = () => playSound('audio-toggle');


export default function App(): React.ReactElement {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [originalImage, setOriginalImage] = useState<{ base64: string; type: string; url: string; } | null>(null);
  const [currentView, setCurrentView] = useState<GeneratedContent | null>(null);
  const [history, setHistory] = useState<GeneratedContent[]>([]);
  const [displayYaw, setDisplayYaw] = useState<number>(0);
  const [displayPitch, setDisplayPitch] = useState<number>(0);
  const [shotType, setShotType] = useState<string | undefined>();
  const [style, setStyle] = useState<string>('');
  const [focusDetail, setFocusDetail] = useState<string>('');
  const [manualPrompt, setManualPrompt] = useState<string>('');
  const [promptInfluence, setPromptInfluence] = useState<number>(70);
  const [isFocusDetailFixed, setIsFocusDetailFixed] = useState<boolean>(false);
  const [activeFilter, setActiveFilter] = useState<string>('none');
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isUpscaling, setIsUpscaling] = useState<boolean>(false);
  const [isAutoPromptLoading, setIsAutoPromptLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  
  const [isLockAnimating, setIsLockAnimating] = useState<boolean>(false);

  useEffect(() => {
    if (isLoading || isUpscaling) {
      playSound('audio-load', true);
    } else {
      stopSound('audio-load');
    }
  }, [isLoading, isUpscaling]);

  useEffect(() => {
    // Clean up object URL when component unmounts or image changes
    return () => {
      if (originalImage?.url) {
        URL.revokeObjectURL(originalImage.url);
      }
    };
  }, [originalImage]);

  const handleGenerateClick = useCallback(async () => {
    if (!originalImage) {
      setError('Cannot generate view without an original image.');
      return;
    }
    
    playClickSound();
    setIsLoading(true);
    setError(null);
    try {
      const result = await generateImageView(originalImage.base64, originalImage.type, displayYaw, displayPitch, shotType, focusDetail, style, promptInfluence, manualPrompt);
      setCurrentView(result);
      setHistory(prev => [result, ...prev]); // Add to history
      setActiveFilter('none');
      playSuccessSound();
      // Reset state after generation
      setDisplayYaw(0);
      setDisplayPitch(0);
      setShotType(undefined);
      setManualPrompt(''); // Always clear manual prompt
      if (!isFocusDetailFixed) {
        setFocusDetail('');
        setStyle('');
        setPromptInfluence(70);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Generation failed: ${errorMessage}`);
      setCurrentView(null);
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, displayYaw, displayPitch, shotType, focusDetail, style, promptInfluence, isFocusDetailFixed, manualPrompt]);

  const handleImageUpload = useCallback(async (file: File) => {
    setError(null);
    setCurrentView(null);
    setHistory([]); // Clear history
    if (originalImage?.url) {
      URL.revokeObjectURL(originalImage.url);
    }
    setOriginalImage(null);
    setIsLoading(true);

    try {
      const { base64, mimeType } = await fileToBase64(file);
      const objectUrl = URL.createObjectURL(file);
      setOriginalImage({ base64, type: mimeType, url: objectUrl });
      setDisplayYaw(0);
      setDisplayPitch(0);
      setShotType(undefined);
      setStyle('');
      setFocusDetail('');
      setManualPrompt('');
      setPromptInfluence(70);
      setIsFocusDetailFixed(false); // Reset fix state
      setActiveFilter('none');
      playSuccessSound();
      // Do not generate the initial view automatically. Wait for user interaction.
    } catch (err) {
      setError('Failed to process image. Please try another file.');
      console.error(err);
    } finally {
        setIsLoading(false);
    }
// FIX: The dependency array for useCallback was using a property `originalImage?.url` which can violate exhaustive-deps rules. Changed to depend on the whole `originalImage` object.
  }, [originalImage]);
  
  const handleManualAngleChange = useCallback((newYaw: number, newPitch: number) => {
    setDisplayYaw(newYaw);
    setDisplayPitch(newPitch);
  }, []);

  const handlePerspectiveChange = useCallback((newYaw: number, newPitch: number, newShotType?: string) => {
      setDisplayYaw(newYaw);
      setDisplayPitch(newPitch);
      setShotType(newShotType);
  }, []);

  const handleStyleChange = useCallback((newStyle: string) => {
    setStyle(newStyle);
    playClickSound();
  }, []);
  
  const handleFocusDetailChange = useCallback((detail: string) => {
    setFocusDetail(detail);
  }, []);
  
  const handleManualPromptChange = useCallback((prompt: string) => {
    setManualPrompt(prompt);
  }, []);

  const handlePromptInfluenceChange = useCallback((value: number) => {
    setPromptInfluence(value);
  }, []);

  const handleToggleFixFocusDetail = useCallback(() => {
    playToggleSound();
    setIsFocusDetailFixed(prev => !prev);
    setIsLockAnimating(true);
    setTimeout(() => setIsLockAnimating(false), 300);
  }, []);

  const handleGenerateAutoPrompt = useCallback(async () => {
    if (!originalImage) {
        setError('Upload an image first to generate a prompt.');
        return;
    }
    playClickSound();
    setIsAutoPromptLoading(true);
    setError(null);
    try {
        const prompt = await generateFocusPrompt(originalImage.base64, originalImage.type);
        setFocusDetail(prompt);
        playSuccessSound();
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Auto-prompt generation failed: ${errorMessage}`);
    } finally {
        setIsAutoPromptLoading(false);
    }
  }, [originalImage]);
  
  const handleRemoveImage = useCallback(() => {
    playRemoveSound();
    if (originalImage?.url) {
        URL.revokeObjectURL(originalImage.url);
    }
    setOriginalImage(null);
    setCurrentView(null);
    setHistory([]); // Clear history
    setError(null);
    setStyle('');
    setFocusDetail('');
    setManualPrompt('');
    setPromptInfluence(70);
    setIsFocusDetailFixed(false);
    setActiveFilter('none');
// FIX: The dependency array for useCallback was using a property `originalImage?.url` which can violate exhaustive-deps rules. Changed to depend on the whole `originalImage` object.
  }, [originalImage]);

  const handleRemoveGeneratedView = useCallback(() => {
    playRemoveSound();
    setCurrentView(null);
    setActiveFilter('none');
  }, []);

  const handleRestoreFromHistory = useCallback((view: GeneratedContent) => {
    playClickSound();
    setCurrentView(view);
    setPromptInfluence(view.promptInfluence ?? 70);
    setActiveFilter('none');
  }, []);

  const handleDeleteFromHistory = useCallback((indexToDelete: number) => {
    playRemoveSound();
    const deletedItemImage = history[indexToDelete]?.image;
    setHistory(prev => prev.filter((_, index) => index !== indexToDelete));
    if (currentView?.image === deletedItemImage) {
        setCurrentView(null);
        setActiveFilter('none');
    }
  }, [currentView, history]);

  const handlePreviewImage = useCallback((imageUrl: string) => {
    setPreviewImageUrl(imageUrl);
    setIsPreviewOpen(true);
  }, []);

  const handleClosePreview = useCallback(() => {
    setIsPreviewOpen(false);
    setPreviewImageUrl(null);
  }, []);

  const handleFilterChange = useCallback((filter: string) => {
    setActiveFilter(filter);
  }, []);

  const handleUpscaleImage = useCallback(async () => {
    if (!currentView || !currentView.image || isUpscaling || isLoading) return;
    playClickSound();
    setIsUpscaling(true);
    setError(null);

    try {
        const originalImageSrc = currentView.image;
        const upscaledImage = await upscaleImage(originalImageSrc);

        const updatedView: GeneratedContent = {
            ...currentView,
            image: upscaledImage,
            isUpscaled: true,
        };

        setCurrentView(updatedView);

        // Also update the image in history
        setHistory(prevHistory => {
            const historyIndex = prevHistory.findIndex(item => item.image === originalImageSrc);
            if (historyIndex !== -1) {
                const newHistory = [...prevHistory];
                newHistory[historyIndex] = updatedView;
                return newHistory;
            }
            return prevHistory;
        });
        
        playSuccessSound();

    // FIX: The catch block had an incorrect arrow function syntax `(err) => {`. It has been corrected to the standard `(err) {` syntax. This also resolves the subsequent "Cannot find name" errors which were caused by the parser getting confused by the syntax error.
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Upscaling failed: ${errorMessage}`);
    } finally {
        setIsUpscaling(false);
    }
}, [currentView, isUpscaling, isLoading]);

  const handleLoginSuccess = useCallback(() => {
    setIsAuthenticated(true);
  }, []);

  if (!isAuthenticated) {
    return <PinEntry onSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-transparent text-slate-200 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-screen-2xl">
        <header className="relative text-center mb-8">
          <a 
            href="https://link.dana.id/minta?full_url=https://qr.dana.id/v1/281012092025110541498616" 
            target="_blank" 
            rel="noopener noreferrer"
            title="Support Project"
            className="absolute top-0 right-0 z-10 flex items-center gap-2 py-2 px-3 bg-slate-800/60 backdrop-blur-sm rounded-lg text-sm text-slate-400 hover:text-slate-100 hover:bg-sky-600/80 transition-all duration-200 transform hover:scale-105"
          >
            <SupportIcon className="w-5 h-5" />
            <span className="hidden sm:inline">Support</span>
          </a>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-widest" style={{ textShadow: '0 0 10px var(--glow-violet), 0 0 20px var(--glow-violet)'}}>
            R.01 <span style={{color: 'var(--glow-green)'}}>CHANGE ANGLE</span>
          </h1>
        </header>

        <main className="w-full">
          {!originalImage ? (
            <ImageUploader onImageUpload={handleImageUpload} />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 xl:col-span-3">
                <ControlPanel 
                  yaw={displayYaw}
                  pitch={displayPitch}
                  shotType={shotType}
                  style={style}
                  focusDetail={focusDetail}
                  promptInfluence={promptInfluence}
                  isFocusDetailFixed={isFocusDetailFixed}
                  isAutoPromptLoading={isAutoPromptLoading}
                  isLockAnimating={isLockAnimating}
                  onManualAngleChange={handleManualAngleChange}
                  onPerspectiveChange={handlePerspectiveChange}
                  onStyleChange={handleStyleChange}
                  onFocusDetailChange={handleFocusDetailChange}
                  onPromptInfluenceChange={handlePromptInfluenceChange}
                  onToggleFixFocusDetail={handleToggleFixFocusDetail}
                  onGenerateAutoPrompt={handleGenerateAutoPrompt}
                  onGenerate={handleGenerateClick}
                  isLoading={isLoading || isUpscaling}
                  playClickSound={playClickSound}
                />
              </div>
              <div className="lg:col-span-4 xl:col-span-4 flex flex-col gap-6">
                 <div className="relative w-full aspect-[4/3] tech-panel p-2 sm:p-4 flex flex-col items-center justify-center group">
                    <button 
                        onClick={handleRemoveImage}
                        className="absolute top-3 right-3 z-20 tech-button danger p-1.5"
                        style={{ clipPath: 'polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)' }}
                        aria-label="Remove image"
                        title="Remove image"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                    <h3 className="text-2xl mb-2 uppercase font-bold tracking-widest text-glow-green" style={{ textShadow: '0 0 8px var(--glow-green)'}}>Original Asset</h3>
                    <div className="relative w-full h-full">
                        <img 
                            src={originalImage.url} 
                            alt="User uploaded original"
                            className="object-contain w-full h-full max-h-[60vh] rounded-sm"
                        />
                    </div>
                 </div>
                 <ManualPromptInput
                    value={manualPrompt}
                    onChange={handleManualPromptChange}
                    disabled={isLoading || isUpscaling}
                  />
              </div>
              <div className="lg:col-span-4 xl:col-span-5 flex flex-col gap-6">
                 <GeneratedImageViewer
                  originalImage={originalImage}
                  currentView={currentView}
                  isLoading={isLoading}
                  isUpscaling={isUpscaling}
                  onRemove={handleRemoveGeneratedView}
                  onPreview={handlePreviewImage}
                  activeFilter={activeFilter}
                  onFilterChange={handleFilterChange}
                  onUpscale={handleUpscaleImage}
                  playClickSound={playClickSound}
                />
                <HistoryViewer 
                  history={history}
                  onRestore={handleRestoreFromHistory}
                  onDelete={handleDeleteFromHistory}
                  onPreview={handlePreviewImage}
                  playClickSound={playClickSound}
                />
              </div>
            </div>
          )}
          {error && (
            <div className="mt-6 text-center p-4 bg-red-900/50 text-red-300 border border-red-700 rounded-lg max-w-4xl mx-auto tech-panel" style={{ borderColor: 'var(--danger-glow)' }}>
              <p><strong>SYSTEM ALERT:</strong> {error}</p>
            </div>
          )}
        </main>
      </div>
      <footer className="text-center mt-12 text-text-secondary text-sm tracking-wider">
        <p>AI CORE: ACTIVE | NEURAL LINK: STABLE | CREATIVE PROTOCOL: ENGAGED</p>
      </footer>
      {isPreviewOpen && previewImageUrl && (
        <ImagePreviewModal imageUrl={previewImageUrl} onClose={handleClosePreview} playClickSound={playClickSound} />
      )}
    </div>
  );
}
