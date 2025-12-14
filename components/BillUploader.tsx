import React, { useCallback, useState } from 'react';
import { Upload, FileText, Loader2, Image as ImageIcon } from 'lucide-react';

interface BillUploaderProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

export const BillUploader: React.FC<BillUploaderProps> = ({ onFileSelect, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      handleFile(file);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      handleFile(file);
    }
  };

  const handleFile = (file: File) => {
    // Create preview
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    onFileSelect(file);
  };

  return (
    <div className="w-full max-w-xl mx-auto mb-8">
      <div 
        className={`relative group flex flex-col items-center justify-center w-full min-h-[300px] p-6 rounded-2xl border-2 border-dashed transition-all duration-300 ease-in-out
          ${dragActive ? 'border-indigo-500 bg-indigo-50 scale-[1.02]' : 'border-gray-300 bg-white hover:border-indigo-400 hover:bg-gray-50'}
          ${isLoading ? 'opacity-75 pointer-events-none' : ''}
          ${preview ? 'border-solid border-indigo-200' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          onChange={handleChange}
          accept="image/*"
          disabled={isLoading}
        />
        
        {isLoading ? (
          <div className="flex flex-col items-center text-indigo-600 animate-pulse">
            <Loader2 className="w-12 h-12 mb-4 animate-spin" />
            <p className="text-lg font-medium">Extracting data with Gemini AI...</p>
            <p className="text-sm text-indigo-400 mt-2">This may take a few seconds</p>
          </div>
        ) : preview ? (
          <div className="relative w-full h-full flex flex-col items-center">
            <div className="relative w-full h-64 mb-4 rounded-lg overflow-hidden shadow-sm">
                <img src={preview} alt="Bill Preview" className="w-full h-full object-contain" />
            </div>
            <div className="flex items-center space-x-2 text-indigo-600 bg-indigo-50 px-4 py-2 rounded-full">
                <FileText className="w-4 h-4" />
                <span className="text-sm font-medium">Change Image</span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-gray-500 transition-colors group-hover:text-indigo-500">
            <div className="w-16 h-16 mb-4 rounded-full bg-indigo-50 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Upload className="w-8 h-8 text-indigo-500" />
            </div>
            <p className="text-lg font-semibold mb-2">Upload Electricity Bill</p>
            <p className="text-sm text-center max-w-xs text-gray-400">
              Drag and drop your image here, or click to browse. <br/>Supports JPG, PNG.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
