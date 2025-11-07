import React, { useMemo } from 'react';
import type { Product, GroundingSource, EbayCategory } from '../types';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import ProductCard from './ProductCard';
import CategoryFilter from './CategoryFilter';

interface BestSellersTabProps {
    favorites: Product[];
    onToggleFavorite: (product: Product) => void;
    
    categories: EbayCategory[];
    selectedCategory: string | null;
    products: Product[];
    sources: GroundingSource[];
    isLoading: boolean;
    error: string | null;
    minPrice: string;
    maxPrice: string;
    sortOrder: string;
    expandedCategory: string | null;
    searchTerm: string;
    isSearchMode: boolean;

    setSearchTerm: (term: string) => void;
    setSortOrder: (order: string) => void;
    setMinPrice: (price: string) => void;
    setMaxPrice: (price: string) => void;
    setExpandedCategory: (id: string | null) => void;

    onSelectCategory: (category: string, min?: string, max?: string) => void;
    onSearch: () => void;
    onBackToCategories: () => void;
    onFilterApply: () => void;
    onFilterClear: () => void;
}

const BestSellersTab: React.FC<BestSellersTabProps> = ({ 
    favorites, 
    onToggleFavorite, 
    categories,
    selectedCategory,
    products,
    sources,
    isLoading,
    error,
    minPrice,
    maxPrice,
    sortOrder,
    expandedCategory,
    searchTerm,
    isSearchMode,
    setSearchTerm,
    setSortOrder,
    setMinPrice,
    setMaxPrice,
    setExpandedCategory,
    onSelectCategory,
    onSearch,
    onBackToCategories,
    onFilterApply,
    onFilterClear
}) => {
    
    const sortedProducts = useMemo(() => {
        const sortableProducts = [...products];
        switch (sortOrder) {
            case 'price-asc':
                return sortableProducts.sort((a, b) => {
                    const priceA = parseFloat(a.price.replace(/[^0-9.-]+/g, ""));
                    const priceB = parseFloat(b.price.replace(/[^0-9.-]+/g, ""));
                    return priceA - priceB;
                });
            case 'price-desc':
                return sortableProducts.sort((a, b) => {
                    const priceA = parseFloat(a.price.replace(/[^0-9.-]+/g, ""));
                    const priceB = parseFloat(b.price.replace(/[^0-9.-]+/g, ""));
                    return priceB - priceA;
                });
            case 'reason-asc':
                 return sortableProducts.sort((a, b) => a.popularityReason.localeCompare(b.popularityReason));
            case 'default':
            default:
                return products;
        }
    }, [products, sortOrder]);

    if (isLoading && categories.length === 0) {
        return <LoadingSpinner message="Kategoriler yükleniyor..." />;
    }

    if (error && categories.length === 0) {
        return <ErrorMessage message={error} />;
    }

    if (!selectedCategory && !isSearchMode) {
        return (
            <div>
                <div className="mb-8">
                    <h2 className="text-2xl font-semibold mb-3 text-center text-gray-300">Ürün Ara</h2>
                    <div className="flex flex-col sm:flex-row items-center gap-2 p-4 bg-gray-700/50 rounded-lg border border-gray-600">
                         <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                            placeholder="Örn: 'gaming headset', 'yoga mat'..."
                            className="flex-grow w-full bg-gray-800 text-gray-100 rounded-md px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 border-transparent border"
                        />
                         <button
                            onClick={onSearch}
                            disabled={isLoading || !searchTerm}
                            className="w-full sm:w-auto bg-emerald-600 text-white font-semibold py-2.5 px-5 rounded-lg hover:bg-emerald-500 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Ara
                        </button>
                    </div>
                </div>

                <div className="flex items-center text-center my-6">
                    <div className="flex-grow border-t border-gray-600"></div>
                    <span className="flex-shrink mx-4 text-gray-400 font-semibold">VEYA</span>
                    <div className="flex-grow border-t border-gray-600"></div>
                </div>

                <h2 className="text-2xl font-semibold mb-4 text-center text-gray-300">Bir Kategori Seçin</h2>
                {categories.length > 0 ? (
                    <CategoryFilter 
                        categories={categories} 
                        onSelectCategory={(cat) => onSelectCategory(cat)}
                        expandedCategory={expandedCategory}
                        onToggleCategory={setExpandedCategory}
                    />
                ) : (
                    !isLoading && <p className="text-center text-gray-400">Kategori bulunamadı.</p>
                )}
            </div>
        );
    }
    
    // Ürün görünümü
    return (
         <div className="flex flex-col items-center">
            <div className="w-full mb-4 flex justify-between items-center">
                 <button
                    onClick={onBackToCategories}
                    className="bg-gray-700 text-gray-300 font-bold py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors duration-300 flex items-center"
                >
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Geri
                </button>
                 <h2 className="text-xl sm:text-2xl font-semibold text-gray-300 text-center truncate px-2">
                    {isSearchMode ? `Arama: "${searchTerm}"` : selectedCategory}
                </h2>
                <div className="w-20" /> {/* Spacer */}
            </div>

            {/* Fiyat Filtresi */}
            <div className="w-full bg-gray-700/50 p-4 rounded-lg mb-6 border border-gray-600 flex flex-col sm:flex-row items-center gap-3">
                <p className="font-semibold text-gray-300 mr-3 whitespace-nowrap">Fiyat Aralığı:</p>
                <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="Min Fiyat ($)"
                    min="0"
                    className="w-full sm:w-auto bg-gray-800 text-gray-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 border-transparent border"
                />
                <span className="text-gray-400">-</span>
                 <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Max Fiyat ($)"
                    min="0"
                    className="w-full sm:w-auto bg-gray-800 text-gray-100 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 border-transparent border"
                />
                <button
                    onClick={onFilterApply}
                    disabled={isLoading}
                    className="w-full sm:w-auto bg-emerald-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-emerald-500 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Filtreyi Uygula
                </button>
                 <button
                    onClick={onFilterClear}
                    disabled={isLoading}
                    className="w-full sm:w-auto bg-gray-600 text-gray-200 font-semibold py-2 px-4 rounded-lg hover:bg-gray-500 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Temizle
                </button>
            </div>


            {isLoading && <LoadingSpinner message={`${isSearchMode ? `"${searchTerm}" aranıyor...` : `${selectedCategory} ürünleri aranıyor...`}`}/>}
            {error && (
                <div className="text-center p-4">
                    <ErrorMessage message={error} />
                    <button
                        onClick={onFilterApply}
                        disabled={isLoading}
                        className="mt-4 bg-gray-700 text-emerald-300 font-bold py-2 px-5 rounded-lg hover:bg-gray-600 transition-colors duration-300 shadow-md border border-emerald-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center mx-auto"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M4 4l16 16" />
                        </svg>
                        Tekrar Dene
                    </button>
                </div>
            )}
            
            {products.length > 0 && !isLoading && (
                 <div className="w-full">
                     <div className="flex justify-end mb-4">
                        <div className="flex items-center gap-2">
                            <label htmlFor="sort-order" className="text-sm font-medium text-gray-400">Sırala:</label>
                            <select
                                id="sort-order"
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value)}
                                className="bg-gray-700 text-gray-200 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 border-transparent border"
                            >
                                <option value="default">Varsayılan</option>
                                <option value="price-asc">Fiyata Göre (Artan)</option>
                                <option value="price-desc">Fiyata Göre (Azalan)</option>
                                <option value="reason-asc">Popülerlik Nedenine Göre (A-Z)</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {sortedProducts.map((product, index) => {
                             const isFav = favorites.some(fav => fav.name === product.name && fav.url === product.url);
                             return <ProductCard key={`${product.name}-${index}`} product={product} isFavorite={isFav} onToggleFavorite={onToggleFavorite} />;
                        })}
                    </div>
                    <div className="text-center mt-8">
                        <button
                            onClick={onFilterApply}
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
            )}
        </div>
    );
};

export default BestSellersTab;