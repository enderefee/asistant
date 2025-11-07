import React, { useState, useEffect, useRef } from 'react';
import TabButton from './components/TabButton';
import BestSellersTab from './components/BestSellersTab';
import AmazonBestSellersTab from './components/AmazonBestSellersTab';
import ChatbotTab from './components/ChatbotTab';
import CompetitorAnalysisTab from './components/CompetitorAnalysisTab';
import FavoritesTab from './components/FavoritesTab';
import type { Product, GroundingSource, EbayCategory, CompetitorAnalysisResult, ChatMessage } from './types';
import { fetchBestSellers, fetchEbayCategoriesWithSubcategories, fetchAmazonRankingProducts, fetchCompetitorAnalysis, createChat, searchBestSellers } from './services/geminiService';
import type { Chat } from '@google/genai';


type Tab = 'bestsellers' | 'amazon' | 'competitor' | 'chatbot' | 'favorites';

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('bestsellers');
    const [favorites, setFavorites] = useState<Product[]>([]);

    // MARK: - Best Sellers Tab State
    const [bsCategories, setBsCategories] = useState<EbayCategory[]>([]);
    const [bsSelectedCategory, setBsSelectedCategory] = useState<string | null>(null);
    const [bsProducts, setBsProducts] = useState<Product[]>([]);
    const [bsSources, setBsSources] = useState<GroundingSource[]>([]);
    const [bsIsLoading, setBsIsLoading] = useState(true);
    const [bsError, setBsError] = useState<string | null>(null);
    const [bsMinPrice, setBsMinPrice] = useState('');
    const [bsMaxPrice, setBsMaxPrice] = useState('');
    const [bsSortOrder, setBsSortOrder] = useState<string>('default');
    const [bsExpandedCategory, setBsExpandedCategory] = useState<string | null>(null);
    const [bsSearchTerm, setBsSearchTerm] = useState('');
    const [bsIsSearchMode, setBsIsSearchMode] = useState(false);

    // MARK: - Amazon Best Sellers Tab State
    const [absProducts, setAbsProducts] = useState<Product[]>([]);
    const [absSources, setAbsSources] = useState<GroundingSource[]>([]);
    const [absIsLoading, setAbsIsLoading] = useState(false);
    const [absError, setAbsError] = useState<string | null>(null);
    const [absCurrentView, setAbsCurrentView] = useState<'bestsellers' | 'new-releases' | null>(null);

    // MARK: - Competitor Analysis Tab State
    const [caUrl, setCaUrl] = useState('');
    const [caImageFile, setCaImageFile] = useState<File | null>(null);
    const [caAnalysis, setCaAnalysis] = useState<CompetitorAnalysisResult | null>(null);
    const [caSources, setCaSources] = useState<GroundingSource[]>([]);
    const [caIsLoading, setCaIsLoading] = useState(false);
    const [caError, setCaError] = useState<string | null>(null);
    
    // MARK: - Chatbot Tab State
    const [cbMessages, setCbMessages] = useState<ChatMessage[]>([]);
    const [cbInput, setCbInput] = useState('');
    const [cbIsLoading, setCbIsLoading] = useState(false);
    const [cbError, setCbError] = useState<string|null>(null);
    const cbChatRef = useRef<Chat | null>(null);


    // MARK: - Effects for Initial Loading
    useEffect(() => {
        // Load Best Sellers categories on initial mount
        const loadCategories = async () => {
            if (bsCategories.length > 0) {
                setBsIsLoading(false);
                return;
            };
            setBsIsLoading(true);
            setBsError(null);
            try {
                const fetchedCategories = await fetchEbayCategoriesWithSubcategories();
                if (fetchedCategories.length === 0) {
                    setBsError("eBay kategorileri alınamadı. Lütfen daha sonra tekrar deneyin.");
                } else {
                    setBsCategories(fetchedCategories);
                }
            } catch (e) {
                setBsError('Kategoriler alınırken bir hata oluştu. Lütfen API anahtarınızı kontrol edin.');
                console.error(e);
            } finally {
                setBsIsLoading(false);
            }
        };
        loadCategories();
        
        // Initialize Chatbot
        cbChatRef.current = createChat();
        setCbMessages([{role: 'model', text: 'Merhaba! Ben eBay dropshipping asistanınızım. Size nasıl yardımcı olabilirim?'}]);

    }, []);

    // MARK: - Best Sellers Handlers
    const handleBsSelectCategory = async (category: string, min: string = bsMinPrice, max: string = bsMaxPrice) => {
        setBsSelectedCategory(category);
        setBsIsSearchMode(false);
        setBsIsLoading(true);
        setBsError(null);
        setBsProducts([]);
        setBsSources([]);
        try {
            const result = await fetchBestSellers(category, min, max);
            if (result.products.length === 0) {
                setBsError("Bu kriterlere uygun ürün bulunamadı veya yapay zeka bir liste oluşturamadı. Lütfen filtreyi değiştirin veya başka bir kategori deneyin.");
            } else {
                setBsProducts(result.products);
                setBsSources(result.sources);
            }
        } catch (e) {
            setBsError('Ürünler alınırken bir hata oluştu. Lütfen API anahtarınızı kontrol edin ve tekrar deneyin.');
            console.error(e);
        } finally {
            setBsIsLoading(false);
        }
    };
    
    const handleBsSearch = async (min: string = bsMinPrice, max: string = bsMaxPrice) => {
        if (!bsSearchTerm.trim()) return;
        setBsSelectedCategory(null);
        setBsIsSearchMode(true);
        setBsIsLoading(true);
        setBsError(null);
        setBsProducts([]);
        setBsSources([]);
         try {
            const result = await searchBestSellers(bsSearchTerm, min, max);
            if (result.products.length === 0) {
                setBsError("Bu arama için ürün bulunamadı veya yapay zeka bir liste oluşturamadı. Lütfen farklı bir anahtar kelime deneyin.");
            } else {
                setBsProducts(result.products);
                setBsSources(result.sources);
            }
        } catch (e) {
            setBsError('Ürünler aranırken bir hata oluştu. Lütfen API anahtarınızı kontrol edin ve tekrar deneyin.');
            console.error(e);
        } finally {
            setBsIsLoading(false);
        }
    };

    const handleBsBackToCategories = () => {
        setBsSelectedCategory(null);
        setBsIsSearchMode(false);
        setBsSearchTerm('');
        setBsProducts([]);
        setBsSources([]);
        setBsError(null);
        setBsMinPrice('');
        setBsMaxPrice('');
    };

    const handleBsFilterApply = () => {
        if (bsIsSearchMode) {
            handleBsSearch(bsMinPrice, bsMaxPrice);
        } else if (bsSelectedCategory) {
            handleBsSelectCategory(bsSelectedCategory, bsMinPrice, bsMaxPrice);
        }
    };
    
    const handleBsFilterClear = () => {
        setBsMinPrice('');
        setBsMaxPrice('');
        if (bsIsSearchMode) {
             handleBsSearch('', '');
        } else if (bsSelectedCategory) {
            handleBsSelectCategory(bsSelectedCategory, '', '');
        }
    };

    // MARK: - Amazon Best Sellers Handler
    const handleFetchAmazonData = async (type: 'bestsellers' | 'new-releases') => {
        setAbsCurrentView(type);
        setAbsIsLoading(true);
        setAbsError(null);
        setAbsProducts([]);
        setAbsSources([]);
        try {
            const result = await fetchAmazonRankingProducts(type);
            if (result.products.length === 0) {
                setAbsError("Amazon'dan bu kategori için ürün verisi alınamadı. Lütfen tekrar deneyin.");
            } else {
                setAbsProducts(result.products);
                setAbsSources(result.sources);
            }
        } catch (e) {
            setAbsError('Ürünler alınırken bir hata oluştu. Lütfen API anahtarınızı kontrol edin.');
            console.error(e);
        } finally {
            setAbsIsLoading(false);
        }
    };

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve((reader.result as string).split(',')[1]);
            reader.onerror = error => reject(error);
        });
    }
    
    // MARK: - Competitor Analysis Handler
    const handleCaAnalyze = async () => {
        try {
            new URL(caUrl);
            if(!caUrl.includes('ebay.com')) throw new Error("Not an eBay URL");
        } catch (e) {
            setCaError('Lütfen geçerli bir eBay ürün URL adresi girin.');
            return;
        }

        setCaIsLoading(true);
        setCaError(null);
        setCaAnalysis(null);
        setCaSources([]);

        try {
             let imageBase64: string | undefined = undefined;
             let imageMimeType: string | undefined = undefined;

            if (caImageFile) {
                imageBase64 = await fileToBase64(caImageFile);
                imageMimeType = caImageFile.type;
            }

            const result = await fetchCompetitorAnalysis(caUrl, imageBase64, imageMimeType);
            if (!result.analysis) {
                setCaError("Yapay zeka bu ürün için bir analiz oluşturamadı. Lütfen farklı bir URL veya görsel deneyin.");
            } else {
                setCaAnalysis(result.analysis);
                setCaSources(result.sources);
            }
        } catch (e) {
            setCaError('Analiz sırasında bir hata oluştu. Lütfen API anahtarınızı kontrol edin ve tekrar deneyin.');
            console.error(e);
        } finally {
            setCaIsLoading(false);
        }
    };

    // MARK: - Chatbot Handler
    const handleCbSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!cbInput.trim() || cbIsLoading) return;

        const userMessage: ChatMessage = { role: 'user', text: cbInput };
        setCbMessages(prev => [...prev, userMessage]);
        setCbInput('');
        setCbIsLoading(true);
        setCbError(null);

        try {
            if (cbChatRef.current) {
                const stream = await cbChatRef.current.sendMessageStream({ message: cbInput });
                
                let modelResponse = '';
                setCbMessages(prev => [...prev, { role: 'model', text: '...' }]);

                for await (const chunk of stream) {
                    const chunkText = chunk.text;
                    modelResponse += chunkText;
                    setCbMessages(prev => {
                        const newMessages = [...prev];
                        newMessages[newMessages.length - 1].text = modelResponse;
                        return newMessages;
                    });
                }
            }
        } catch (err) {
            console.error(err);
            setCbError('Mesaj gönderilirken bir hata oluştu.');
             setCbMessages(prev => {
                const newMessages = [...prev];
                if (newMessages[newMessages.length - 1].role === 'model') {
                    newMessages.pop();
                }
                return newMessages;
            });
        } finally {
            setCbIsLoading(false);
        }
    };


    // MARK: - Global Handlers
    const toggleFavorite = (productToToggle: Product) => {
        setFavorites(prevFavorites => {
            const isFavorited = prevFavorites.some(
                p => p.name === productToToggle.name && p.url === productToToggle.url
            );
            if (isFavorited) {
                return prevFavorites.filter(
                    p => p.name !== productToToggle.name || p.url !== productToToggle.url
                );
            } else {
                return [...prevFavorites, productToToggle];
            }
        });
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'bestsellers':
                return <BestSellersTab 
                            favorites={favorites} 
                            onToggleFavorite={toggleFavorite} 
                            categories={bsCategories}
                            selectedCategory={bsSelectedCategory}
                            products={bsProducts}
                            sources={bsSources}
                            isLoading={bsIsLoading}
                            error={bsError}
                            minPrice={bsMinPrice}
                            maxPrice={bsMaxPrice}
                            sortOrder={bsSortOrder}
                            expandedCategory={bsExpandedCategory}
                            searchTerm={bsSearchTerm}
                            isSearchMode={bsIsSearchMode}
                            setSearchTerm={setBsSearchTerm}
                            setSortOrder={setBsSortOrder}
                            setMinPrice={setBsMinPrice}
                            setMaxPrice={setBsMaxPrice}
                            setExpandedCategory={setBsExpandedCategory}
                            onSelectCategory={handleBsSelectCategory}
                            onSearch={handleBsSearch}
                            onBackToCategories={handleBsBackToCategories}
                            onFilterApply={handleBsFilterApply}
                            onFilterClear={handleBsFilterClear}
                         />;
            case 'amazon':
                return <AmazonBestSellersTab 
                            favorites={favorites} 
                            onToggleFavorite={toggleFavorite} 
                            products={absProducts}
                            sources={absSources}
                            isLoading={absIsLoading}
                            error={absError}
                            currentView={absCurrentView}
                            onFetchData={handleFetchAmazonData}
                        />;
            case 'competitor':
                return <CompetitorAnalysisTab 
                            url={caUrl}
                            setUrl={setCaUrl}
                            imageFile={caImageFile}
                            setImageFile={setCaImageFile}
                            analysis={caAnalysis}
                            sources={caSources}
                            isLoading={caIsLoading}
                            error={caError}
                            onAnalyze={handleCaAnalyze}
                        />;
            case 'chatbot':
                return <ChatbotTab 
                            messages={cbMessages}
                            input={cbInput}
                            setInput={setCbInput}
                            isLoading={cbIsLoading}
                            error={cbError}
                            onSend={handleCbSend}
                        />;
            case 'favorites':
                return <FavoritesTab favorites={favorites} onToggleFavorite={toggleFavorite} />;
            default:
                 return <BestSellersTab 
                            favorites={favorites} 
                            onToggleFavorite={toggleFavorite} 
                            categories={bsCategories}
                            selectedCategory={bsSelectedCategory}
                            products={bsProducts}
                            sources={bsSources}
                            isLoading={bsIsLoading}
                            error={bsError}
                            minPrice={bsMinPrice}
                            maxPrice={bsMaxPrice}
                            sortOrder={bsSortOrder}
                            expandedCategory={bsExpandedCategory}
                            searchTerm={bsSearchTerm}
                            isSearchMode={bsIsSearchMode}
                            setSearchTerm={setBsSearchTerm}
                            setSortOrder={setBsSortOrder}
                            setMinPrice={setBsMinPrice}
                            setMaxPrice={setBsMaxPrice}
                            setExpandedCategory={setBsExpandedCategory}
                            onSelectCategory={handleBsSelectCategory}
                            onSearch={handleBsSearch}
                            onBackToCategories={handleBsBackToCategories}
                            onFilterApply={handleBsFilterApply}
                            onFilterClear={handleBsFilterClear}
                         />;
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-5xl mx-auto">
                <header className="text-center mb-8 relative">
                    <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
                        eBay Dropshipping Asistanı
                    </h1>
                    <p className="text-gray-400 mt-2 text-lg">
                        Amazon tedariği ile eBay'de başarıya ulaşın.
                    </p>
                </header>

                <nav className="flex flex-wrap justify-center gap-2 sm:gap-4 bg-gray-800/50 p-2 rounded-xl mb-8 backdrop-blur-sm">
                    <TabButton
                        label="En Çok Satanlar"
                        isActive={activeTab === 'bestsellers'}
                        onClick={() => setActiveTab('bestsellers')}
                    />
                    <TabButton
                        label="Amazon Popüler"
                        isActive={activeTab === 'amazon'}
                        onClick={() => setActiveTab('amazon')}
                    />
                    <TabButton
                        label="Rakip Analizi"
                        isActive={activeTab === 'competitor'}
                        onClick={() => setActiveTab('competitor')}
                    />
                     <TabButton
                        label="Favoriler"
                        isActive={activeTab === 'favorites'}
                        onClick={() => setActiveTab('favorites')}
                    />
                    <TabButton
                        label="Yapay Zeka Asistanı"
                        isActive={activeTab === 'chatbot'}
                        onClick={() => setActiveTab('chatbot')}
                    />
                </nav>

                <main className="bg-gray-800/60 p-4 sm:p-6 rounded-2xl shadow-2xl border border-gray-700 min-h-[60vh]">
                    {renderContent()}
                </main>
                
                <footer className="text-center mt-8 text-gray-500 text-sm">
                    <p>Gemini AI ile güçlendirilmiştir.</p>
                </footer>
            </div>
        </div>
    );
};

export default App;