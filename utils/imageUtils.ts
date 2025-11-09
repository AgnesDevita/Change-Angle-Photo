
export const upscaleImage = (base64Image: string, scaleFactor: number = 2): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        return reject(new Error('Could not get canvas context.'));
      }

      canvas.width = img.width * scaleFactor;
      canvas.height = img.height * scaleFactor;

      // Use high-quality image smoothing
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Simulate AI processing time
      setTimeout(() => {
        // Get the mime type from the original base64 string
        const mimeType = base64Image.substring(base64Image.indexOf(":") + 1, base64Image.indexOf(";"));
        resolve(canvas.toDataURL(mimeType, 0.95)); // Use high quality for jpeg/png
      }, 1500); // 1.5 second delay
    };
    img.onerror = (error) => {
      reject(new Error('Failed to load image for upscaling.'));
    };
    img.src = base64Image;
  });
};
