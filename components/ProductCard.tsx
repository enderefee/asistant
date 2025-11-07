import React, { useState } from 'react';
import type { Product, ProductComparison } from '../types';
import { fetchProductComparison } from '../services/geminiService';

interface ProductCardProps {
    product: Product;
    isFavorite: boolean;
    onToggleFavorite: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, isFavorite, onToggleFavorite }) => {
    const [imageError, setImageError] = useState(false);
    const [comparison, setComparison] = useState<ProductComparison | null>(null);
    const [isLoadingComparison, setIsLoadingComparison] = useState(false);
    const [comparisonError, setComparisonError] = useState<string | null>(null);
    const [isComparisonVisible, setIsComparisonVisible] = useState(false);


    const handleFavoriteClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onToggleFavorite(product);
    };
    
    const handleEbaySearchClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const ebaySearchUrl = `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(product.name)}`;
        window.open(ebaySearchUrl, '_blank', 'noopener,noreferrer');
    };
    
    const handleComparisonClick = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const shouldShow = !isComparisonVisible;
        setIsComparisonVisible(shouldShow);

        // Don't fetch if we're just hiding or if data already exists
        if (!shouldShow || comparison) {
            return;
        }
        
        setIsLoadingComparison(true);
        setComparisonError(null);
        try {
            const result = await fetchProductComparison(product.name);
            if (!result) {
                throw new Error("Analiz oluşturulamadı. Lütfen daha sonra tekrar deneyin.");
            }
            setComparison(result);
        } catch (err) {
            setComparisonError(err instanceof Error ? err.message : 'Bir hata oluştu.');
        } finally {
            setIsLoadingComparison(false);
        }
    };

    const amazonSearchUrl = `https://www.amazon.com/s?k=${encodeURIComponent(product.name)}`;

    return (
        <a
            href={amazonSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-gray-700/50 rounded-lg shadow-lg border border-gray-600 hover:border-emerald-500 hover:scale-[1.03] transform transition-all duration-300 group overflow-hidden flex flex-col cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 h-full"
            aria-label={`Search for ${product.name} on Amazon`}
        >
            <div className="relative w-full aspect-square bg-gray-800 flex items-center justify-center overflow-hidden">
                {imageError ? (
                    <div className="flex flex-col items-center justify-center p-4 text-center bg-gray-700 w-full h-full">
                        <svg
                            className="w-24 h-auto text-gray-200"
                            viewBox="0 0 256 256"
                            xmlns="http://www.w3.org/2000/svg"
                            role="img"
                            aria-label="Amazon logo"
                        >
                            <path
                                d="M174.34 185.34c-11.83 8.33-27.18 12.5-45.09 12.5-27.18 0-48.54-7.5-64.09-22.5-15.54-15-23.32-35.17-23.32-60.5 0-25.5 7.84-46.17 23.5-62 15.67-15.83 37.17-23.75 64.5-23.75 18.5 0 34.33 4.17 47.5 12.5l-8.67 20.33c-10.33-6.5-22.17-9.75-35.5-9.75-18.33 0-32.5 5.5-42.5 16.5-10 11-15 25.83-15 44.5 0 18.66 5 33.67 15 45 10 11.33 24.17 17 42.5 17 13.33 0 25.33-3.17 36-9.5V119h-36.5v-18h52v84.34Z"
                                fill="currentColor"
                            />
                            <path
                                d="M152.68 159.5c24.66-10.5 43.16-24.5 54.5-42-3.84 13.67-9.92 24.83-18.25 33.5s-18.75 13-31.25 13-22.92-4.33-31.25-13-14.83-20-18.25-33.5c11.34 17.5 29.84 31.5 54.5 42Z"
                                fill="#FF9900"
                            />
                        </svg>
                    </div>
                ) : (
                    <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                        loading="lazy"
                        onError={() => setImageError(true)}
                        referrerPolicy="no-referrer"
                    />
                )}
                 <button
                    onClick={handleFavoriteClick}
                    className="absolute top-2 right-2 z-10 p-2 bg-black bg-opacity-40 rounded-full text-white hover:bg-opacity-60 transition-all"
                    aria-label={isFavorite ? 'Favorilerden kaldır' : 'Favorilere ekle'}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" style={{ color: isFavorite ? '#FBBF24' : 'white' }}>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976-2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                </button>
            </div>
            <div className="p-4 flex-grow flex flex-col">
                <div className="flex-grow">
                    <h3 className="font-bold text-lg text-emerald-300 group-hover:text-emerald-200 transition-colors">{product.name}</h3>
                    {product.category && <p className="text-sm text-gray-400 mb-2">{product.category}</p>}
                    <div className="space-y-1 text-sm mt-2">
                        <p className="text-gray-300"><span className="font-semibold">Fiyat:</span> {product.price}</p>
                        <p className="text-gray-300"><span className="font-semibold">Popülerlik Nedeni:</span> {product.popularityReason}</p>
                    </div>
                </div>
                {product.name && (
                    <div className="mt-4 pt-3 border-t border-gray-600">
                        <div className="flex flex-col gap-2">
                            <button
                                onClick={handleEbaySearchClick}
                                className="text-center w-full bg-gray-600 text-gray-200 font-semibold py-2 px-3 rounded-lg hover:bg-gray-500 transition-colors duration-300 text-sm"
                                aria-label={`Search for ${product.name} on eBay`}
                            >
                                eBay'de Rekabeti Gör
                            </button>
                            <button
                                onClick={handleComparisonClick}
                                className="text-center w-full bg-blue-600 text-white font-semibold py-2 px-3 rounded-lg hover:bg-blue-500 transition-colors duration-300 text-sm disabled:opacity-70 disabled:cursor-wait"
                                aria-label={`Compare ${product.name} on eBay`}
                                disabled={isLoadingComparison}
                            >
                                {isLoadingComparison 
                                    ? 'Analiz Ediliyor...' 
                                    : (isComparisonVisible ? 'Analizi Gizle' : 'Hızlı Rakip Analizi')}
                            </button>
                        </div>
                    </div>
                )}
            </div>
            {isComparisonVisible && (
                <div className="p-4 border-t-2 border-emerald-500/50 bg-gray-800/50 animate-fade-in" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
                    {isLoadingComparison && (
                        <div className="flex items-center justify-center space-x-2">
                           <div className="w-4 h-4 border-2 border-dashed rounded-full animate-spin border-gray-300"></div>
                           <span className="text-gray-300 text-sm">Analiz getiriliyor...</span>
                        </div>
                    )}
                    {comparisonError && <p className="text-red-400 text-sm text-center">{comparisonError}</p>}
                    {comparison && (
                        <div className="space-y-3 text-sm">
                            <h4 className="font-bold text-base text-emerald-300">Rakip Analizi</h4>
                            <div>
                                <p className="font-semibold text-gray-400">eBay Rakibi:</p>
                                <a href={comparison.ebayCompetitorUrl} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline break-all" onClick={(e) => e.stopPropagation()}>
                                    {comparison.ebayTitle}
                                </a>
                                <p className="text-gray-300 mt-1"><span className="font-semibold">Fiyat:</span> {comparison.ebayCompetitorPrice}</p>
                            </div>
                             <div className="border-t border-gray-600/50 pt-2">
                                <p className="font-semibold text-gray-400">Başlık Analizi:</p>
                                <p className="text-gray-300 italic">{comparison.titleAnalysis}</p>
                            </div>
                             <div className="border-t border-gray-600/50 pt-2">
                                <p className="font-semibold text-gray-400">Açıklama Analizi:</p>
                                <p className="text-gray-300 italic">{comparison.descriptionAnalysis}</p>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </a>
    );
};

export default ProductCard;
