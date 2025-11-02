
import React, { useState, useEffect, useRef } from 'react';
import { LandmarkInfo } from '../types';
import PlayIcon from './icons/PlayIcon';
import PauseIcon from './icons/PauseIcon';

interface AnalysisResultProps {
    imageUrl: string;
    result: LandmarkInfo;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({ imageUrl, result }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [isZoomed, setIsZoomed] = useState(false);
    const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsZoomed(false);
            }
        };

        if (isZoomed) {
            window.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isZoomed]);


    useEffect(() => {
        // Ensure AudioContext is only created after a user interaction (like clicking play).
        return () => {
            // Cleanup on unmount
            if (audioSourceRef.current) {
                audioSourceRef.current.stop();
            }
        };
    }, []);

    const togglePlayback = () => {
        if (!result.audioBuffer) return;

        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        const audioContext = audioContextRef.current;


        if (isPlaying) {
            audioSourceRef.current?.stop();
            audioSourceRef.current = null;
            setIsPlaying(false);
        } else {
            const source = audioContext.createBufferSource();
            source.buffer = result.audioBuffer;
            source.connect(audioContext.destination);
            source.onended = () => {
                setIsPlaying(false);
                audioSourceRef.current = null;
            };
            source.start();
            audioSourceRef.current = source;
            setIsPlaying(true);
        }
    };


    return (
        <>
            <div className="w-full max-w-4xl mx-auto bg-gray-800/50 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-md animate-fade-in">
                <div className="grid md:grid-cols-2 gap-8 p-8">
                    <div className="flex flex-col space-y-4">
                        <img 
                            src={imageUrl} 
                            alt="Uploaded Landmark" 
                            className="w-full h-auto object-cover rounded-lg shadow-lg cursor-zoom-in transition-transform duration-300 hover:scale-105" 
                            onClick={() => setIsZoomed(true)}
                            aria-label="Zoom in on landmark image"
                        />
                        {result.audioBuffer && (
                            <button
                                onClick={togglePlayback}
                                className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                            >
                                {isPlaying ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
                                <span>{isPlaying ? 'Pause Narration' : 'Play Narration'}</span>
                            </button>
                        )}
                    </div>
                    <div className="flex flex-col">
                        <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400 mb-4">{result.name}</h2>
                        <div className="prose prose-invert max-w-none text-gray-300 overflow-y-auto max-h-96 pr-2">
                            <p>{result.history}</p>
                        </div>
                        {result.sources.length > 0 && (
                            <div className="mt-6 pt-4 border-t border-gray-700">
                                <h3 className="text-lg font-semibold text-gray-400 mb-2">Sources</h3>
                                <ul className="list-disc list-inside space-y-1">
                                    {result.sources.map((source, index) => (
                                        <li key={index}>
                                            <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
                                                {source.title}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {isZoomed && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Zoomed landmark view"
                    className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 animate-fade-in-fast cursor-zoom-out"
                    onClick={() => setIsZoomed(false)}
                >
                    <style>{`
                    .animate-fade-in-fast {
                        animation: fadeInModal 0.2s ease-in-out;
                    }
                     @keyframes fadeInModal {
                        from { opacity: 0; }
                        to { opacity: 1; }
                    }
                    `}</style>
                    <img
                        src={imageUrl}
                        alt="Zoomed Landmark"
                        className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}
        </>
    );
};

export default AnalysisResult;
