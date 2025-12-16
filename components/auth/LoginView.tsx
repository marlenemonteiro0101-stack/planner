
import React, { useState } from 'react';
import { useUser } from '../../context/UserContext';
import { useLocalization } from '../../context/LocalizationContext';
import { useTheme } from '../../context/ThemeContext';
import { User, Lock, ArrowRight, Sun } from 'lucide-react';

const LoginView: React.FC = () => {
  const { login } = useUser();
  const { t } = useLocalization();
  const { theme } = useTheme(); // To potentially use theme colors
  
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError(t('auth.errorFill'));
      return;
    }

    if (isRegistering) {
        // Simulating registration: check if key exists
        const existingData = localStorage.getItem(`planner-data-${username}`);
        if (existingData) {
            setError(t('auth.errorExists'));
            return;
        }
        // Proceed to login (which creates the session)
        login(username);
    } else {
        // Simulating login
        // In a real app we would check password hash. Here we just assume simple mock auth 
        // allowing access to the key associated with username.
        // For better UX in this "offline" mode, we act as if any password is correct if the user exists,
        // or just let them in to create the space.
        login(username);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4 transition-colors duration-300">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100 dark:border-gray-700 animate-fade-in">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
             <div className="p-3 bg-primary/10 rounded-full text-primary">
                <Sun size={40} />
             </div>
          </div>
          <h1 className="text-3xl font-serif font-bold text-primary mb-2">{t('auth.title')}</h1>
          <p className="text-text-main/60">{t('auth.subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-main ml-1">{t('auth.username')}</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                placeholder={t('auth.username')}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-text-main ml-1">{t('auth.password')}</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && (
            <div className="text-red-500 text-sm text-center bg-red-50 dark:bg-red-900/20 p-2 rounded-md border border-red-100 dark:border-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-primary text-white font-semibold py-3 rounded-lg hover:bg-primary/90 transition-colors shadow-lg shadow-primary/30 flex items-center justify-center group"
          >
            {isRegistering ? t('auth.registerButton') : t('auth.loginButton')}
            <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
                setIsRegistering(!isRegistering);
                setError('');
            }}
            className="text-sm text-text-main/70 hover:text-primary transition-colors underline decoration-dotted"
          >
            {isRegistering ? t('auth.switchLogin') : t('auth.switchRegister')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginView;
