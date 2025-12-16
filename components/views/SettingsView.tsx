
import React from 'react';
import Card from '../ui/Card';
import { Languages, Palette, Download } from 'lucide-react';
import { useLocalization } from '../../context/LocalizationContext';
import { useTheme } from '../../context/ThemeContext';

interface SettingsViewProps {
  installPrompt?: any;
  onInstall?: () => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ installPrompt, onInstall }) => {
  const { language, setLanguage, currency, setCurrency, country, setCountry, t } = useLocalization();
  const { theme, setThemeName, themes } = useTheme();

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {installPrompt && onInstall && (
        <Card title={t('sidebar.installApp')} icon={<Download />}>
           <div className="flex items-center justify-between">
              <p className="text-text-main/70 max-w-md text-sm">
                Instale este aplicativo no seu computador ou dispositivo móvel para acesso mais rápido e uma experiência melhor.
              </p>
              <button
                onClick={onInstall}
                className="flex items-center justify-center space-x-2 px-4 py-2 rounded-lg bg-accent text-white hover:bg-accent/90 transition-colors shadow-md flex-shrink-0 ml-4"
              >
                <Download size={18} />
                <span className="font-medium">{t('sidebar.installApp')}</span>
              </button>
           </div>
        </Card>
      )}

      <Card title={t('settingsView.localization.title')} icon={<Languages />}>
        <p className="mb-4 text-text-main/70">{t('settingsView.localization.description')}</p>
        <div className="space-y-4">
          <div>
            <label htmlFor="language-select" className="block text-sm font-medium text-text-main mb-1">
              {t('settingsView.localization.language')}
            </label>
            <select 
              id="language-select" 
              value={language} 
              onChange={(e) => setLanguage(e.target.value as any)} 
              className="w-full bg-background border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary"
            >
              <option value="pt">Português</option>
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="it">Italiano</option>
            </select>
          </div>
          <div>
            <label htmlFor="currency-select" className="block text-sm font-medium text-text-main mb-1">
              {t('settingsView.localization.currency')}
            </label>
            <select 
              id="currency-select" 
              value={currency} 
              onChange={(e) => setCurrency(e.target.value as any)} 
              className="w-full bg-background border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary"
            >
              <option value="EUR">Euro (EUR)</option>
              <option value="BRL">Real (BRL)</option>
              <option value="USD">Dollar (USD)</option>
              <option value="GBP">Pound Sterling (GBP)</option>
              <option value="JPY">Yen (JPY)</option>
              <option value="CHF">Swiss Franc (CHF)</option>
            </select>
          </div>
          <div>
            <label htmlFor="country-select" className="block text-sm font-medium text-text-main mb-1">
              {t('settingsView.localization.country')}
            </label>
            <select 
              id="country-select" 
              value={country} 
              onChange={(e) => setCountry(e.target.value as any)} 
              className="w-full bg-background border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary"
            >
              <option value="PT">{t('settingsView.localization.countries.pt')}</option>
              <option value="BR">{t('settingsView.localization.countries.br')}</option>
              <option value="US">{t('settingsView.localization.countries.us')}</option>
              <option value="FR">{t('settingsView.localization.countries.fr')}</option>
              <option value="DE">{t('settingsView.localization.countries.de')}</option>
              <option value="IT">{t('settingsView.localization.countries.it')}</option>
              <option value="UK">{t('settingsView.localization.countries.uk')}</option>
            </select>
          </div>
        </div>
      </Card>

      <Card title={t('settingsView.appearance.title')} icon={<Palette />}>
         <p className="mb-4 text-text-main/70">{t('settingsView.appearance.description')}</p>
         <div>
            <h4 className="block text-sm font-medium text-text-main mb-2">{t('settingsView.appearance.theme')}</h4>
            <div className="flex flex-wrap gap-4">
                {Object.entries(themes).map(([key, themeData]) => (
                <button
                    key={key}
                    onClick={() => setThemeName(key)}
                    className={`flex items-center space-x-3 p-3 rounded-lg border-2 transition-all ${
                    theme.name === themeData.name ? 'border-primary shadow-md' : 'border-gray-200 hover:border-gray-400'
                    }`}
                >
                    <div className="flex -space-x-2">
                        <div style={{ backgroundColor: themeData.colors.primary }} className="w-6 h-6 rounded-full border-2 border-surface"></div>
                        <div style={{ backgroundColor: themeData.colors.accent }} className="w-6 h-6 rounded-full border-2 border-surface"></div>
                        <div style={{ backgroundColor: themeData.colors['text-main'] }} className="w-6 h-6 rounded-full border-2 border-surface"></div>
                    </div>
                    <span>{t(`settingsView.appearance.themes.${key}`)}</span>
                </button>
                ))}
            </div>
         </div>
      </Card>
    </div>
  );
};

export default SettingsView;
