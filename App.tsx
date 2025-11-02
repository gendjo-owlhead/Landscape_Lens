
import React, { useState, useCallback } from 'react';
import { LandmarkInfo, LoadingStep } from './types';
import { identifyLandmark, fetchLandmarkHistory, generateNarration } from './services/geminiService';
import { decode, decodeAudioData } from './utils/audioUtils';

import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import AnalysisResult from './components/AnalysisResult';
import LoadingIndicator from './components/LoadingIndicator';
import ResetIcon from './components/icons/ResetIcon';

const App: React.FC = () => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string>('');
    const [landmarkInfo, setLandmarkInfo] = useState<LandmarkInfo | null>(null);
    const [loadingStep, setLoadingStep] = useState<LoadingStep>(LoadingStep.IDLE);
    const [error, setError] = useState<string>('');

    const resetState = () => {
        setImageFile(null);
        setImageUrl('');
        setLandmarkInfo(null);
        setLoadingStep(LoadingStep.IDLE);
        setError('');
    };

    const handleImageUpload = useCallback(async (file: File) => {
        resetState();
        setImageFile(file);
        setImageUrl(URL.createObjectURL(file));
        setError('');
        
        try {
            // Step 1: Identify Landmark
            setLoadingStep(LoadingStep.IDENTIFYING);
            const landmarkName = await identifyLandmark(file);
            if (!landmarkName) {
                throw new Error("Could not identify a landmark in the photo. Please try a clearer image.");
            }

            // Step 2: Fetch History
            setLoadingStep(LoadingStep.FETCHING_HISTORY);
            const { text: history, sources } = await fetchLandmarkHistory(landmarkName);

            // Step 3: Generate Audio
            setLoadingStep(LoadingStep.GENERATING_AUDIO);
            const audioBase64 = await generateNarration(history);
            const audioBytes = decode(audioBase64);
            const audioBuffer = await decodeAudioData(audioBytes, 24000, 1);

            // Step 4: Set final result
            setLandmarkInfo({
                name: landmarkName,
                history,
                sources,
                audioBuffer,
            });
            setLoadingStep(LoadingStep.DONE);

        } catch (err: any) {
            console.error("Analysis failed:", err);
            setError(err.message || "An unexpected error occurred. Please try again.");
            setLoadingStep(LoadingStep.IDLE);
        }
    }, []);

    const isLoading = loadingStep !== LoadingStep.IDLE && loadingStep !== LoadingStep.DONE;

    return (
        <div className="min-h-screen bg-gray-900 font-sans flex flex-col items-center p-4">
             <style>{`
                .animate-fade-in {
                    animation: fadeIn 0.5s ease-in-out;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
             `}</style>
            <Header />
            <main className="w-full flex-grow flex flex-col items-center justify-center container mx-auto px-4 py-8">
                {!imageFile && <ImageUploader onImageUpload={handleImageUpload} disabled={isLoading} />}
                
                {isLoading && <LoadingIndicator step={loadingStep} />}

                {error && !isLoading && (
                    <div className="text-center p-8 bg-red-900/50 border border-red-700 rounded-lg animate-fade-in">
                        <p className="text-red-300 text-lg">{error}</p>
                         <button onClick={resetState} className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors">Try Again</button>
                    </div>
                )}
                
                {landmarkInfo && imageUrl && loadingStep === LoadingStep.DONE && (
                    <div className="w-full flex flex-col items-center animate-fade-in">
                        <AnalysisResult imageUrl={imageUrl} result={landmarkInfo} />
                         <button
                            onClick={resetState}
                            className="mt-8 flex items-center gap-2 px-6 py-3 bg-gray-700 text-white font-semibold rounded-lg shadow-md hover:bg-gray-600 transform hover:scale-105 transition-all duration-300"
                        >
                            <ResetIcon className="w-5 h-5"/>
                            Start New Tour
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
};

export default App;
   