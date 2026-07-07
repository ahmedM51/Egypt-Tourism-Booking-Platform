import React, { createContext, useContext, useState, useEffect } from 'react';

export type CurrencyType = 'EGP' | 'USD' | 'EUR';

export interface CurrencyContextType {
  selectedCurrency: CurrencyType;
  setSelectedCurrency: (currency: CurrencyType) => void;
  rates: Record<CurrencyType, number>;
  convertPrice: (amountInEgp: number) => number;
  formatPrice: (amountInEgp: number) => string;
  currencySymbol: string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

const DEFAULT_RATES: Record<CurrencyType, number> = {
  EGP: 1,
  USD: 0.0204, // Approx 1 USD = 49 EGP
  EUR: 0.0189, // Approx 1 EUR = 53 EGP
};

const SYMBOLS: Record<CurrencyType, string> = {
  EGP: 'ج.م',
  USD: '$',
  EUR: '€',
};

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyType>(() => {
    // Persist user preference
    const saved = localStorage.getItem('nilepath_currency');
    return (saved as CurrencyType) || 'EGP';
  });

  const [rates, setRates] = useState<Record<CurrencyType, number>>(DEFAULT_RATES);

  useEffect(() => {
    localStorage.setItem('nilepath_currency', selectedCurrency);
  }, [selectedCurrency]);

  useEffect(() => {
    // Fetch live rates from a reliable free API with EGP base
    const fetchRates = async () => {
      try {
        const response = await fetch('https://open.er-api.com/v6/latest/EGP');
        if (!response.ok) throw new Error('Failed to fetch exchange rates');
        const data = await response.json();
        
        if (data && data.rates) {
          setRates({
            EGP: 1,
            USD: data.rates.USD || DEFAULT_RATES.USD,
            EUR: data.rates.EUR || DEFAULT_RATES.EUR,
          });
          console.log('Successfully fetched live exchange rates from open.er-api.com:', data.rates);
        }
      } catch (error) {
        console.warn('Could not fetch exchange rates, using defaults:', error);
        // Stick with DEFAULT_RATES
      }
    };

    fetchRates();
  }, []);

  const convertPrice = (amountInEgp: number): number => {
    const rate = rates[selectedCurrency] || DEFAULT_RATES[selectedCurrency];
    return Math.round((amountInEgp * rate) * 100) / 100;
  };

  const formatPrice = (amountInEgp: number): string => {
    const converted = convertPrice(amountInEgp);
    const symbol = SYMBOLS[selectedCurrency];
    
    if (selectedCurrency === 'EGP') {
      return `${converted} ${symbol}`;
    } else {
      return `${symbol}${converted.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
    }
  };

  return (
    <CurrencyContext.Provider
      value={{
        selectedCurrency,
        setSelectedCurrency,
        rates,
        convertPrice,
        formatPrice,
        currencySymbol: SYMBOLS[selectedCurrency],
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
