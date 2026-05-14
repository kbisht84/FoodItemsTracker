import { useState, useCallback } from 'react';
import { api } from '../lib/api';
import type { BarcodeResult } from '../lib/api';

export function useBarcodeLookup() {
  const [loading, setLoading] = useState(false);

  const lookup = useCallback(async (barcode: string): Promise<BarcodeResult> => {
    setLoading(true);
    try {
      const { data } = await api.get<BarcodeResult>(`/api/v1/barcode/${barcode}`);
      return data;
    } catch {
      return { found: false, barcode, name: null, brand: null, image_url: null, category: null };
    } finally {
      setLoading(false);
    }
  }, []);

  return { lookup, loading };
}
