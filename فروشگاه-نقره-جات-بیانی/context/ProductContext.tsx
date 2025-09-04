import React, { createContext, useState, useContext, ReactNode, PropsWithChildren, useCallback, useMemo } from 'react';
import { Product, Look, Story, TrendForecast } from '../types';
import { MOCK_PRODUCTS, MOCK_STORIES } from '../data/mockData';
import { generateCuratedLooks, generateTrendForecast } from '../services/geminiService';

interface ProductContextType {
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (productId: string, productData: Omit<Product, 'id'>) => void;
  deleteProduct: (productId: string) => void;
  getProductById: (productId: string) => Product | undefined;
  curatedLooks: Look[];
  fetchLooks: () => Promise<void>;
  areLooksLoading: boolean;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  stories: Story[];
  addStory: (story: Omit<Story, 'id' | 'timestamp'>) => void;
  deleteStory: (storyId: string) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  aiSearchQuery: string;
  setAiSearchQuery: (query: string) => void;
  aiSearchResults: string[] | null;
  setAiSearchResults: (ids: string[] | null) => void;
  isAiSearching: boolean;
  setIsAiSearching: (isSearching: boolean) => void;
  trendForecast: TrendForecast | null;
  fetchTrendForecast: () => Promise<void>;
  isTrendForecastLoading: boolean;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider = ({ children }: PropsWithChildren): React.ReactNode => {
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [curatedLooks, setCuratedLooks] = useState<Look[]>([]);
  const [areLooksLoading, setAreLooksLoading] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [stories, setStories] = useState<Story[]>(MOCK_STORIES);
  const [searchTerm, setSearchTerm] = useState('');
  const [aiSearchQuery, setAiSearchQuery] = useState('');
  const [aiSearchResults, setAiSearchResults] = useState<string[] | null>(null);
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [trendForecast, setTrendForecast] = useState<TrendForecast | null>(null);
  const [isTrendForecastLoading, setIsTrendForecastLoading] = useState(false);

  const addProduct = useCallback((product: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      ...product,
      id: new Date().getTime().toString(), // Simple ID generation
      dateAdded: Date.now(),
    };
    setProducts(prevProducts => [newProduct, ...prevProducts]);
  }, []);
  
  const updateProduct = useCallback((productId: string, productData: Omit<Product, 'id'>) => {
    setProducts(prevProducts =>
      prevProducts.map(p =>
        p.id === productId ? { ...p, ...productData } : p
      )
    );
  }, []);

  const deleteProduct = useCallback((productId: string) => {
    setProducts(prevProducts => prevProducts.filter(p => p.id !== productId));
  }, []);

  const getProductById = useCallback((productId: string) => {
    return products.find(p => p.id === productId);
  }, [products]);
  
  const fetchLooks = useCallback(async () => {
    if (curatedLooks.length > 0 || areLooksLoading) return;
    
    setAreLooksLoading(true);
    try {
        const looks = await generateCuratedLooks(products);
        setCuratedLooks(looks);
    } catch (error) {
        console.error("Failed to fetch curated looks:", error);
        // Optionally set some error state here
    } finally {
        setAreLooksLoading(false);
    }
  }, [products, curatedLooks.length, areLooksLoading]);
  
  const fetchTrendForecast = useCallback(async () => {
    if (trendForecast || isTrendForecastLoading) return;
    
    setIsTrendForecastLoading(true);
    try {
        const forecast = await generateTrendForecast();
        setTrendForecast(forecast);
    } catch (error) {
        console.error("Failed to fetch trend forecast:", error);
    } finally {
        setIsTrendForecastLoading(false);
    }
  }, [trendForecast, isTrendForecastLoading]);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist(prev => 
        prev.includes(productId) 
            ? prev.filter(id => id !== productId)
            : [...prev, productId]
    );
  }, []);

  const isInWishlist = useCallback((productId: string) => {
    return wishlist.includes(productId);
  }, [wishlist]);
  
  const addStory = useCallback((story: Omit<Story, 'id' | 'timestamp'>) => {
      const newStory: Story = {
          ...story,
          id: `story-${new Date().getTime()}`,
          timestamp: Date.now(),
      };
      setStories(prevStories => [newStory, ...prevStories]);
  }, []);

  const deleteStory = useCallback((storyId: string) => {
      setStories(prevStories => prevStories.filter(s => s.id !== storyId));
  }, []);

  const value = useMemo(() => ({
    products, 
    addProduct, 
    updateProduct, 
    deleteProduct, 
    getProductById, 
    curatedLooks, 
    fetchLooks, 
    areLooksLoading, 
    wishlist, 
    toggleWishlist, 
    isInWishlist,
    stories,
    addStory,
    deleteStory,
    searchTerm,
    setSearchTerm,
    aiSearchQuery,
    setAiSearchQuery,
    aiSearchResults,
    setAiSearchResults,
    isAiSearching,
    setIsAiSearching,
    trendForecast,
    fetchTrendForecast,
    isTrendForecastLoading
  }), [products, addProduct, updateProduct, deleteProduct, getProductById, curatedLooks, fetchLooks, areLooksLoading, wishlist, toggleWishlist, isInWishlist, stories, addStory, deleteStory, searchTerm, aiSearchQuery, aiSearchResults, isAiSearching, trendForecast, fetchTrendForecast, isTrendForecastLoading]);


  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = (): ProductContextType => {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};