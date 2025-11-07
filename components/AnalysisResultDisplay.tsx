import React from 'react';
import type { CompetitorAnalysisResult, GroundingSource } from '../types';

interface AnalysisResultDisplayProps {
    analysis: CompetitorAnalysisResult;
    sources: GroundingSource[];
}

const InfoCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
    <div className={`bg-gray-700/50 p-4 rounded-lg border border-gray-600 ${className}`}>
        <h3 className="font-bold text-lg text-emerald-300 mb-3 border-b border-gray-600 pb-2">{title}</h3>
        <div className="text-gray-300 space-y-2 text-sm">{children}</div>
    </div>
);


const AnalysisResultDisplay: React.FC<AnalysisResultDisplayProps> = ({ analysis, sources }) => {
    
    const findLowestPriceSupplierUrl = () => {
        if (!analysis.potentialSuppliers || analysis.potentialSuppliers.length === 0) {
            return null;
        }

        return analysis.potentialSuppliers.reduce((lowest, current) => {
            const lowestPriceMatch = lowest.estimatedPrice.match(/[\d.]+/);
            const currentPriceMatch = current.estimatedPrice.match(/[\d.]+/);

            if (!currentPriceMatch) return lowest;
            const currentPrice = parseFloat(currentPriceMatch[0]);

            if (!lowestPriceMatch) return current;
            const lowestPrice = parseFloat(lowestPriceMatch[0]);

            return currentPrice < lowestPrice ? current : lowest;
        }).url;
    };
    
    const lowestPriceUrl = findLowestPriceSupplierUrl();

    return (
        <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-emerald-300">{analysis.productName} - Analiz Sonuçları</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <InfoCard title="Ürün Özeti" className="lg:col-span-2">
                    <p>{analysis.summary}</p>
                </InfoCard>

                {analysis.listingComparison && (
                     <InfoCard title="Listeleme Karşılaştırması (eBay vs Amazon)" className="lg:col-span-2">
                        <div className="space-y-4">
                            <div>
                                <h4 className="font-semibold text-gray-400 mb-2">Başlık Analizi</h4>
                                <div className="p-2 bg-gray-800/40 rounded-md"><span className="font-bold text-sky-400">eBay:</span> {analysis.listingComparison.ebayTitle}</div>
                                <div className="mt-1 p-2 bg-gray-800/40 rounded-md"><span className="font-bold text-orange-400">Amazon:</span> {analysis.listingComparison.amazonTitle}</div>
                                <p className="text-xs text-gray-400 italic mt-2 p-1"><span className="font-semibold">Analiz:</span> {analysis.listingComparison.titleAnalysis}</p>
                            </div>
                            <div className="border-t border-gray-600 pt-3">
                                <h4 className="font-semibold text-gray-400 mb-2">Açıklama Analizi</h4>
                                 <div className="p-2 bg-gray-800/40 rounded-md"><span className="font-bold text-sky-400">eBay Özeti:</span> {analysis.listingComparison.ebayDescriptionSummary}</div>
                                <div className="mt-1 p-2 bg-gray-800/40 rounded-md"><span className="font-bold text-orange-400">Amazon Özeti:</span> {analysis.listingComparison.amazonDescriptionSummary}</div>
                                <p className="text-xs text-gray-400 italic mt-2 p-1"><span className="font-semibold">Analiz:</span> {analysis.listingComparison.descriptionAnalysis}</p>
                            </div>
                        </div>
                    </InfoCard>
                )}

                <InfoCard title="Potansiyel Amazon Tedarikçileri">
                    {analysis.potentialSuppliers.length > 0 ? (
                        <div className="space-y-3">
                            {analysis.potentialSuppliers.map((supplier, index) => (
                                <div key={index} className="flex justify-between items-center bg-gray-800/50 p-3 rounded-md border border-gray-600 hover:border-emerald-500/50 transition-colors">
                                    <a href={supplier.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline font-medium flex items-center gap-1.5">
                                         <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                        </svg>
                                        {supplier.name}
                                    </a>
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-gray-200">{supplier.estimatedPrice}</span>
                                        {supplier.url === lowestPriceUrl && (
                                             <span className="text-xs font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">EN UCUZ</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : <p>Potansiyel tedarikçi bulunamadı.</p>}
                </InfoCard>

                <InfoCard title="Fiyatlandırma ve Kârlılık Analizi">
                     <p><span className="font-semibold text-gray-400">eBay Fiyatı:</span> {analysis.pricingAnalysis.ebayPrice}</p>
                     <p><span className="font-semibold text-gray-400">Tahmini Amazon Fiyatı:</span> {analysis.pricingAnalysis.estimatedAmazonPrice}</p>
                     <p><span className="font-semibold text-gray-400">Tahmini Kâr Marjı:</span> {analysis.pricingAnalysis.estimatedProfitMargin}</p>
                     {analysis.pricingAnalysis.notes && <p className="text-xs text-gray-500 pt-2"><i>Not: {analysis.pricingAnalysis.notes}</i></p>}
                </InfoCard>
                
                 <InfoCard title="Listeleme Optimizasyon İpuçları" className="lg:col-span-2">
                    {analysis.optimizationTips.length > 0 ? (
                        <ul className="list-disc list-inside space-y-1">
                            {analysis.optimizationTips.map((tip, index) => (
                                <li key={index}>{tip}</li>
                            ))}
                        </ul>
                    ) : <p>Optimizasyon ipucu bulunamadı.</p>}
                </InfoCard>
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
    );
};

export default AnalysisResultDisplay;