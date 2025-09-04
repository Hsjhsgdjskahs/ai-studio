export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  category: string;
  dateAdded?: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface Look {
  title: string;
  description: string;
  productIds: string[];
}

export interface TrendForecast {
  title: string;
  forecast: string;
  keywords: string[];
}

export interface Story {
  id: string;
  imageUrl: string;
  headline: string;
  timestamp: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
}
