
import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';

interface Theme {
  name: string;
  type: 'light' | 'dark';
  colors: {
    primary: string;
    background: string;
    accent: string;
    'text-main': string;
    surface: string;
    'primary-text': string;
    'grid-stroke': string;
  };
  customCss?: string; // Propriedade opcional para ajustes finos de layout por tema
}

interface ThemeContextType {
  theme: Theme;
  setThemeName: (name: string) => void;
  themes: Record<string, Theme>;
}

export const themes: Record<string, Theme> = {
  // --- Temas Originais ---
  botanical: {
    name: 'Botanical',
    type: 'light',
    colors: {
      primary: '#6B8E23', // Olive Drab
      background: '#F5F5DC', // Beige
      accent: '#B8860B', // Dark Goldenrod
      'text-main': '#000000',
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#e0e0e0',
    },
  },
  ocean: {
    name: 'Ocean',
    type: 'light',
    colors: {
      primary: '#006994', // Sea Blue
      background: '#F0F8FF', // Alice Blue
      accent: '#FF7F50', // Coral
      'text-main': '#000000',
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#e0e0e0',
    },
  },
  sunset: {
    name: 'Sunset',
    type: 'light',
    colors: {
      primary: '#EA580C', // Orange
      background: '#FFF7ED', // Light Orange/Cream
      accent: '#DB2777', // Pink
      'text-main': '#000000', // Dark Brown -> Black
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#fed7aa',
    },
  },
  lavender: {
    name: 'Lavender',
    type: 'light',
    colors: {
      primary: '#7C3AED', // Violet
      background: '#F5F3FF', // Very light violet
      accent: '#059669', // Emerald Green (contrast)
      'text-main': '#000000',
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#ddd6fe',
    },
  },
  rose: {
    name: 'Rose',
    type: 'light',
    colors: {
      primary: '#BE123C', // Rose Red
      background: '#FFF1F2', // Light Rose
      accent: '#D97706', // Amber
      'text-main': '#000000',
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#fecdd3',
    },
  },
  mint: {
    name: 'Mint',
    type: 'light',
    colors: {
      primary: '#059669', // Emerald
      background: '#ECFDF5', // Mint cream
      accent: '#0284C7', // Sky Blue
      'text-main': '#000000', // Dark Green Text -> Black
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#a7f3d0',
    },
  },
  minimal: {
    name: 'Minimal',
    type: 'light',
    colors: {
      primary: '#111827', // Black/Dark Gray
      background: '#F9FAFB', // Light Gray
      accent: '#6B7280', // Gray
      'text-main': '#000000',
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#e5e7eb',
    },
  },
  
  // --- Novos Temas Fofos (Cute/Kawaii) ---
  candy: {
    name: 'Candy',
    type: 'light',
    colors: {
      primary: '#EC4899', // Pink 500
      background: '#FFF1F2', // Rose 50
      accent: '#06B6D4', // Cyan 500
      'text-main': '#000000',
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#FBCFE8', // Pink 200
    },
    // Otimização para mobile: reduz um pouco a escala geral (fontes e espaçamentos baseados em REM)
    // para caber mais conteúdo e dar uma aparência mais "delicada" em telas pequenas.
    customCss: `
      @media (max-width: 640px) {
        html {
          font-size: 14px; 
        }
        /* Ajuste fino para inputs não darem zoom no iOS com fonte menor */
        input, select, textarea {
          font-size: 16px !important;
        }
        .p-4 {
          padding: 1rem !important; /* Garante espaçamento confortável */
        }
      }
    `
  },
  matcha: {
    name: 'Matcha',
    type: 'light',
    colors: {
      primary: '#65A30D', // Lime 600
      background: '#F7FEE7', // Lime 50
      accent: '#A8A29E', // Stone 400 (Biscuit color)
      'text-main': '#000000',
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#D9F99D',
    },
  },
  dream: {
    name: 'Dream',
    type: 'light',
    colors: {
      primary: '#8B5CF6', // Violet 500
      background: '#F5F3FF', // Violet 50
      accent: '#F472B6', // Pink 400
      'text-main': '#000000',
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#DDD6FE',
    },
  },
  teddy: {
    name: 'Teddy',
    type: 'light',
    colors: {
      primary: '#B45309', // Amber 700 (Warm Brown)
      background: '#FFFBEB', // Amber 50 (Cream)
      accent: '#F59E0B', // Amber 500
      'text-main': '#000000',
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#FDE68A',
    },
  },
  
  // --- Temas Animais Fofos ---
  panda: {
    name: 'Panda',
    type: 'light',
    colors: {
      primary: '#27272a', // Zinc 800 (Soft Black)
      background: '#fafafa', // Zinc 50 (Whiteish)
      accent: '#10b981', // Emerald 500 (Bamboo)
      'text-main': '#18181b',
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#e4e4e7',
    },
  },
  fox: {
    name: 'Fox',
    type: 'light',
    colors: {
      primary: '#ea580c', // Orange 600
      background: '#fff7ed', // Orange 50
      accent: '#7c2d12', // Orange 900 (Brownish)
      'text-main': '#431407',
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#fed7aa',
    },
  },
  bee: {
    name: 'Bee',
    type: 'light',
    colors: {
      primary: '#eab308', // Yellow 500
      background: '#fefce8', // Yellow 50
      accent: '#1f2937', // Gray 800 (Stripes)
      'text-main': '#000000',
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#fef08a',
    },
  },
  bunny: {
    name: 'Bunny',
    type: 'light',
    colors: {
      primary: '#9ca3af', // Gray 400 (Fur)
      background: '#fdf2f8', // Pink 50 (Soft background)
      accent: '#f472b6', // Pink 400 (Nose/Ears)
      'text-main': '#374151',
      surface: '#FFFFFF',
      'primary-text': '#FFFFFF',
      'grid-stroke': '#e5e7eb',
    },
  },

  // --- Temas Escuros ---
  berry: {
    name: 'Berry',
    type: 'dark',
    colors: {
      primary: '#DB2777', // Pink/Magenta
      background: '#310B1E', // Dark Plum
      accent: '#FCD34D', // Yellow
      'text-main': '#FCE7F3', // Light Pink Text
      surface: '#500724', // Deep Red Surface
      'primary-text': '#FFFFFF',
      'grid-stroke': '#831843',
    },
  },
  noite: {
    name: 'Noite',
    type: 'dark',
    colors: {
      primary: '#84CC16', // Lime green
      background: '#111827', // gray-900
      accent: '#FFD700', // Gold
      'text-main': '#F9FAFB', // gray-50
      surface: '#1F2937', // gray-800
      'primary-text': '#111827',
      'grid-stroke': '#4B5563', // gray-600
    },
  }
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeName, setThemeName] = useState(() => {
    if (typeof window === 'undefined') return 'botanical';
    try {
      const savedTheme = window.localStorage.getItem('app-theme');
      // Verifica se o tema salvo realmente existe na lista de temas
      return savedTheme && Object.prototype.hasOwnProperty.call(themes, savedTheme) ? savedTheme : 'botanical';
    } catch (error) {
      return 'botanical';
    }
  });

  // Listener para sincronizar o tema se o usuário mudar em outra aba
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === 'app-theme' && e.newValue && themes[e.newValue]) {
            setThemeName(e.newValue);
        }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    const selectedTheme = themes[themeName];
    const root = window.document.documentElement;

    if (selectedTheme) {
        try {
            if (window.localStorage.getItem('app-theme') !== themeName) {
                window.localStorage.setItem('app-theme', themeName);
            }
        } catch (error) {
            console.error('Failed to save theme to localStorage', error);
        }

        // Aplica classe Dark Mode
        if (selectedTheme.type === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        
        // Aplica Variáveis de Cor CSS
        Object.entries(selectedTheme.colors).forEach(([key, value]) => {
            root.style.setProperty(`--color-${key}`, value);
        });

        // Injeta CSS Customizado do Tema (se houver) e LIMPA se não houver
        const customStyleId = 'theme-custom-css';
        let styleElement = document.getElementById(customStyleId);
        
        if (selectedTheme.customCss) {
            if (!styleElement) {
                styleElement = document.createElement('style');
                styleElement.id = customStyleId;
                document.head.appendChild(styleElement);
            }
            styleElement.textContent = selectedTheme.customCss;
        } else {
            // Remove o estilo se o novo tema não tiver CSS customizado
            if (styleElement) {
                styleElement.remove();
            }
            // CRÍTICO: Reseta estilos inline que podem ter sido alterados pelo CSS customizado anterior
            // Especificamente o font-size do html que o tema Candy altera
            root.style.removeProperty('font-size');
        }
    }
  }, [themeName]);

  const value = useMemo(() => ({
    theme: themes[themeName] || themes['botanical'], // Fallback de segurança
    setThemeName,
    themes
  }), [themeName]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
