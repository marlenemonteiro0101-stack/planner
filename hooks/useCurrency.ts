
import { useLocalization } from '../context/LocalizationContext';

export const useCurrency = () => {
  const { language, currency } = useLocalization();

  const formatCurrency = (value: number) => {
    try {
        return new Intl.NumberFormat(language, {
            style: 'currency',
            currency: currency,
        }).format(value);
    } catch (e) {
        console.error("Currency formatting failed:", e);
        return `${currency} ${value}`;
    }
  };
  
  return { formatCurrency };
};
