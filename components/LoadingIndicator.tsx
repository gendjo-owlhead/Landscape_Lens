
import React from 'react';
import { LoadingStep } from '../types';

interface LoadingIndicatorProps {
    step: LoadingStep;
}

const stepMessages: Record<LoadingStep, string> = {
    [LoadingStep.IDLE]: '',
    [LoadingStep.IDENTIFYING]: 'Identifying your landmark...',
    [LoadingStep.FETCHING_HISTORY]: 'Researching its history...',
    [LoadingStep.GENERATING_AUDIO]: 'Creating your audio guide...',
    [LoadingStep.DONE]: 'All set!',
};

const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ step }) => {
    if (step === LoadingStep.IDLE || step === LoadingStep.DONE) {
        return null;
    }

    return (
        <div className="flex flex-col items-center justify-center p-8 space-y-4">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-cyan-400"></div>
            <p className="text-lg text-gray-300 font-medium">{stepMessages[step]}</p>
        </div>
    );
};

export default LoadingIndicator;
   