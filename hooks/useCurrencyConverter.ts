
import { useLocalization } from '../context/LocalizationContext';

// Taxas aproximadas baseadas em BRL (Base do sistema antigo)
// 1 USD = 5.00 BRL
// 1 EUR = 5.50 BRL
// 1 GBP = 6.40 BRL
// 1 CHF = 5.70 BRL
// 1 JPY = 0.033 BRL

const BRL_TO_USD_RATE = 1 / 5.0;
const BRL_TO_EUR_RATE = 1 / 5.5;
const BRL_TO_GBP_RATE = 1 / 6.4;
const BRL_TO_CHF_RATE = 1 / 5.7;
const BRL_TO_JPY_RATE = 1 / 0.033;

export const useCurrencyConverter = () => {
    const { currency } = useLocalization();

    const convertFromBRL = (valueInBRL: number): number => {
        if (currency === 'USD') return valueInBRL * BRL_TO_USD_RATE;
        if (currency === 'EUR') return valueInBRL * BRL_TO_EUR_RATE;
        if (currency === 'GBP') return valueInBRL * BRL_TO_GBP_RATE;
        if (currency === 'CHF') return valueInBRL * BRL_TO_CHF_RATE;
        if (currency === 'JPY') return valueInBRL * BRL_TO_JPY_RATE;
        return valueInBRL; // It's already in BRL
    };

    const convertToBRL = (valueInCurrentCurrency: number): number => {
        if (currency === 'USD') return valueInCurrentCurrency / BRL_TO_USD_RATE;
        if (currency === 'EUR') return valueInCurrentCurrency / BRL_TO_EUR_RATE;
        if (currency === 'GBP') return valueInCurrentCurrency / BRL_TO_GBP_RATE;
        if (currency === 'CHF') return valueInCurrentCurrency / BRL_TO_CHF_RATE;
        if (currency === 'JPY') return valueInCurrentCurrency / BRL_TO_JPY_RATE;
        return valueInCurrentCurrency; // It's already in BRL
    };

    return { convertFromBRL, convertToBRL };
};
