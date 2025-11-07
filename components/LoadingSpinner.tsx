import React from 'react';

interface LoadingSpinnerProps {
    message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message = 'Veriler alınıyor...' }) => {
    return (
        <div className="flex flex-col items-center justify-center space-y-4 p-8">
            <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-emerald-400"></div>
            <p className="text-lg text-gray-300">{message}</p>
        </div>
    );
};

export default LoadingSpinner;