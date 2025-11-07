import React from 'react';
import type { Product } from '../types';
import ProductCard from './ProductCard';

interface FavoritesTabProps {
    favorites: Product[];
    onToggleFavorite: (product: Product) => void;
}

const FavoritesTab: React.FC<FavoritesTabProps> = ({ favorites, onToggleFavorite }) => {
    return (
        <div>
            <h2 className="text-2xl font-semibold mb-6 text-center text-gray-300">Favori Ürünleriniz</h2>
            {favorites.length === 0 ? (
                <div className="text-center p-8 border-2 border-dashed border-gray-600 rounded-lg">
                    <p className="text-gray-400">Henüz favorilere eklenmiş bir ürününüz bulunmuyor.</p>
                    <p className="text-gray-500 text-sm mt-2">
                        Ürünlerin sağ üst köşesindeki yıldız ikonuna tıklayarak onları buraya ekleyebilirsiniz.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {favorites.map((product, index) => (
                        <ProductCard
                            key={`${product.name}-${index}`}
                            product={product}
                            isFavorite={true}
                            onToggleFavorite={onToggleFavorite}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default FavoritesTab;