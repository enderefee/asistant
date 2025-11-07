import React, { useState, useMemo } from 'react';
import type { CompetitorAnalysisResult, GroundingSource } from '../types';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import AnalysisResultDisplay from './AnalysisResultDisplay';

interface CompetitorAnalysisTabProps {
    url: string;
    setUrl: (url: string) => void;
    imageFile: File | null;
    setImageFile: (file: File | null) => void;
    analysis: CompetitorAnalysisResult | null;
    sources: GroundingSource[];
    isLoading: boolean;
    error: string | null;
    onAnalyze: () => void;
}

const CompetitorAnalysisTab: React.FC<CompetitorAnalysisTabProps> = ({
    url,
    setUrl,
    imageFile,
    setImageFile,
    analysis,
    sources,
    isLoading,
    error,
    onAnalyze
}) => {
    
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setImageFile(e.target.files[0]);
        }
    };

    const imagePreviewUrl = useMemo(() => {
        if (imageFile) {
            return URL.createObjectURL(imageFile);
        }
        return null;
    }, [imageFile]);


    return (
        <div>
            <div className="space-y-4 mb-6">
                <div className="flex flex-col sm:flex-row items-center gap-2">
                    <input
                        type="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="Analiz için eBay ürün URL'sini yapıştırın"
                        className="flex-grow w-full bg-gray-700 text-gray-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 border-transparent border"
                        disabled={isLoading}
                    />
                    <button
                        onClick={onAnalyze}
                        disabled={isLoading || !url}
                        className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-emerald-600 text-white font-bold py-3 px-6 rounded-lg hover:opacity-90 transition-opacity duration-300 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Analiz Ediliyor...' : 'Analiz Et'}
                    </button>
                </div>
                
                 <div className="flex flex-col items-center justify-center w-full">
                    <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-40 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-700/50 hover:bg-gray-700/80 transition-colors">
                        {imagePreviewUrl ? (
                             <div className="relative w-full h-full">
                                <img src={imagePreviewUrl} alt="Yüklenen görsel önizlemesi" className="w-full h-full object-contain rounded-lg p-1" />
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setImageFile(null);
                                    }}
                                    className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1.5 hover:bg-black/70"
                                    aria-label="Görseli kaldır"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                             </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <svg className="w-8 h-8 mb-4 text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/>
                                </svg>
                                <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Yüklemek için tıklayın</span> veya sürükleyip bırakın</p>
                                <p className="text-xs text-gray-500">Görsel arama için ürün görseli (PNG, JPG)</p>
                            </div>
                        )}
                        <input id="dropzone-file" type="file" className="hidden" onChange={handleImageChange} accept="image/png, image/jpeg" />
                    </label>
                </div> 
            </div>
            
            {error && <ErrorMessage message={error} />}

            {isLoading && <LoadingSpinner message="Rakip ürün analiz ediliyor..." />}
            
            {!isLoading && !analysis && !error && (
                 <div className="text-center p-8 border-2 border-dashed border-gray-600 rounded-lg">
                    <h2 className="text-2xl font-semibold mb-4 text-gray-300">Rakibinizin Stratejisini Keşfedin</h2>
                    <p className="text-gray-400">
                        Bir eBay linki yapıştırın ve isteğe bağlı olarak ürün görseli yükleyerek fiyatlandırma, görsel arama ile bulunan en ucuz tedarikçiler ve optimizasyon ipuçları hakkında derinlemesine bilgi edinin.
                    </p>
                </div>
            )}

            {analysis && <AnalysisResultDisplay analysis={analysis} sources={sources} />}
        </div>
    );
};

export default CompetitorAnalysisTab;