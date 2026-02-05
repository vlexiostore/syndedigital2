import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface CurrencyRate {
  id: string;
  currency_code: string;
  currency_name: string;
  symbol: string;
  rate_to_pkr: number;
  is_default: boolean;
}

interface CurrencyContextType {
  currencies: CurrencyRate[];
  selectedCurrency: CurrencyRate | null;
  convertPrice: (priceInPkr: number) => number;
  formatPrice: (priceInPkr: number) => string;
  loading: boolean;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [currencies, setCurrencies] = useState<CurrencyRate[]>([]);
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyRate | null>(null);
  const [loading, setLoading] = useState(true);
  const [ipDetected, setIpDetected] = useState(false);

  // Detect currency based on IP
  const detectCurrencyByIP = async (availableCurrencies: CurrencyRate[]): Promise<string | null> => {
    try {
      const response = await supabase.functions.invoke('detect-currency');
      
      if (response.data && response.data.currency) {
        console.log('IP Detection result:', response.data);
        return response.data.currency;
      }
    } catch (error) {
      console.error('IP detection failed:', error);
    }
    return null;
  };

  const fetchCurrencies = async () => {
    const { data, error } = await supabase
      .from('currency_rates')
      .select('*')
      .order('is_default', { ascending: false });

    if (!error && data) {
      setCurrencies(data);
      
      // Always detect currency by IP - no manual override
      if (!ipDetected) {
        const detectedCurrencyCode = await detectCurrencyByIP(data);
        setIpDetected(true);
        
        if (detectedCurrencyCode) {
          const detectedCurrency = data.find(c => c.currency_code === detectedCurrencyCode);
          if (detectedCurrency) {
            setSelectedCurrency(detectedCurrency);
            setLoading(false);
            return;
          }
        }
      }
      
      // Fallback to default (PKR) or first currency
      const defaultCurrency = data.find(c => c.is_default) || data[0];
      setSelectedCurrency(defaultCurrency);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCurrencies();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('currency-rates-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'currency_rates' },
        () => fetchCurrencies()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);


  const convertPrice = (priceInPkr: number): number => {
    if (!selectedCurrency || selectedCurrency.rate_to_pkr === 0) return priceInPkr;
    return priceInPkr / selectedCurrency.rate_to_pkr;
  };

  const formatPrice = (priceInPkr: number): string => {
    if (!selectedCurrency) return `Rs ${priceInPkr.toLocaleString()}`;
    
    const convertedPrice = convertPrice(priceInPkr);
    
    // Format based on currency
    if (selectedCurrency.currency_code === 'USDT') {
      return `${selectedCurrency.symbol}${convertedPrice.toFixed(2)}`;
    }
    
    return `${selectedCurrency.symbol} ${Math.round(convertedPrice).toLocaleString()}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currencies,
        selectedCurrency,
        convertPrice,
        formatPrice,
        loading,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
