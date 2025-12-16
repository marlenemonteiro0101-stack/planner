
import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import Card from '../ui/Card';
import { TrendingUp, Banknote, Trash2, Plus, PieChart as PieIcon, BarChart as BarIcon, Calendar, CalendarDays } from 'lucide-react';
import { useLocalization } from '../../context/LocalizationContext';
import { useCurrency } from '../../hooks/useCurrency';
import { useTheme } from '../../context/ThemeContext';
import { useCurrencyConverter } from '../../hooks/useCurrencyConverter';
import { AppData } from '../../data/initialData';
import MoneyInput from '../common/MoneyInput';

interface FinancialDashboardProps {
    expensesData: AppData['monthlyExpenses'];
    savingsData: AppData['dashboard']['savingsData'];
    onExpensesChange: (newData: AppData['monthlyExpenses']) => void;
    multiYearData?: Record<number, AppData>;
}

const FinancialDashboard: React.FC<FinancialDashboardProps> = ({ expensesData, savingsData, onExpensesChange, multiYearData }) => {
  const { t } = useLocalization();
  const { formatCurrency } = useCurrency();
  const { theme } = useTheme();
  const { convertFromBRL } = useCurrencyConverter();
  const [chartType, setChartType] = useState<'bar' | 'pie'>('pie');
  const [evolutionView, setEvolutionView] = useState<'monthly' | 'annual'>('monthly');

  const handleUpdateExpenseName = (index: number, newName: string) => {
    const updatedData = expensesData.map((item, i) => {
        if (i === index) return { ...item, name: newName };
        return item;
    });
    onExpensesChange(updatedData);
  };

  const handleUpdateExpenseValue = (index: number, newValueBRL: number) => {
     const updatedData = expensesData.map((item, i) => {
        if (i === index) return { ...item, value: newValueBRL };
        return item;
    });
    onExpensesChange(updatedData);
  }

  const handleAddExpenseRow = () => {
    onExpensesChange([...expensesData, { name: t('dashboard.newCategory'), value: 0 }]);
  };

  const handleDeleteExpense = (index: number) => {
    onExpensesChange(expensesData.filter((_, i) => i !== index));
  };

  // Generate colors based on theme but with variety
  const COLORS = [
    theme.colors.primary,
    theme.colors.accent,
    '#FF8042', // Orange
    '#0088FE', // Blue
    '#00C49F', // Teal
    '#FFBB28', // Yellow
    '#FF6B6B', // Red
    '#8884d8'  // Purple
  ];

  // Calculate annual data based on multiYearData (Last month of each year)
  const annualEvolutionData = useMemo(() => {
    if (!multiYearData) return [];
    
    return Object.keys(multiYearData)
      .map(Number)
      .sort((a, b) => a - b)
      .map(year => {
        const yearData = multiYearData[year];
        const yearSavings = yearData.dashboard.savingsData;
        // Take the last available month's data as the "year end" value
        const lastEntry = yearSavings.length > 0 ? yearSavings[yearSavings.length - 1] : { poupança: 0, investimentos: 0 };
        
        return {
          name: year.toString(),
          poupança: lastEntry.poupança,
          investimentos: lastEntry.investimentos
        };
      });
  }, [multiYearData]);

  // Calculate continuous monthly data across all years
  const monthlyEvolutionData = useMemo(() => {
      if (!multiYearData) return savingsData;

      const years = Object.keys(multiYearData).map(Number).sort((a, b) => a - b);
      let combined: any[] = [];
      
      years.forEach(year => {
          const yearData = multiYearData[year];
          const yearSavings = yearData.dashboard.savingsData.map(d => ({
              ...d,
              name: `${d.name.substring(0, 3)}/${year.toString().slice(2)}`, // Format: Jan/24
              originalName: d.name,
              year: year
          }));
          combined = [...combined, ...yearSavings];
      });
      
      // If combined is empty (no data), fallback to savingsData
      return combined.length > 0 ? combined : savingsData;
  }, [multiYearData, savingsData]);

  const currentGraphData = evolutionView === 'monthly' ? monthlyEvolutionData : annualEvolutionData;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title={t('dashboard.expenseDistribution')} icon={<Banknote />}>
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {expensesData.map((expense, index) => (
                    <div key={index} className="flex flex-col sm:flex-row items-start sm:items-center group space-y-2 sm:space-y-0 sm:space-x-2 animate-fade-in border-b border-gray-100 dark:border-gray-800 pb-2 sm:border-0 sm:pb-0">
                        <div className="flex items-center w-full sm:w-auto flex-1">
                             <div className="w-3 h-3 rounded-full flex-shrink-0 mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                             <input 
                                type="text" 
                                value={expense.name}
                                onChange={(e) => handleUpdateExpenseName(index, e.target.value)}
                                placeholder={t('dashboard.category')}
                                className="w-full bg-transparent border-b border-gray-200 dark:border-gray-700 focus:border-primary px-2 py-1 focus:outline-none transition-colors"
                            />
                        </div>
                        
                        <div className="flex items-center w-full sm:w-auto gap-2">
                             <div className="relative flex-1 sm:w-28">
                                <MoneyInput 
                                    value={expense.value}
                                    onChange={(val) => handleUpdateExpenseValue(index, val)}
                                    placeholder="0.00"
                                    className="w-full text-right bg-transparent border-b border-gray-200 dark:border-gray-700 focus:border-primary px-2 py-1 focus:outline-none transition-colors font-mono"
                                />
                            </div>
                            <button 
                                onClick={() => handleDeleteExpense(index)} 
                                className="p-2 text-gray-400 hover:text-red-500 sm:opacity-0 group-hover:opacity-100 transition-opacity rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                                title={t('weeklyView.modal.delete')}
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                ))}
                
                <button 
                    onClick={handleAddExpenseRow} 
                    className="w-full mt-4 py-2 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg text-text-main/60 hover:text-primary hover:border-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2"
                >
                    <Plus size={18} />
                    <span>{t('dashboard.addCategory')}</span>
                </button>
            </div>
        </Card>
        
        <Card title="">
             <div className="flex justify-end mb-4 space-x-2">
                <button 
                    onClick={() => setChartType('pie')}
                    className={`p-2 rounded-md transition-colors ${chartType === 'pie' ? 'bg-primary text-primary-text' : 'bg-surface hover:bg-gray-100 dark:hover:bg-gray-800 text-text-main'}`}
                    title="Gráfico de Pizza"
                >
                    <PieIcon size={20} />
                </button>
                <button 
                    onClick={() => setChartType('bar')}
                    className={`p-2 rounded-md transition-colors ${chartType === 'bar' ? 'bg-primary text-primary-text' : 'bg-surface hover:bg-gray-100 dark:hover:bg-gray-800 text-text-main'}`}
                    title="Gráfico de Barras"
                >
                    <BarIcon size={20} />
                </button>
            </div>

            <div style={{ width: '100%', height: 400 }}>
              <ResponsiveContainer>
                {chartType === 'pie' ? (
                     <PieChart>
                        <Pie
                            data={expensesData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            fill={theme.colors.primary}
                            label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                            labelLine={false}
                        >
                            {expensesData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip 
                            formatter={(value: number) => formatCurrency(convertFromBRL(value))}
                            contentStyle={{ backgroundColor: theme.colors.surface, border: '1px solid #ccc', borderRadius: '8px', color: theme.colors['text-main'] }}
                            itemStyle={{ color: theme.colors['text-main'] }}
                        />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                    </PieChart>
                ) : (
                    <BarChart data={expensesData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={theme.colors['grid-stroke']} />
                        <XAxis type="number" tickFormatter={(tick) => formatCurrency(convertFromBRL(tick))} stroke={theme.colors['text-main']} />
                        <YAxis type="category" dataKey="name" width={80} stroke={theme.colors['text-main']} />
                        <Tooltip
                            formatter={(value: number) => formatCurrency(convertFromBRL(value))}
                            cursor={{fill: `${theme.colors.primary}30`}}
                            contentStyle={{ backgroundColor: theme.colors.surface, border: '1px solid #ccc', borderRadius: '8px', color: theme.colors['text-main'] }}
                             itemStyle={{ color: theme.colors['text-main'] }}
                        />
                        <Bar dataKey="value" name={t('dashboard.amount')} fill={theme.colors.primary} barSize={30} radius={[0, 4, 4, 0]}>
                             {expensesData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                )}
              </ResponsiveContainer>
            </div>
        </Card>
      </div>

      <Card title={t('dashboard.patrimonyEvolution')} icon={<TrendingUp />}>
        <div className="flex justify-end mb-2">
           <div className="inline-flex bg-surface border border-gray-200 dark:border-gray-700 rounded-lg p-1">
              <button
                onClick={() => setEvolutionView('monthly')}
                className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  evolutionView === 'monthly' 
                    ? 'bg-primary text-primary-text shadow-sm' 
                    : 'text-text-main hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <CalendarDays size={16} className="mr-2" />
                <span className="hidden sm:inline">{t('sidebar.monthly')}</span>
                <span className="sm:hidden">Mês</span>
              </button>
              <button
                onClick={() => setEvolutionView('annual')}
                className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  evolutionView === 'annual' 
                    ? 'bg-primary text-primary-text shadow-sm' 
                    : 'text-text-main hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <Calendar size={16} className="mr-2" />
                <span className="hidden sm:inline">{t('sidebar.annual')}</span>
                <span className="sm:hidden">Ano</span>
              </button>
           </div>
        </div>

        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <LineChart data={currentGraphData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme.colors['grid-stroke']} />
              <XAxis 
                dataKey="name" 
                stroke={theme.colors['text-main']} 
                tick={{fontSize: 10}}
                interval={evolutionView === 'monthly' && currentGraphData.length > 12 ? 2 : 0} 
              />
              <YAxis tickFormatter={(tick) => formatCurrency(convertFromBRL(tick))} stroke={theme.colors['text-main']} width={60} tick={{fontSize: 10}} />
              <Tooltip
                formatter={(value: number) => formatCurrency(convertFromBRL(value))}
                contentStyle={{ backgroundColor: theme.colors.surface, border: '1px solid #ccc', borderRadius: '8px', color: theme.colors['text-main'] }}
                itemStyle={{ color: theme.colors['text-main'] }}
              />
              <Legend wrapperStyle={{fontSize: '12px'}}/>
              <Line type="monotone" dataKey="poupança" name={t('dashboard.savings')} stroke={theme.colors.primary} strokeWidth={2} activeDot={{ r: 6 }} dot={{r: 2}} />
              <Line type="monotone" dataKey="investimentos" name={t('dashboard.investments')} stroke={theme.colors.accent} strokeWidth={2} dot={{r: 2}} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};

export default FinancialDashboard;
