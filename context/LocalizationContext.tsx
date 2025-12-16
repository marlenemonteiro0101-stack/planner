
import React, { createContext, useState, useContext, useEffect } from 'react';
import pt from '../locales/pt.js';
import en from '../locales/en.js';
import es from '../locales/es.js';
import fr from '../locales/fr.js';
import de from '../locales/de.js';
import it from '../locales/it.js';

type Language = 'pt' | 'en' | 'es' | 'fr' | 'de' | 'it';
type Currency = 'BRL' | 'USD' | 'EUR' | 'GBP' | 'JPY' | 'CHF';
type Country = 'BR' | 'US' | 'PT' | 'FR' | 'DE' | 'IT' | 'UK';

interface LocalizationContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  currency: Currency;
  setCurrency: (curr: Currency) => void;
  country: Country;
  setCountry: (country: Country) => void;
  t: (key: string) => string;
}

const translations = { pt, en, es, fr, de, it };

const LocalizationContext = createContext<LocalizationContextType | undefined>(undefined);

export const LocalizationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('planner-language');
      return (saved as Language) || 'pt';
    } catch {
      return 'pt';
    }
  });

  const [currency, setCurrency] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem('planner-currency');
      return (saved as Currency) || 'EUR';
    } catch {
      return 'EUR';
    }
  });

  const [country, setCountry] = useState<Country>(() => {
    try {
      const saved = localStorage.getItem('planner-country');
      return (saved as Country) || 'PT';
    } catch {
      return 'PT';
    }
  });

  // Atualiza atributo lang do HTML para acessibilidade
  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem('planner-language', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('planner-currency', currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('planner-country', country);
  }, [country]);

  const t = (key: string): string => {
    const keys = key.split('.');
    let result: any = translations[language];
    for (const k of keys) {
      result = result?.[k];
      if (result === undefined) {
        // Fallback to English if key not found in current language
        let fallbackResult: any = translations['en'];
        for (const fk of keys) {
            fallbackResult = fallbackResult?.[fk];
        }
        if(fallbackResult) return fallbackResult;
        return key; // Return key if translation not found anywhere
      }
    }
    return result;
  };
  
  return (
    <LocalizationContext.Provider value={{ language, setLanguage, currency, setCurrency, country, setCountry, t }}>
      {children}
    </LocalizationContext.Provider>
  );
};

export const useLocalization = (): LocalizationContextType => {
  const context = useContext(LocalizationContext);
  if (!context) {
    throw new Error('useLocalization must be used within a LocalizationProvider');
  }
  return context;
};
