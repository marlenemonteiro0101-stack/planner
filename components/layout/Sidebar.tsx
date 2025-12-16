
import React from 'react';
import { Calendar, LayoutGrid, CalendarDays, CalendarCheck, BarChart3, Edit3, Sparkles, X, Sun, Cog, GitCompareArrows, ChevronLeft, ChevronRight, LogOut } from 'lucide-react';
import { useLocalization } from '../../context/LocalizationContext';
import { useUser } from '../../context/UserContext';

type View = 'annual' | 'monthly' | 'weekly' | 'daily' | 'dashboard' | 'content' | 'reflection' | 'settings' | 'comparison';

interface SidebarProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  selectedYear: number;
  setSelectedYear: (year: number) => void;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  text: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, text, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center w-full px-4 py-3 text-left rounded-lg transition-colors duration-200 ${
      isActive
        ? 'bg-primary text-primary-text shadow-md'
        : 'text-text-main/70 hover:bg-accent/20 hover:text-primary'
    }`}
  >
    {icon}
    <span className="ml-4 font-medium">{text}</span>
  </button>
);

const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView, isOpen, setIsOpen, selectedYear, setSelectedYear }) => {
  const { t } = useLocalization();
  const { logout, user } = useUser();

  const handleNavClick = (view: View) => {
    setCurrentView(view);
    if(window.innerWidth < 1024) {
      setIsOpen(false);
    }
  };

  const navItems = [
    { id: 'dashboard', icon: <BarChart3 size={20} />, text: t('sidebar.dashboard') },
    { id: 'annual', icon: <Calendar size={20} />, text: t('sidebar.annual') },
    { id: 'monthly', icon: <LayoutGrid size={20} />, text: t('sidebar.monthly') },
    { id: 'weekly', icon: <CalendarDays size={20} />, text: t('sidebar.weekly') },
    { id: 'daily', icon: <CalendarCheck size={20} />, text: t('sidebar.daily') },
  ];

  const extraSections = [
    { id: 'content', icon: <Edit3 size={20} />, text: t('sidebar.content') },
    { id: 'reflection', icon: <Sparkles size={20} />, text: t('sidebar.reflection') },
    { id: 'comparison', icon: <GitCompareArrows size={20} />, text: t('sidebar.comparison')},
    { id: 'settings', icon: <Cog size={20} />, text: t('sidebar.settings') },
  ];

  return (
    <>
        {/* Overlay para Mobile */}
        {isOpen && (
            <div 
                onClick={() => setIsOpen(false)} 
                className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
            ></div>
        )}

        {/* Sidebar Container */}
        <div className={`
            fixed lg:sticky top-0 h-screen z-50 
            bg-surface shadow-xl border-r border-gray-100 dark:border-gray-800
            transform transition-transform duration-300 ease-in-out 
            w-72 lg:w-64 flex-shrink-0 flex flex-col
            ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
        `}>
        <div className="p-4 flex-1 flex flex-col overflow-y-auto custom-scrollbar">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <Sun className="text-accent" size={28}/>
              <span className="font-serif text-2xl font-bold ml-2 text-primary tracking-tight">{t('sidebar.title')}</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="lg:hidden p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-text-main/70">
              <X size={24} />
            </button>
          </div>
            
          <div className="flex items-center justify-between px-4 py-2 bg-background rounded-lg mb-6 shadow-sm">
            <button onClick={() => setSelectedYear(selectedYear - 1)} className="p-1 rounded-full hover:bg-surface text-primary transition-colors"><ChevronLeft size={20} /></button>
            <span className="font-bold text-lg text-primary">{selectedYear}</span>
            <button onClick={() => setSelectedYear(selectedYear + 1)} className="p-1 rounded-full hover:bg-surface text-primary transition-colors"><ChevronRight size={20} /></button>
          </div>

          <nav className="flex-1 flex flex-col gap-6">
            <div>
              <p className="px-4 text-xs font-bold text-text-main/40 uppercase tracking-widest mb-3">{t('sidebar.planning')}</p>
              <ul className="space-y-1.5">
                {navItems.map((item) => (
                  <li key={item.id}>
                    <NavItem
                      icon={item.icon}
                      text={item.text}
                      isActive={currentView === item.id}
                      onClick={() => handleNavClick(item.id as View)}
                    />
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="px-4 text-xs font-bold text-text-main/40 uppercase tracking-widest mb-3">{t('sidebar.extras')}</p>
              <ul className="space-y-1.5">
                {extraSections.map((item) => (
                  <li key={item.id}>
                    <NavItem
                      icon={item.icon}
                      text={item.text}
                      isActive={currentView === item.id}
                      onClick={() => handleNavClick(item.id as View)}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        {/* User / Logout Section */}
        <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-surface space-y-3">
            <div className="flex items-center justify-between px-2">
                <div className="flex flex-col">
                     <span className="text-xs text-text-main/50 uppercase font-bold">{t('auth.welcomeBack')}</span>
                     <span className="text-sm font-semibold text-primary truncate max-w-[120px]">{user?.username}</span>
                </div>
            </div>
            <button 
                onClick={logout}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-text-main hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-colors duration-200"
            >
                <LogOut size={18} />
                <span className="font-medium text-sm">{t('auth.logout')}</span>
            </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
