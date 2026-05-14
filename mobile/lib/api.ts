import axios from 'axios';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

// Future: add Authorization interceptor here
// api.interceptors.request.use((config) => {
//   const token = SecureStore.getItemAsync('token');
//   if (token) config.headers.Authorization = `Bearer ${token}`;
//   return config;
// });

export interface FoodItem {
  id: number;
  user_id: number | null;
  barcode: string | null;
  name: string;
  brand: string | null;
  image_url: string | null;
  category: string | null;
  expiry_date: string;
  quantity: number;
  notes: string | null;
  notification_id: string | null;
  days_until_expiry: number;
  created_at: string;
  updated_at: string;
}

export interface FoodItemCreate {
  name: string;
  expiry_date: string;
  barcode?: string;
  brand?: string;
  image_url?: string;
  category?: string;
  quantity?: number;
  notes?: string;
  notification_id?: string;
}

export interface FoodItemUpdate {
  name?: string;
  brand?: string;
  expiry_date?: string;
  quantity?: number;
  notes?: string;
  notification_id?: string;
}

export interface BarcodeResult {
  found: boolean;
  barcode: string;
  name: string | null;
  brand: string | null;
  image_url: string | null;
  category: string | null;
}
