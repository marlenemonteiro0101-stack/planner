
import React, { useEffect, useState } from 'react';
import Sidebar from './components/layout/Sidebar';
import AnnualView from './components/views/AnnualView';
import MonthlyView from './components/views/MonthlyView';
import WeeklyView from './components/views/WeeklyView';
import DailyView from './components/views/DailyView';
import FinancialDashboard from './components/sections/FinancialDashboard';
import ContentPlanner from './components/sections/ContentPlanner';
import ReflectionArea from './components/sections/ReflectionArea';
import SettingsView from './components/views/SettingsView';
import YearlyComparisonView from './components/views/YearlyComparisonView';
import LoginView from './components/auth/LoginView';
import { Menu } from 'lucide-react';
import { initialMultiYearData, AppData, getInitialDataForYear } from './data/initialData';
import { LocalizationProvider, useLocalization } from './context/LocalizationContext';
import { ThemeProvider } from './context/ThemeContext';
import { UserProvider, useUser } from './context/UserContext';

type View = 'annual' | 'monthly' | 'weekly' | 'daily' | 'dashboard' | 'content' | 'reflection' | 'settings' | 'comparison';

type MultiYearData = Record<number, AppData>;

const AppContent: React.FC = () => {
  const { user, isAuthenticated } = useUser();
  const [currentView, setCurrentView] = React.useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  
  const { t } = useLocalization();
  const [selectedYear, setSelectedYear] = React.useState<number>(new Date().getFullYear());

  // Initialize state based on the logged-in user
  const [multiYearData, setMultiYearData] = React.useState<MultiYearData>(initialMultiYearData);
  // Track which user's data is currently loaded to prevent overwriting during switching/loading
  const [loadedUsername, setLoadedUsername] = React.useState<string | null>(null);

  // PWA Install Prompt State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt' as any, handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt' as any, handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
    setDeferredPrompt(null);
  };

  // Load data when user changes
  useEffect(() => {
    if (user) {
        try {
            const userKey = `planner-data-${user.username}`;
            const savedData = localStorage.getItem(userKey);
            if (savedData) {
                setMultiYearData(JSON.parse(savedData));
            } else {
                setMultiYearData(initialMultiYearData);
            }
            // Mark data as loaded for this specific user
            setLoadedUsername(user.username);
        } catch (error) {
            console.error("Error loading user data:", error);
            setMultiYearData(initialMultiYearData);
            setLoadedUsername(user.username); // Allow saving even if load failed (start fresh)
        }
    } else {
        setLoadedUsername(null);
        setMultiYearData(initialMultiYearData);
    }
  }, [user]);
  
  // Persist data to localStorage whenever it changes, keyed by username
  useEffect(() => {
    // Only save if we have a user AND the loaded data matches the current user
    // This prevents saving empty initial state over existing data on mount
    if (user && loadedUsername === user.username) {
        try {
             const userKey = `planner-data-${user.username}`;
             localStorage.setItem(userKey, JSON.stringify(multiYearData));
        } catch (error) {
             console.error("Error saving data to localStorage:", error);
        }
    }
  }, [multiYearData, user, loadedUsername]);

  const currentYearData = multiYearData[selectedYear] || getInitialDataForYear();

  const handleDataChange = <K extends keyof AppData>(key: K, value: AppData[K]) => {
    setMultiYearData(prev => {
      const yearData = prev[selectedYear] || getInitialDataForYear();
      return {
        ...prev,
        [selectedYear]: {
          ...yearData,
          [key]: value,
        },
      };
    });
  };

  if (!isAuthenticated) {
      return <LoginView />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'annual':
        return <AnnualView data={currentYearData.annual} onDataChange={(newData) => handleDataChange('annual', newData)} year={selectedYear} />;
      case 'monthly':
        return <MonthlyView 
                  data={currentYearData.monthly} 
                  weeklyData={currentYearData.weekly}
                  onDataChange={(newData) => handleDataChange('monthly', newData)} 
                  year={selectedYear} 
               />;
      case 'weekly':
        return <WeeklyView 
                  data={currentYearData.weekly} 
                  onDataChange={(newData) => handleDataChange('weekly', newData)} 
                  year={selectedYear}
               />;
      case 'daily':
        return <DailyView 
                  data={currentYearData.daily} 
                  weeklyData={currentYearData.weekly}
                  onDataChange={(newData) => handleDataChange('daily', newData)}
                  onWeeklyDataChange={(newData) => handleDataChange('weekly', newData)}
                />;
      case 'dashboard':
        return <FinancialDashboard 
                    expensesData={currentYearData.monthlyExpenses} 
                    savingsData={currentYearData.dashboard.savingsData}
                    onExpensesChange={(newData) => handleDataChange('monthlyExpenses', newData)}
                    multiYearData={multiYearData}
               />;
      case 'content':
        return <ContentPlanner 
                 items={currentYearData.contentCalendar}
                 onItemsChange={(newData) => handleDataChange('contentCalendar', newData)}
               />;
      case 'reflection':
        return <ReflectionArea />;
      case 'settings':
        return <SettingsView installPrompt={deferredPrompt} onInstall={handleInstallClick} />;
      case 'comparison':
        return <YearlyComparisonView multiYearData={multiYearData} />;
      default:
        return <FinancialDashboard 
                    expensesData={currentYearData.monthlyExpenses}
                    savingsData={currentYearData.dashboard.savingsData}
                    onExpensesChange={(newData) => handleDataChange('monthlyExpenses', newData)}
                    multiYearData={multiYearData}
               />;
    }
  };

  const viewTitles: Record<View, string> = {
    annual: t('viewTitles.annual'),
    monthly: t('viewTitles.monthly'),
    weekly: t('viewTitles.weekly'),
    daily: t('viewTitles.daily'),
    dashboard: t('viewTitles.dashboard'),
    content: t('viewTitles.content'),
    reflection: t('viewTitles.reflection'),
    settings: t('viewTitles.settings'),
    comparison: t('viewTitles.comparison'),
  };

  return (
      <div className="bg-background min-h-screen font-sans text-text-main flex transition-colors duration-300">
        <Sidebar 
          currentView={currentView} 
          setCurrentView={setCurrentView} 
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
          selectedYear={selectedYear}
          setSelectedYear={setSelectedYear}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 transition-all duration-300">
          <div className="max-w-7xl mx-auto">
             <div className="flex items-center justify-between mb-6">
              <h1 className="font-serif text-3xl md:text-4xl text-primary animate-fade-in">
                {viewTitles[currentView]} {currentView.match(/annual|monthly|dashboard/) ? selectedYear : ''}
              </h1>
               <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden p-2 rounded-md text-primary bg-surface shadow-md border border-gray-100 dark:border-gray-700"
              >
                <Menu size={24} />
              </button>
            </div>
            <div className="bg-surface/80 backdrop-blur-sm rounded-2xl shadow-lg p-4 sm:p-6 animate-fade-in border border-gray-100 dark:border-gray-800">
              {renderView()}
            </div>
          </div>
        </main>
      </div>
  );
};


const App: React.FC = () => {
  return (
    <LocalizationProvider>
      <ThemeProvider>
        <UserProvider>
            <AppContent />
        </UserProvider>
      </ThemeProvider>
    </LocalizationProvider>
  );
}

export default App;
