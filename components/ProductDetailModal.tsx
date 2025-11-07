import React, { useEffect } from 'react';
import type { Product } from '../types';

interface ProductDetailModalProps {
    product: Product | null;
    onClose: () => void;
}

const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose }) => {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    if (!product) return null;

    const ebaySearchUrl = `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(product.name)}`;
    const amazonSearchUrl = `https://www.amazon.com/s?k=${encodeURIComponent(product.name)}`;

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center p-4 backdrop-blur-sm animate-fade-in"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="bg-gray-800 rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto flex flex-col sm:flex-row border border-gray-700 animate-slide-up"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
            >
                <div className="sm:w-1/2 bg-black">
                    <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        className="w-full h-64 sm:h-full object-contain rounded-t-xl sm:rounded-l-xl sm:rounded-t-none" 
                    />
                </div>
                <div className="p-6 flex flex-col sm:w-1/2 relative">
                    <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white transition-colors" aria-label="Close modal">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                    <h2 className="text-2xl font-bold text-emerald-300 mb-2 pr-8">{product.name}</h2>
                    {product.category && <p className="text-sm text-gray-400 mb-4">{product.category}</p>}
                    <div className="text-gray-300 space-y-3 mb-6 flex-grow custom-scrollbar overflow-y-auto pr-2">
                        <p><span className="font-semibold text-gray-400">Fiyat:</span> {product.price}</p>
                        <div>
                            <p className="font-semibold text-gray-400 mb-1">Popülerlik Nedeni:</p>
                            <p>{product.popularityReason}</p>
                        </div>
                    </div>
                    <div className="flex flex-col space-y-3 mt-auto pt-4 border-t border-gray-700">
                         {product.name && (
                            <a href={amazonSearchUrl} target="_blank" rel="noopener noreferrer" className="text-center w-full bg-blue-600 text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-blue-500 transition-colors duration-300 shadow-md">
                                Amazon'da Ara
                            </a>
                        )}
                        <a href={ebaySearchUrl} target="_blank" rel="noopener noreferrer" className="text-center w-full bg-gray-600 text-gray-200 font-semibold py-2.5 px-4 rounded-lg hover:bg-gray-500 transition-colors duration-300">
                            eBay'de Rekabeti Gör
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailModal;