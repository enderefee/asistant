import { GoogleGenAI, Chat, Part } from "@google/genai";
import type { GroundingSource, Product, CompetitorAnalysisResult, Supplier, PricingAnalysis, EbayCategory, ListingComparison, ProductComparison } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const parseProductList = (text: string, defaultCategory: string = ''): Product[] => {
    try {
        const products: Product[] = [];
        const lines = text.split('\n');
        let currentCategory = defaultCategory;
        
        // Stricter regex to match valid Amazon product URLs, allowing for variations in the domain/path
        const amazonUrlRegex = /https?:\/\/(www\.)?amazon\.[a-z\.]{2,6}\/.*(dp|gp\/product)\/[A-Z0-9]{10}/i;


        lines.forEach(line => {
            if (line.startsWith('**') && line.endsWith('**')) {
                currentCategory = line.replace(/\*\*/g, '').trim();
            } else if (line.trim().startsWith('-')) {
                // Remove the starting '-' and trim
                const content = line.substring(line.indexOf('-') + 1).trim();
                const parts = content.split('|').map(p => p.trim());

                // Expecting 5 parts: Name, URL, Price, Reason, Image URL
                if (parts.length >= 5) {
                    const name = parts[0];
                    const url = parts[1];
                    const price = parts[2];
                    const reason = parts[3];
                    const imageUrl = parts[4];

                    // Stricter validation for URLs
                    const isProductUrlValid = amazonUrlRegex.test(url);
                    const isImageUrlValid = imageUrl?.startsWith('http');

                    if (name && isProductUrlValid && price && reason && isImageUrlValid) {
                        products.push({
                            category: currentCategory,
                            name: name,
                            url: url,
                            price: price,
                            popularityReason: reason,
                            imageUrl: imageUrl,
                        });
                    }
                }
            }
        });

        return products;
    } catch (error) {
        console.error("Failed to parse product list:", error);
        return [];
    }
};


const parseCompetitorAnalysis = (text: string): CompetitorAnalysisResult | null => {
    try {
        const lines = text.split('\n').filter(line => line.trim() !== '');
        const result: CompetitorAnalysisResult = {
            productName: 'N/A',
            summary: '',
            potentialSuppliers: [],
            pricingAnalysis: {
                ebayPrice: 'N/A',
                estimatedAmazonPrice: 'N/A',
                estimatedProfitMargin: 'N/A',
                notes: ''
            },
            listingComparison: {
                ebayTitle: '',
                amazonTitle: '',
                titleAnalysis: '',
                ebayDescriptionSummary: '',
                amazonDescriptionSummary: '',
                descriptionAnalysis: ''
            },
            optimizationTips: []
        };

        let currentSection: 'summary' | 'comparison' | 'suppliers' | 'pricing' | 'tips' | 'none' = 'none';

        for (const line of lines) {
            const lowerLine = line.toLowerCase();
            if (lowerLine.includes('ürün adı:')) {
                result.productName = line.split(':')[1]?.trim() || 'N/A';
            } else if (lowerLine.includes('ürün özeti')) {
                currentSection = 'summary';
            } else if (lowerLine.includes('listeleme karşılaştırması')) {
                currentSection = 'comparison';
            } else if (lowerLine.includes('potansiyel amazon tedarikçileri')) {
                currentSection = 'suppliers';
            } else if (lowerLine.includes('fiyatlandırma ve kârlılık analizi')) {
                currentSection = 'pricing';
            } else if (lowerLine.includes('listeleme optimizasyon i̇puçları')) {
                currentSection = 'tips';
            } else {
                switch (currentSection) {
                    case 'summary':
                        result.summary += line.trim() + ' ';
                        break;
                    case 'comparison':
                         if (result.listingComparison) {
                            const cleanLine = line.replace(/^- \*\*(.*?):\*\* /g, '$1: ');
                            const [key, ...valueParts] = cleanLine.split(':');
                            const value = valueParts.join(':').trim();

                            if (key.toLowerCase().includes('ebay başlığı')) {
                                result.listingComparison.ebayTitle = value;
                            } else if (key.toLowerCase().includes('amazon başlığı')) {
                                result.listingComparison.amazonTitle = value;
                            } else if (key.toLowerCase().includes('başlık analizi')) {
                                result.listingComparison.titleAnalysis = value;
                            } else if (key.toLowerCase().includes('ebay açıklama özeti')) {
                                result.listingComparison.ebayDescriptionSummary = value;
                            } else if (key.toLowerCase().includes('amazon açıklama özeti')) {
                                result.listingComparison.amazonDescriptionSummary = value;
                            } else if (key.toLowerCase().includes('açıklama analizi')) {
                                result.listingComparison.descriptionAnalysis = value;
                            }
                        }
                        break;
                    case 'suppliers':
                        if (line.trim().startsWith('-') || line.trim().startsWith('*')) {
                           const match = line.match(/\[(.*?)\]\((.*?)\)\s*-\s*Tahmini Fiyat:\s*(.*)/);
                            if (match) {
                                result.potentialSuppliers.push({
                                    name: match[1],
                                    url: match[2],
                                    estimatedPrice: match[3].trim()
                                });
                            }
                        }
                        break;
                    case 'pricing':
                         if (lowerLine.includes('ebay fiyatı:')) {
                            result.pricingAnalysis.ebayPrice = line.split(':')[1]?.trim() || 'N/A';
                        } else if (lowerLine.includes('tahmini amazon fiyatı:')) {
                            result.pricingAnalysis.estimatedAmazonPrice = line.split(':')[1]?.trim() || 'N/A';
                        } else if (lowerLine.includes('tahmini kâr marjı:')) {
                            result.pricingAnalysis.estimatedProfitMargin = line.split(':')[1]?.trim() || 'N/A';
                        } else if (lowerLine.includes('notlar:')) {
                            result.pricingAnalysis.notes = line.split(':')[1]?.trim() || '';
                        }
                        break;
                    case 'tips':
                         if (line.trim().startsWith('-') || line.trim().startsWith('*')) {
                            result.optimizationTips.push(line.replace(/[-*]/g, '').trim());
                        }
                        break;
                }
            }
        }
        
        result.summary = result.summary.trim();

        // If the comparison data is empty, remove the object
        if (result.listingComparison && !result.listingComparison.ebayTitle && !result.listingComparison.amazonTitle) {
            delete result.listingComparison;
        }

        if (result.productName === 'N/A' && !result.summary) return null;

        return result;

    } catch (error) {
        console.error("Failed to parse competitor analysis:", error);
        return null;
    }
};

// TODO: Replace this mock data with a real eBay API call.
// This function is simulated to show how the UI works with hierarchical category data.
export const fetchEbayCategoriesWithSubcategories = async (): Promise<EbayCategory[]> => {
    const mockCategories: EbayCategory[] = [
    {
        id: 'antiques',
        name: 'Antiques',
        subcategories: [
            { id: 'antiques_antiquities', name: 'Antiquities' },
            { id: 'antiques_architectural_garden', name: 'Architectural & Garden' },
            { id: 'antiques_asian_antiques', name: 'Asian Antiques' },
            { id: 'antiques_decorative_arts', name: 'Decorative Arts' },
            { id: 'antiques_ethnographic', name: 'Ethnographic' },
            { id: 'antiques_furniture', name: 'Furniture' },
            { id: 'antiques_home_hearth', name: 'Home & Hearth' },
            { id: 'antiques_linens_textiles', name: 'Linens & Textiles' },
            { id: 'antiques_maps_atlases_globes', name: 'Maps, Atlases & Globes' },
            { id: 'antiques_maritime', name: 'Maritime' },
            { id: 'antiques_mercantile_trade_factories', name: 'Mercantile, Trade & Factories' },
            { id: 'antiques_musical_instruments', name: 'Musical Instruments (Pre-1930)' },
            { id: 'antiques_rugs_carpets', name: 'Rugs & Carpets' },
            { id: 'antiques_science_medicine', name: 'Science & Medicine (Pre-1930)' },
            { id: 'antiques_sewing', name: 'Sewing (Pre-1930)' },
            { id: 'antiques_silver', name: 'Silver' },
        ],
    },
    {
        id: 'art',
        name: 'Art',
        subcategories: [
            { id: 'art_drawings', name: 'Art Drawings' },
            { id: 'art_mixed_media_art', name: 'Mixed Media Art & Collage Art' },
            { id: 'art_paintings', name: 'Art Paintings' },
            { id: 'art_photographs', name: 'Art Photographs' },
            { id: 'art_posters', name: 'Art Posters' },
            { id: 'art_prints', name: 'Art Prints' },
            { id: 'art_sculptures', name: 'Art Sculptures' },
            { id: 'art_textile_art_fiber_art', name: 'Textile Art & Fiber Art' },
        ],
    },
    {
        id: 'baby',
        name: 'Baby',
        subcategories: [
            { id: 'baby_essentials', name: 'Baby Essentials' },
            { id: 'baby_safety_health', name: 'Baby Safety & Health' },
            { id: 'baby_strollers_accessories', name: 'Strollers & Accessories' },
            { id: 'baby_car_safety_seats', name: 'Car Safety Seats' },
            { id: 'baby_clothing_shoes_accessories', name: 'Baby Clothing, Shoes & Accessories' },
            { id: 'baby_diapering', name: 'Diapering' },
            { id: 'baby_feeding', name: 'Feeding' },
            { id: 'baby_gear', name: 'Baby Gear' },
            { id: 'baby_nursery_bedding', name: 'Nursery Bedding' },
            { id: 'baby_nursery_decor', name: 'Nursery Decor' },
            { id: 'baby_nursery_furniture', name: 'Nursery Furniture' },
            { id: 'baby_potty_training', name: 'Potty Training' },
            { id: 'toys_for_baby', name: 'Toys for Baby' },
        ],
    },
    {
        id: 'books_movies_music',
        name: 'Books, Movies & Music',
        subcategories: [
            { id: 'books_magazines', name: 'Books & Magazines' },
            { id: 'dvds_movies_blu_ray', name: 'DVDs, Blu-ray Discs & Movies' },
            { id: 'music', name: 'Music' },
            { id: 'music_memorabilia', name: 'Music Memorabilia' },
            { id: 'movie_memorabilia', name: 'Movie Memorabilia' },
            { id: 'audiobooks', name: 'Audiobooks' },
        ],
    },
    {
        id: 'business_industrial',
        name: 'Business & Industrial',
        subcategories: [
            { id: 'business_industrial_adhesives_sealants_tapes', name: 'Adhesives, Sealants & Tapes' },
            { id: 'business_industrial_agriculture_forestry', name: 'Agriculture & Forestry' },
            { id: 'business_industrial_building_materials_supplies', name: 'Building Materials & Supplies' },
            { id: 'business_industrial_cleaning_janitorial_supplies', name: 'Cleaning & Janitorial Supplies' },
            { id: 'business_industrial_electrical_equipment_supplies', name: 'Electrical Equipment & Supplies' },
            { id: 'business_industrial_fasteners_hardware', name: 'Fasteners & Hardware' },
            { id: 'business_industrial_fuel_energy', name: 'Fuel & Energy' },
            { id: 'business_industrial_hvac_refrigeration', name: 'HVAC & Refrigeration' },
            { id: 'business_industrial_healthcare_lab_dental', name: 'Healthcare, Lab & Dental' },
            { id: 'business_industrial_heavy_equipment_parts_attachments', name: 'Heavy Equipment, Parts & Attachments' },
            { id: 'business_industrial_hydraulics_pneumatics_pumps_plumbing', name: 'Hydraulics, Pneumatics, Pumps & Plumbing' },
            { id: 'business_industrial_light_equipment_tools', name: 'Light Equipment & Tools' },
            { id: 'business_industrial_material_handling', name: 'Material Handling' },
            { id: 'business_industrial_metalworking', name: 'Metalworking' },
            { id: 'business_industrial_office', name: 'Office' },
            { id: 'business_industrial_printing_graphic_arts', name: 'Printing & Graphic Arts' },
            { id: 'business_industrial_restaurant_food_service', name: 'Restaurant & Food Service' },
            { id: 'business_industrial_safety_protection_ppe', name: 'Safety Protection & PPE' },
            { id: 'business_industrial_test_measurement_inspection_equipment', name: 'Test, Measurement & Inspection Equipment' },
        ],
    },
    {
        id: 'cameras_photo',
        name: 'Cameras & Photo',
        subcategories: [
            { id: 'cameras_photo_camera_drone_photo_accessories', name: 'Camera, Drone & Photo Accessories' },
            { id: 'cameras_photo_camera_drones', name: 'Camera Drones' },
            { id: 'cameras_photo_digital_cameras', name: 'Digital Cameras' },
            { id: 'cameras_photo_film_photography', name: 'Film Photography' },
            { id: 'cameras_photo_lenses_filters', name: 'Lenses & Filters' },
            { id: 'cameras_photo_lighting_studio', name: 'Lighting & Studio' },
            { id: 'cameras_photo_tripods_supports', name: 'Tripods & Supports' },
            { id: 'cameras_photo_video_production_editing', name: 'Video Production & Editing' },
            { id: 'cameras_photo_camcorders', name: 'Camcorders' },
        ],
    },
    {
        id: 'cell_phones',
        name: 'Cell Phones & Accessories',
        subcategories: [
            { id: 'cell_phones_accessories_cell_phone_accessories', name: 'Cell Phone Accessories' },
            { id: 'cell_phones_accessories_smartphones', name: 'Cell Phones & Smartphones' },
            { id: 'cell_phones_accessories_smart_watches', name: 'Smart Watches' },
            { id: 'cell_phones_accessories_smart_watch_accessories', name: 'Smart Watch Accessories' },
            { id: 'cell_phones_accessories_phone_cards_sim_cards', name: 'Phone Cards & SIM Cards' },
        ],
    },
    {
        id: 'clothing_shoes',
        name: 'Clothing, Shoes & Accessories',
        subcategories: [
            { id: 'clothing_shoes_accessories_men', name: "Men" },
            { id: 'clothing_shoes_accessories_women', name: "Women" },
            { id: 'clothing_shoes_accessories_kids', name: "Kids" },
            { id: 'clothing_shoes_accessories_baby', name: "Baby" },
            { id: 'clothing_shoes_accessories_unisex_clothing_shoes_accessories', name: "Unisex Clothing, Shoes & Accessories" },
            { id: 'clothing_shoes_accessories_specialty', name: 'Specialty' },
            { id: 'clothing_shoes_accessories_costumes_re_enactment_theater', name: 'Costumes, Reenactment, Theater' },
            { id: 'clothing_shoes_accessories_wedding_formal_wear', name: 'Wedding & Formal Wear' },
            { id: 'clothing_shoes_accessories_vintage', name: 'Vintage' },
        ],
    },
    {
        id: 'coins_paper_money',
        name: 'Coins & Paper Money',
        subcategories: [
            { id: 'coins_paper_money_bullion', name: 'Bullion' },
            { id: 'coins_paper_money_coins_ancient', name: 'Coins: Ancient' },
            { id: 'coins_paper_money_coins_canada', name: 'Coins: Canada' },
            { id: 'coins_paper_money_coins_us', name: 'Coins: US' },
            { id: 'coins_paper_money_coins_world', name: 'Coins: World' },
            { id: 'coins_paper_money_exonumia', name: 'Exonumia' },
            { id: 'coins_paper_money_paper_money_us', name: 'Paper Money: US' },
            { id: 'coins_paper_money_paper_money_world', name: 'Paper Money: World' },
            { id: 'coins_paper_money_stocks_bonds', name: 'Stocks & Bonds' },
            { id: 'coins_paper_money_virtual_currency', name: 'Virtual Currency' },
        ],
    },
    {
        id: 'collectibles',
        name: 'Collectibles',
        subcategories: [
            { id: 'collectibles_advertising', name: 'Advertising' },
            { id: 'collectibles_animals', name: 'Animals' },
            { id: 'collectibles_animation_art_merchandise', name: 'Animation Art & Merchandise' },
            { id: 'collectibles_autographs', name: 'Autographs' },
            { id: 'collectibles_clocks', name: 'Clocks' },
            { id: 'collectibles_comic_books_memorabilia_merchandise', name: 'Comic Books, Memorabilia & Merchandise' },
            { id: 'collectibles_decorative_collectibles', name: 'Decorative Collectibles' },
            { id: 'collectibles_fantasy_mythical_magic', name: 'Fantasy, Mythical & Magic' },
            { id: 'collectibles_historical_memorabilia', name: 'Historical Memorabilia' },
            { id: 'collectibles_holiday_seasonal', name: 'Holiday & Seasonal' },
            { id: 'collectibles_kitchen_home', name: 'Kitchen & Home' },
            { id: 'collectibles_knives_swords_blades', name: 'Knives, Swords & Blades' },
            { id: 'collectibles_lamps_lighting', name: 'Lamps, Lighting' },
            { id: 'collectibles_militaria', name: 'Militaria' },
            { id: 'collectibles_pens_writing_instruments', name: 'Pens & Writing Instruments' },
            { id: 'collectibles_pinbacks_lunchboxes', name: 'Pinbacks & Lunchboxes' },
            { id: 'collectibles_postcards_supplies', name: 'Postcards & Supplies' },
            { id: 'collectibles_religion_spirituality', name: 'Religion & Spirituality' },
            { id: 'collectibles_rocks_fossils_minerals', name: 'Rocks, Fossils & Minerals' },
            { id: 'collectibles_science_fiction_horror', name: 'Science Fiction & Horror' },
            { id: 'collectibles_tobacciana', name: 'Tobacciana' },
            { id: 'collectibles_transportation', name: 'Transportation' },
        ],
    },
    {
        id: 'computers_networking',
        name: 'Computers, Tablets & Networking',
        subcategories: [
            { id: 'computers_tablets_networking_accessories', name: 'Computer Accessories' },
            { id: 'computers_tablets_networking_components_parts', name: 'Computer Components & Parts' },
            { id: 'computers_tablets_networking_desktops_all_in_ones', name: 'Desktops & All-In-Ones' },
            { id: 'computers_tablets_networking_drives_storage_blank_media', name: 'Drives, Storage & Blank Media' },
            { id: 'computers_tablets_networking_home_networking_connectivity', name: 'Home Networking & Connectivity' },
            { id: 'computers_tablets_networking_keyboards_mice_pointers', name: 'Keyboards, Mice & Pointers' },
            { id: 'computers_tablets_networking_laptops_netbooks', name: 'Laptops & Netbooks' },
            { id: 'computers_tablets_networking_monitors_projectors_accessories', name: 'Monitors, Projectors & Accs' },
            { id: 'computers_tablets_networking_power_protection_distribution', name: 'Power Protection, Distribution' },
            { id: 'computers_tablets_networking_printers_scanners_supplies', name: 'Printers, Scanners & Supplies' },
            { id: 'computers_tablets_networking_software', name: 'Software' },
            { id: 'computers_tablets_networking_tablets_ebook_readers', name: 'Tablets & eBook Readers' },
            { id: 'computers_tablets_networking_3d_printers_supplies', name: '3D Printers & Supplies' },
        ],
    },
    {
        id: 'consumer_electronics',
        name: 'Consumer Electronics',
        subcategories: [
            { id: 'consumer_electronics_car_electronics_gps', name: 'Car Electronics & GPS' },
            { id: 'consumer_electronics_home_surveillance_smart_home_electronics', name: 'Home Surveillance & Smart Home Electronics' },
            { id: 'consumer_electronics_portable_audio_headphones', name: 'Portable Audio & Headphones' },
            { id: 'consumer_electronics_radio_communication', name: 'Radio Communication' },
            { id: 'consumer_electronics_tv_video_home_audio', name: 'TV, Video & Home Audio' },
            { id: 'consumer_electronics_vehicle_electronics_gps', name: 'Vehicle Electronics & GPS' },
            { id: 'consumer_electronics_vintage_electronics', name: 'Vintage Electronics' },
            { id: 'consumer_electronics_multipurpose_batteries_power', name: 'Multipurpose Batteries & Power' },
        ],
    },
    {
        id: 'crafts',
        name: 'Crafts',
        subcategories: [
            { id: 'crafts_art_supplies', name: 'Art Supplies' },
            { id: 'crafts_beading_jewelry_making', name: 'Beading & Jewelry Making' },
            { id: 'crafts_fabric', name: 'Fabric' },
            { id: 'crafts_glass_art_supplies', name: 'Glass Art Supplies' },
            { id: 'crafts_home_arts_crafts', name: 'Home Arts & Crafts' },
            { id: 'crafts_kids_crafts', name: 'Kids\' Crafts' },
            { id: 'crafts_leathercrafts', name: 'Leathercrafts' },
            { id: 'crafts_multi_purpose_craft_supplies', name: 'Multi-Purpose Craft Supplies' },
            { id: 'crafts_needlecrafts_yarn', name: 'Needlecrafts & Yarn' },
            { id: 'crafts_scrapbooking_paper_crafts', name: 'Scrapbooking & Paper Crafts' },
            { id: 'crafts_sewing', name: 'Sewing' },
            { id: 'crafts_stamping_embossing', name: 'Stamping & Embossing' },
        ],
    },
    {
        id: 'health_beauty',
        name: 'Health & Beauty',
        subcategories: [
            { id: 'health_beauty_bath_body', name: 'Bath & Body' },
            { id: 'health_beauty_fragrances', name: 'Fragrances' },
            { id: 'health_beauty_hair_care_styling', name: 'Hair Care & Styling' },
            { id: 'health_beauty_health_care', name: 'Health Care' },
            { id: 'health_beauty_makeup', name: 'Makeup' },
            { id: 'health_beauty_massage', name: 'Massage' },
            { id: 'health_beauty_medical_mobility', name: 'Medical & Mobility' },
            { id: 'health_beauty_nail_care_manicure_pedicure', name: 'Nail Care, Manicure & Pedicure' },
            { id: 'health_beauty_oral_care', name: 'Oral Care' },
            { id: 'health_beauty_shaving_hair_removal', name: 'Shaving & Hair Removal' },
            { id: 'health_beauty_skin_care', name: 'Skin Care' },
            { id: 'health_beauty_sun_protection_tanning', name: 'Sun Protection & Tanning' },
            { id: 'health_beauty_tattoos_body_art', name: 'Tattoos & Body Art' },
            { id: 'health_beauty_vision_care', name: 'Vision Care' },
            { id: 'health_beauty_vitamins_dietary_supplements', name: 'Vitamins & Dietary Supplements' },
        ],
    },
    {
        id: 'home_garden',
        name: 'Home & Garden',
        subcategories: [
            { id: 'home_garden_bath', name: 'Bath' },
            { id: 'home_garden_building_hardware', name: 'Building & Hardware' },
            { id: 'home_garden_food_beverages', name: 'Food & Beverages' },
            { id: 'home_garden_furniture', name: 'Furniture' },
            { id: 'home_garden_home_decor', name: 'Home Décor' },
            { id: 'home_garden_home_improvement', name: 'Home Improvement' },
            { id: 'home_garden_household_supplies_cleaning', name: 'Household Supplies & Cleaning' },
            { id: 'home_garden_kids_teens_at_home', name: 'Kids & Teens at Home' },
            { id: 'home_garden_kitchen_dining_bar', name: 'Kitchen, Dining & Bar' },
            { id: 'home_garden_lamps_lighting_ceiling_fans', name: 'Lamps, Lighting & Ceiling Fans' },
            { id: 'home_garden_major_appliances', name: 'Major Appliances' },
            { id: 'home_garden_tools_workshop_equipment', name: 'Tools & Workshop Equipment' },
            { id: 'home_garden_yard_garden_outdoor_living', name: 'Yard, Garden & Outdoor Living' },
            { id: 'home_garden_wedding_supplies', name: 'Wedding Supplies' },
        ],
    },
    {
        id: 'jewelry_watches',
        name: 'Jewelry & Watches',
        subcategories: [
            { id: 'jewelry_watches_engagement_wedding', name: 'Engagement & Wedding' },
            { id: 'jewelry_watches_ethnic_regional_tribal', name: 'Ethnic, Regional & Tribal' },
            { id: 'jewelry_watches_fashion_jewelry', name: 'Fashion Jewelry' },
            { id: 'jewelry_watches_fine_jewelry', name: 'Fine Jewelry' },
            { id: 'jewelry_watches_jewelry_boxes_organizers', name: 'Jewelry Boxes & Organizers' },
            { id: 'jewelry_watches_jewelry_design_repair', name: 'Jewelry Design & Repair' },
            { id: 'jewelry_watches_loose_beads', name: 'Loose Beads' },
            { id: 'jewelry_watches_loose_diamonds_gemstones', name: 'Loose Diamonds & Gemstones' },
            { id: 'jewelry_watches_mens_jewelry', name: "Men's Jewelry" },
            { id: 'jewelry_watches_vintage_antique_jewelry', name: 'Vintage & Antique Jewelry' },
            { id: 'jewelry_watches_watches_parts_accessories', name: 'Watches, Parts & Accessories' },
        ],
    },
    {
        id: 'pet_supplies',
        name: 'Pet Supplies',
        subcategories: [
            { id: 'pet_supplies_bird_supplies', name: 'Bird Supplies' },
            { id: 'pet_supplies_cat_supplies', name: 'Cat Supplies' },
            { id: 'pet_supplies_dog_supplies', name: 'Dog Supplies' },
            { id: 'pet_supplies_fish_aquariums', name: 'Fish & Aquariums' },
            { id: 'pet_supplies_horse_supplies', name: 'Horse Supplies' },
            { id: 'pet_supplies_reptile_amphibian_supplies', name: 'Reptile & Amphibian Supplies' },
            { id: 'pet_supplies_small_animal_supplies', name: 'Small Animal Supplies' },
        ],
    },
    {
        id: 'sporting_goods',
        name: 'Sporting Goods',
        subcategories: [
            { id: 'sporting_goods_boxing_martial_arts_mma', name: 'Boxing, Martial Arts & MMA' },
            { id: 'sporting_goods_cycling', name: 'Cycling' },
            { id: 'sporting_goods_fishing', name: 'Fishing' },
            { id: 'sporting_goods_fitness_running_yoga', name: 'Fitness, Running & Yoga' },
            { id: 'sporting_goods_golf', name: 'Golf' },
            { id: 'sporting_goods_hunting', name: 'Hunting' },
            { id: 'sporting_goods_indoor_games', name: 'Indoor Games' },
            { id: 'sporting_goods_outdoor_sports', name: 'Outdoor Sports' },
            { id: 'sporting_goods_team_sports', name: 'Team Sports' },
            { id: 'sporting_goods_tennis_racquet_sports', name: 'Tennis & Racquet Sports' },
            { id: 'sporting_goods_water_sports', name: 'Water Sports' },
            { id: 'sporting_goods_winter_sports', name: 'Winter Sports' },
        ],
    },
    {
        id: 'toys_hobbies',
        name: 'Toys & Hobbies',
        subcategories: [
            { id: 'toys_hobbies_action_figures_accessories', name: 'Action Figures & Accessories' },
            { id: 'toys_hobbies_beanbag_plush', name: 'Beanbag Plush' },
            { id: 'toys_hobbies_building_toys', name: 'Building Toys' },
            { id: 'toys_hobbies_collectible_card_games', name: 'Collectible Card Games' },
            { id: 'toys_hobbies_diecast_toy_vehicles', name: 'Diecast & Toy Vehicles' },
            { id: 'toys_hobbies_educational', name: 'Educational' },
            { id: 'toys_hobbies_games', name: 'Games' },
            { id: 'toys_hobbies_model_railroads_trains', name: 'Model Railroads & Trains' },
            { id: 'toys_hobbies_models_kits', name: 'Models & Kits' },
            { id: 'toys_hobbies_outdoor_toys_structures', name: 'Outdoor Toys & Structures' },
            { id: 'toys_hobbies_preschool_toys_pretend_play', name: 'Preschool Toys & Pretend Play' },
            { id: 'toys_hobbies_puzzles', name: 'Puzzles' },
            { id: 'toys_hobbies_radio_control_control_line', name: 'Radio Control & Control Line' },
            { id: 'toys_hobbies_slot_cars', name: 'Slot Cars' },
            { id: 'toys_hobbies_stuffed_animals', name: 'Stuffed Animals' },
            { id: 'toys_hobbies_toy_soldiers', name: 'Toy Soldiers' },
            { id: 'toys_hobbies_vintage_antique_toys', name: 'Vintage & Antique Toys' },
        ],
    },
     {
        id: 'video_games_consoles',
        name: 'Video Games & Consoles',
        subcategories: [
            { id: 'video_games_consoles_accessories', name: 'Video Game Accessories' },
            { id: 'video_games_consoles_merchandise', name: 'Video Game Merchandise' },
            { id: 'video_games_consoles_video_games', name: 'Video Games' },
            { id: 'video_games_consoles_video_game_consoles', name: 'Video Game Consoles' },
            { id: 'video_games_consoles_prepaid_gaming_cards', name: 'Prepaid Gaming Cards' },
        ],
    },
];
    return mockCategories;
};


// FIX(2): Implement and export missing functions used in App.tsx.

export const fetchBestSellers = async (category: string, minPrice?: string, maxPrice?: string): Promise<{ products: Product[], sources: GroundingSource[] }> => {
    let priceFilter = '';
    if (minPrice && maxPrice) {
        priceFilter = `The price on Amazon should be between $${minPrice} and $${maxPrice}.`;
    } else if (minPrice) {
        priceFilter = `The price on Amazon should be above $${minPrice}.`;
    } else if (maxPrice) {
        priceFilter = `The price on Amazon should be below $${maxPrice}.`;
    }

    const prompt = `
        Find 9 popular and trending products for dropshipping on eBay within the "${category}" category. These products should be available on Amazon.
        ${priceFilter}
        For each product, provide:
        1. A concise, compelling name.
        2. The full Amazon URL (must be a valid product link like https://www.amazon.com/dp/ASIN or https://www.amazon.com/gp/product/ASIN).
        3. The current price on Amazon, in USD format (e.g., $19.99).
        4. A brief, one-sentence reason for its popularity.
        5. A direct URL to a high-quality product image.
        
        IMPORTANT: Format the output strictly as a list with each item on a new line, using a hyphen (-) at the beginning. Separate the fields with a pipe (|). Do not include any introductory text, explanations, or summaries.

        Example format for one product:
        - Cool Gadget | https://www.amazon.com/dp/B08EXAMPLE | $29.99 | Viral on social media for its multi-functionality | https://images.amazon.com/images/I/image.jpg
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });

    const products = parseProductList(response.text, category);
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: GroundingSource[] = groundingChunks
        .filter(chunk => chunk.web && chunk.web.uri && chunk.web.title)
        .map(chunk => ({ uri: chunk.web!.uri!, title: chunk.web!.title! }));

    return { products, sources };
};

export const searchBestSellers = async (searchTerm: string, minPrice?: string, maxPrice?: string): Promise<{ products: Product[], sources: GroundingSource[] }> => {
    let priceFilter = '';
    if (minPrice && maxPrice) {
        priceFilter = `The price on Amazon should be between $${minPrice} and $${maxPrice}.`;
    } else if (minPrice) {
        priceFilter = `The price on Amazon should be above $${minPrice}.`;
    } else if (maxPrice) {
        priceFilter = `The price on Amazon should be below $${maxPrice}.`;
    }

    const prompt = `
        Find 9 popular and trending products for dropshipping on eBay related to the search term "${searchTerm}". These products should be available on Amazon.
        ${priceFilter}
        For each product, provide:
        1. A concise, compelling name.
        2. The full Amazon URL (must be a valid product link like https://www.amazon.com/dp/ASIN or https://www.amazon.com/gp/product/ASIN).
        3. The current price on Amazon, in USD format (e.g., $19.99).
        4. A brief, one-sentence reason for its popularity.
        5. A direct URL to a high-quality product image.
        
        IMPORTANT: Format the output strictly as a list with each item on a new line, using a hyphen (-) at the beginning. Separate the fields with a pipe (|). Do not include any introductory text, explanations, or summaries.

        Example format for one product:
        - Ergonomic Office Chair | https://www.amazon.com/dp/B08EXAMPLE | $149.99 | High demand due to work-from-home trend | https://images.amazon.com/images/I/image.jpg
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });

    const products = parseProductList(response.text, `Search: ${searchTerm}`);
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: GroundingSource[] = groundingChunks
        .filter(chunk => chunk.web && chunk.web.uri && chunk.web.title)
        .map(chunk => ({ uri: chunk.web!.uri!, title: chunk.web!.title! }));

    return { products, sources };
};

export const fetchAmazonRankingProducts = async (type: 'bestsellers' | 'new-releases'): Promise<{ products: Product[], sources: GroundingSource[] }> => {
    const title = type === 'bestsellers' ? 'Amazon Best Sellers' : 'Amazon New Releases';
    const prompt = `
        List the current ${title} across 3-4 different popular product categories (e.g., "Electronics", "Home & Kitchen", "Toys & Games"). 
        For each category, provide 3 top products.
        For each product, provide:
        1. A concise, compelling name.
        2. The full Amazon URL (must be a valid product link like https://www.amazon.com/dp/ASIN or https://www.amazon.com/gp/product/ASIN).
        3. The current price on Amazon, in USD format (e.g., $19.99).
        4. A brief, one-sentence reason for its popularity.
        5. A direct URL to a high-quality product image.
        
        IMPORTANT: Group products by their category using markdown headers like "**Category Name**". Under each category, format each product as a list item starting with a hyphen (-), with fields separated by a pipe (|). Do not include any introductory text, explanations, or summaries.

        Example format:
        **Electronics**
        - Wireless Earbuds | https://www.amazon.com/dp/B08EXAMPLE | $49.99 | Exceptional battery life and sound quality | https://images.amazon.com/images/I/image.jpg
        **Home & Kitchen**
        - Smart Coffee Maker | https://www.amazon.com/dp/B09EXAMPLE | $89.99 | App-controlled brewing for convenience | https://images.amazon.com/images/I/image2.jpg
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });

    const products = parseProductList(response.text);
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: GroundingSource[] = groundingChunks
        .filter(chunk => chunk.web && chunk.web.uri && chunk.web.title)
        .map(chunk => ({ uri: chunk.web!.uri!, title: chunk.web!.title! }));

    return { products, sources };
};

export const fetchCompetitorAnalysis = async (url: string, imageBase64?: string, imageMimeType?: string): Promise<{ analysis: CompetitorAnalysisResult | null, sources: GroundingSource[] }> => {
    const prompt = `
        Bir eBay dropshipping uzmanı olarak, sağlanan eBay ürün listesini ve/veya ürün görselini analiz edin ve Amazon'daki potansiyel tedarikçileri bulun.
        ${imageBase64 ? "Öncelikli referansınız sağlanan görseldir." : ""}
        eBay Ürün URL'si: ${url}

        Aşağıdaki formatı kullanarak ayrıntılı bir rakip analizi raporu oluşturun. Tüm metin Türkçe olmalıdır. Yalnızca istenen formatta çıktı verin, başka bir metin eklemeyin.

        Ürün Adı: [eBay listesindeki ürünün adı]

        Ürün Özeti: [eBay listesindeki ürünün temel özelliklerini, faydalarını ve hedef kitlesini özetleyen 2-3 cümlelik bir paragraf.]

        Listeleme Karşılaştırması:
        - **eBay Başlığı:** [eBay listesinin başlığı]
        - **Amazon Başlığı:** [Bulunan en benzer Amazon ürününün başlığı]
        - **Başlık Analizi:** [İki başlığı SEO, anahtar kelime kullanımı ve netlik açısından karşılaştıran kısa bir analiz.]
        - **eBay Açıklama Özeti:** [eBay ürün açıklamasının bir özeti.]
        - **Amazon Açıklama Özeti:** [En benzer Amazon ürün açıklamasının bir özeti.]
        - **Açıklama Analizi:** [İki açıklamayı ikna edicilik, biçimlendirme ve ayrıntı seviyesi açısından karşılaştıran kısa bir analiz.]

        Potansiyel Amazon Tedarikçileri: [Amazon.com'da ürünün 2-3 aynısını veya çok benzerini bulun. Ürünün görseli sağlandıysa, öncelikli olarak görsele en çok benzeyen ürünleri bulun. Her biri için aşağıdaki formatı kullanın:]
        - [Tedarikçi Ürün Adı](Amazon Ürün URL'si) - Tahmini Fiyat: $[Fiyat]

        Fiyatlandırma ve Kârlılık Analizi:
        - **eBay Fiyatı:** [eBay listesindeki fiyat]
        - **Tahmini Amazon Fiyatı:** [Bulunan en ucuz Amazon tedarikçisinin fiyatı]
        - **Tahmini Kâr Marjı:** [eBay ücretleri (%13) ve olası nakliye masrafları düşüldükten sonraki tahmini kâr marjı (% olarak)]
        - **Notlar:** [Fiyatlandırma veya kârlılıkla ilgili kısa notlar.]

        Listeleme Optimizasyon İpuçları: [eBay satıcısının listesini (başlık, görseller, açıklama, fiyat) nasıl iyileştirebileceğine dair 3-5 maddelik, eyleme geçirilebilir ipucu.]
        - [İpucu 1]
        - [İpucu 2]
        - [İpucu 3]
    `;

    const parts: Part[] = [{ text: prompt }];

    if (imageBase64 && imageMimeType) {
        parts.unshift({
            inlineData: {
                mimeType: imageMimeType,
                data: imageBase64,
            },
        });
    }

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: parts },
        config: {
            tools: [{ googleSearch: {} }],
        },
    });

    const analysis = parseCompetitorAnalysis(response.text);
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: GroundingSource[] = groundingChunks
        .filter(chunk => chunk.web && chunk.web.uri && chunk.web.title)
        .map(chunk => ({ uri: chunk.web!.uri!, title: chunk.web!.title! }));

    return { analysis, sources };
};

const parseProductComparison = (text: string): ProductComparison | null => {
    try {
        const lines = text.split('\n').filter(line => line.includes('::'));
        const data: { [key: string]: string } = {};
        lines.forEach(line => {
            const parts = line.split('::');
            if (parts.length === 2) {
                const key = parts[0].trim();
                const value = parts[1].trim();
                data[key] = value;
            }
        });

        if (!data['eBay URL'] || !data['eBay Title']) {
            console.warn("Parsing comparison failed, missing required fields.", data);
            return null;
        }

        return {
            ebayCompetitorUrl: data['eBay URL'],
            ebayCompetitorPrice: data['eBay Price'] || 'N/A',
            ebayTitle: data['eBay Title'],
            titleAnalysis: data['Title Analysis'] || 'Analiz mevcut değil.',
            descriptionAnalysis: data['Description Analysis'] || 'Analiz mevcut değil.',
        };

    } catch (e) {
        console.error("Failed to parse product comparison:", e);
        return null;
    }
};

export const fetchProductComparison = async (productName: string): Promise<ProductComparison | null> => {
    const prompt = `
        As an eBay dropshipping expert, analyze the provided Amazon product name. Find the single most relevant, top-selling competitor for this product on eBay.com. Provide a concise comparison analysis.

        Amazon Product Name: "${productName}"

        Provide the output strictly in the format below, with each item on a new line. Do not add extra text. All text must be in Turkish.

        eBay URL:: [URL of the top eBay competitor]
        eBay Price:: [Price of the top eBay competitor, e.g., $25.99]
        eBay Title:: [The full eBay listing title]
        Title Analysis:: [A 1-2 sentence analysis comparing the Amazon title "${productName}" with the eBay title for SEO, keywords, and clarity.]
        Description Analysis:: [A 1-2 sentence analysis of the eBay listing's description, focusing on its persuasiveness, key features highlighted, and overall quality for converting sales.]
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });

    return parseProductComparison(response.text);
};

export const createChat = (): Chat => {
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: 'You are an expert assistant for eBay dropshipping, providing advice on product sourcing, listing optimization, and market trends. Your answers should be concise, helpful, and directly address the user\'s questions.'
        }
    });
};
