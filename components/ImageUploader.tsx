
import React, { useRef } from 'react';
import UploadIcon from './icons/UploadIcon';

interface ImageUploaderProps {
    onImageUpload: (file: File) => void;
    disabled: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, disabled }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onImageUpload(file);
        }
    };

    const handleClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="w-full max-w-lg mx-auto flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-600 rounded-2xl text-center bg-gray-800/50 hover:border-purple-400 hover:bg-gray-800 transition-all duration-300">
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/png, image/jpeg, image/webp"
                disabled={disabled}
            />
            <div className="mb-4 text-cyan-400">
                <UploadIcon className="w-16 h-16" />
            </div>
            <h2 className="text-2xl font-semibold mb-2 text-gray-200">Upload a Landmark Photo</h2>
            <p className="text-gray-400 mb-6">Let AI be your guide. Select a photo to begin your tour.</p>
            <button
                onClick={handleClick}
                disabled={disabled}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Choose an Image
            </button>
        </div>
    );
};

export default ImageUploader;
   