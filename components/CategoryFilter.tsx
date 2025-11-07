import React from 'react';
import type { EbayCategory } from '../types';

interface CategoryFilterProps {
    categories: EbayCategory[];
    onSelectCategory: (categoryName: string) => void;
    expandedCategory: string | null;
    onToggleCategory: (categoryId: string | null) => void;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({ categories, onSelectCategory, expandedCategory, onToggleCategory }) => {

    const handleToggleCategory = (categoryId: string) => {
        onToggleCategory(expandedCategory === categoryId ? null : categoryId);
    };

    return (
        <div className="space-y-2">
            {categories.map((category) => (
                <div key={category.id} className="bg-gray-700/50 rounded-lg border border-gray-600">
                    <div 
                        className="flex justify-between items-center p-4 cursor-pointer"
                        onClick={() => handleToggleCategory(category.id)}
                    >
                        <h3 className="font-semibold text-lg text-gray-200">{category.name}</h3>
                        <div className="flex items-center space-x-4">
                             <button
                                onClick={(e) => {
                                    e.stopPropagation(); // Ana kategori tıklamasını tetiklemeyi önle
                                    onSelectCategory(category.name);
                                }}
                                className="text-sm text-emerald-400 hover:text-emerald-300 hover:underline transition-colors"
                            >
                                Tümünü Gör
                            </button>
                            <svg 
                                xmlns="http://www.w3.org/2000/svg" 
                                className={`h-6 w-6 text-gray-400 transition-transform duration-300 ${expandedCategory === category.id ? 'transform rotate-180' : ''}`} 
                                fill="none" 
                                viewBox="0 0 24 24" 
                                stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>
                    {expandedCategory === category.id && (
                        <div className="border-t border-gray-600 p-4">
                            <ul className="space-y-3">
                                {category.subcategories?.map(subcategory => (
                                    <li key={subcategory.id}>
                                        <button 
                                            onClick={() => onSelectCategory(subcategory.name)}
                                            className="w-full text-left text-gray-300 hover:text-emerald-400 transition-colors pl-4 border-l-2 border-gray-500 hover:border-emerald-500"
                                        >
                                            {subcategory.name}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default CategoryFilter;
