import React from 'react';
import type { Product, GroundingSource } from '../types';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import ProductCard from './ProductCard';

interface AmazonBestSellersTabProps {
    favorites: Product[];
    onToggleFavorite: (product: Product) => void;
    products: Product[];
    sources: GroundingSource[];
    isLoading: boolean;
    error: string | null;
    currentView: 'bestsellers' | 'new-releases' | null;
    onFetchData: (type: 'bestsellers' | 'new-releases') => void;
}

const AmazonBestSellersTab: React.FC<AmazonBestSellersTabProps> = ({
    favorites,
    onToggleFavorite,
    products,
    sources,
    isLoading,
    error,
    currentView,
    onFetchData,
}) => {
    
    const groupedProducts = products.reduce((acc, product) => {
        const category = product.category || 'Diğer';
        if (!acc[category]) {
            acc[category] = [];
        }
        acc[category].push(product);
        return acc;
    }, {} as Record<string, Product[]>);

    const renderProductGrid = () => (
        <div className="space-y-8">
            {Object.entries(groupedProducts).map(([category, productList]) => (
                <div key={category}>
                    <h3 className="text-2xl font-semibold text-emerald-300 mb-4 border-b-2 border-gray-700 pb-2">{category}</h3>
                    <div className="flex overflow-x-auto space-x-4 pb-4 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800 hover:scrollbar-thumb-gray-500">
                        {(productList as Product[]).map((product, index) => {
                            const isFav = favorites.some(fav => fav.name === product.name && fav.url === product.url);
                            return (
                                <div key={`${product.name}-${index}`} className="w-64 flex-shrink-0">
                                    <ProductCard product={product} isFavorite={isFav} onToggleFavorite={onToggleFavorite} />
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}
            {sources.length > 0 && (
                <div className="mt-8 border-t border-gray-700 pt-4">
                    <h4 className="font-semibold text-gray-400 mb-2">Bilgi Kaynakları (Google Search):</h4>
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
    );

    const renderInitialView = () => (
        <div className="text-center w-full max-w-lg mx-auto p-8 border-2 border-dashed border-gray-600 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-300">Amazon'un Nabzını Tutun</h2>
            <p className="text-gray-400 mb-6">
                Amazon'un "En Çok Satanlar" veya "Yeni Çıkanlar" listelerindeki güncel ürünleri keşfederek dropshipping için yeni fırsatlar yakalayın.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
                <button
                    onClick={() => onFetchData('bestsellers')}
                    disabled={isLoading}
                    className="bg-amber-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-amber-400 transition-colors duration-300 shadow-lg disabled:opacity-50"
                >
                    En Çok Satanları Getir
                </button>
                <button
                    onClick={() => onFetchData('new-releases')}
                    disabled={isLoading}
                    className="bg-teal-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-teal-400 transition-colors duration-300 shadow-lg disabled:opacity-50"
                >
                    Yeni Çıkanları Getir
                </button>
            </div>
        </div>
    );
    
    return (
        <div className="flex flex-col">
             <div className="w-full mb-6 flex flex-col sm:flex-row justify-center items-center gap-4">
                 {currentView && (
                     <>
                        <button
                            onClick={() => onFetchData('bestsellers')}
                            disabled={isLoading}
                            className={`font-bold py-2 px-5 rounded-lg transition-colors duration-300 shadow-md border disabled:opacity-50 ${currentView === 'bestsellers' ? 'bg-amber-500 text-white border-amber-400' : 'bg-gray-700 text-amber-300 border-amber-500/50 hover:bg-gray-600'}`}
                        >
                            En Çok Satanlar
                        </button>
                        <button
                            onClick={() => onFetchData('new-releases')}
                            disabled={isLoading}
                            className={`font-bold py-2 px-5 rounded-lg transition-colors duration-300 shadow-md border disabled:opacity-50 ${currentView === 'new-releases' ? 'bg-teal-500 text-white border-teal-400' : 'bg-gray-700 text-teal-300 border-teal-500/50 hover:bg-gray-600'}`}
                        >
                            Yeni Çıkanlar
                        </button>
                     </>
                 )}
            </div>
        
            {isLoading && <LoadingSpinner message="Amazon verileri alınıyor..." />}
            {error && !isLoading && <ErrorMessage message={error} />}
            
            {!isLoading && !error && products.length > 0 && renderProductGrid()}
            
            {!isLoading && products.length === 0 && !error && renderInitialView()}
        </div>
    );
};

export default AmazonBestSellersTab;