import React from 'react';
import type { Product, GroundingSource } from '../types';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import ProductCard from './ProductCard';

interface RegionalTrendsTabProps {
    favorites: Product[];
    onToggleFavorite: (product: Product) => void;
    onSelectProduct: (product: Product) => void;
    products: Product[];
    sources: GroundingSource[];
    isLoading: boolean;
    error: string | null;
    locationError: string | null;
    searchLocation: string;
    setSearchLocation: (location: string) => void;
    displayLocation: string | null;
    onFetchByGeolocation: () => void;
    onFetchBySearch: () => void;
    onRefetch: () => void;
}

const RegionalTrendsTab: React.FC<RegionalTrendsTabProps> = ({ 
    favorites, 
    onToggleFavorite, 
    onSelectProduct,
    products,
    sources,
    isLoading,
    error,
    locationError,
    searchLocation,
    setSearchLocation,
    displayLocation,
    onFetchByGeolocation,
    onFetchBySearch,
    onRefetch,
}) => {
    
    return (
        <div className="flex flex-col items-center">
            {isLoading && products.length === 0 && <LoadingSpinner message={displayLocation ? `${displayLocation} için trendler aranıyor...` : "Bölgesel trendler aranıyor..."}/>}
            {error && <ErrorMessage message={error} />}
            {locationError && !error && <ErrorMessage message={locationError} />}
            
            {!isLoading && products.length === 0 && (
                <div className="text-center w-full max-w-lg mx-auto">
                    <h2 className="text-2xl font-semibold mb-4 text-gray-300">Bir Bölgedeki Trendleri Keşfedin</h2>
                    <p className="text-gray-400 mb-6">Bir konum arayın veya mevcut konumunuzu kullanarak popüler ürünleri bulun.</p>
                    
                    <div className="space-y-4">
                         <div className="flex flex-col sm:flex-row items-center gap-2 p-4 bg-gray-700/50 rounded-lg border border-gray-600">
                             <input
                                type="text"
                                value={searchLocation}
                                onChange={(e) => setSearchLocation(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && onFetchBySearch()}
                                placeholder="Örn: 'Tokyo, Japonya', 'Londra'..."
                                className="flex-grow w-full bg-gray-800 text-gray-100 rounded-md px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 border-transparent border"
                            />
                             <button
                                onClick={onFetchBySearch}
                                disabled={isLoading || !searchLocation}
                                className="w-full sm:w-auto bg-emerald-600 text-white font-semibold py-2.5 px-5 rounded-lg hover:bg-emerald-500 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Trendleri Bul
                            </button>
                        </div>

                        <div className="flex items-center text-center">
                            <div className="flex-grow border-t border-gray-600"></div>
                            <span className="flex-shrink mx-4 text-gray-400 font-semibold">VEYA</span>
                            <div className="flex-grow border-t border-gray-600"></div>
                        </div>

                        <button
                            onClick={onFetchByGeolocation}
                            className="w-full bg-gray-600 text-gray-200 font-semibold py-2.5 px-5 rounded-lg hover:bg-gray-500 transition-colors duration-300"
                        >
                            Mevcut Konumumu Kullan
                        </button>
                    </div>
                </div>
            )}

            {products.length > 0 && (
                 <div className="w-full">
                    <div className="w-full mb-6 text-center">
                        <h2 className="text-2xl font-semibold text-gray-300">
                            Trendler: <span className="text-emerald-400">{displayLocation}</span>
                        </h2>
                    </div>

                    {isLoading && <LoadingSpinner message="Yeni trendler aranıyor..." />}
                    {!isLoading && 
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {products.map((product, index) => {
                                const isFav = favorites.some(fav => fav.name === product.name && fav.url === product.url);
                                return <ProductCard key={index} product={product} isFavorite={isFav} onToggleFavorite={onToggleFavorite} onSelectProduct={onSelectProduct} />
                            })}
                        </div>
                    }
                    <div className="text-center mt-8">
                         <button
                            onClick={onRefetch}
                            disabled={isLoading}
                            className="bg-gray-700 text-emerald-300 font-bold py-2 px-5 rounded-lg hover:bg-gray-600 transition-colors duration-300 shadow-md border border-emerald-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center mx-auto"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M4 4l16 16" />
                            </svg>
                            Yeni Öneriler Getir
                        </button>
                    </div>
                     {sources.length > 0 && (
                        <div className="mt-8 border-t border-gray-700 pt-4">
                            <h4 className="font-semibold text-gray-400 mb-2">Bilgi Kaynakları (Google Maps):</h4>
                             <div className="flex flex-wrap gap-2 text-sm">
                                {sources.map((source, index) => (
                                    <a
                                        key={index}
                                        href={source.uri}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="bg-gray-600/50 text-blue-400 hover:bg-gray-600 hover:text-blue-300 px-3 py-1 rounded-full transition-colors"
                                    >
                                        {source.title}
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                 </div>
            )}
        </div>
    );
};

export default RegionalTrendsTab;