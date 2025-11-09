
import React, { useCallback, useState } from 'react';
import { UploadIcon } from './icons/UploadIcon';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      onImageUpload(files[0]);
    }
  };

  const onDragEnter = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const onDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, [onImageUpload]);

  const dropzoneClasses = `relative flex flex-col items-center justify-center w-full max-w-2xl mx-auto h-80 p-8 text-center bg-panel-bg border border-dashed rounded-lg cursor-pointer transition-all duration-300 tech-panel
    ${isDragging ? 'border-glow-green scale-105 shadow-lg shadow-glow-green/20' : 'border-glow-violet/50 hover:border-glow-green'}`;

  return (
    <div className="flex items-center justify-center p-4 mt-10">
      <label
        htmlFor="dropzone-file"
        className={dropzoneClasses}
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
      >
        <div className="flex flex-col items-center justify-center z-10">
            <UploadIcon className="w-12 h-12 mb-4 text-metal-dark" />
          <p className="mb-2 text-lg text-text-secondary">
            <span className="font-semibold text-glow-green">UPLOAD ASSET</span> or drag and drop
          </p>
          <p className="text-sm text-text-secondary uppercase">Format: PNG, JPG, WEBP | Max Size: 10MB</p>
        </div>
        <input 
          id="dropzone-file" 
          type="file" 
          className="hidden" 
          accept="image/png, image/jpeg, image/webp"
          onChange={(e) => handleFileChange(e.target.files)}
        />
      </label>
    </div>
  );
};