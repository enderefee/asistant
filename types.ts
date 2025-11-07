export interface Product {
  category: string;
  name: string;
  price: string;
  popularityReason: string;
  url: string;
  imageUrl: string;
}

export interface GroundingSource {
  uri: string;
  title: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface Supplier {
  name: string;
  url: string;
  estimatedPrice: string;
}

export interface PricingAnalysis {
  ebayPrice: string;
  estimatedAmazonPrice: string;
  estimatedProfitMargin: string;
  notes: string;
}

export interface ListingComparison {
  ebayTitle: string;
  amazonTitle: string;
  titleAnalysis: string;
  ebayDescriptionSummary: string;
  amazonDescriptionSummary: string;
  descriptionAnalysis: string;
}

export interface CompetitorAnalysisResult {
  productName: string;
  summary: string;
  potentialSuppliers: Supplier[];
  pricingAnalysis: PricingAnalysis;
  listingComparison?: ListingComparison;
  optimizationTips: string[];
}

export interface ProductComparison {
  ebayCompetitorUrl: string;
  ebayCompetitorPrice: string;
  ebayTitle: string;
  titleAnalysis: string;
  descriptionAnalysis: string;
}

export interface EbayCategory {
  id: string;
  name: string;
  subcategories?: EbayCategory[];
}
