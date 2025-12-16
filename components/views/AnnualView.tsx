
import React, { useState } from 'react';
import Card from '../ui/Card';
import { PiggyBank, Briefcase, TrendingUp, Trash2, Plus, Table2 } from 'lucide-react';
import EditableList from '../common/EditableList';
import type { AppData } from '../../data/initialData';
import { useLocalization } from '../../context/LocalizationContext';
import { useCurrency } from '../../hooks/useCurrency';
import { useCurrencyConverter } from '../../hooks/useCurrencyConverter';
import { holidays } from '../../data/holidays';
import MoneyInput from '../common/MoneyInput';

const MonthCalendar: React.FC<{ month: number, year: number }> = ({ month, year }) => {
  const { language, country, t } = useLocalization();
  const monthName = new Date(year, month, 1).toLocaleString(language, { month: 'long' });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDay }, (_, i) => i);
  
  const yearHolidays = holidays[country]?.[year] || [];
  
  const getHolidaysForDay = (day: number) => {
    return yearHolidays.filter(h => {
        const d = new Date(h.date);
        // Using UTC methods to match the YYYY-MM-DD format from holidays.ts
        return d.getUTCMonth() === month && d.getUTCDate() === day;
    });
  };

  const weekdays = [...Array(7).keys()].map(i => new Date(2023, 0, i + 1).toLocaleString(language, { weekday: 'narrow' }));

  return (
    <div className="p-2 bg-surface rounded-lg shadow-sm">
      <h4 className="text-center font-serif text-primary capitalize mb-2">{monthName}</h4>
      <div className="grid grid-cols-7 text-center text-xs text-text-main/60">
        {weekdays.map((day, index) => <div key={index}>{day}</div>)}
      </div>
      <div className="grid grid-cols-7 text-center text-sm mt-1">
        {blanks.map(b => <div key={`b-${b}`}></div>)}
        {days.map(day => {
            const dayHolidays = getHolidaysForDay(day);
            const isHoliday = dayHolidays.length > 0;
            
            return (
              <div 
                key={day} 
                onClick={() => {
                    if (isHoliday) {
                        const names = dayHolidays.map(h => h.name).join(` ${t('common.and')} `);
                        alert(`${day} de ${monthName}: ${names}`);
                    }
                }}
                title={isHoliday ? dayHolidays.map(h => h.name).join(', ') : undefined}
                className={`p-0.5 rounded transition-colors ${isHoliday ? 'text-accent font-bold cursor-pointer hover:bg-accent/20' : ''}`}
              >
                {day}
              </div>
            );
        })}
      </div>
    </div>
  );
};

interface AnnualViewProps {
  data: AppData['annual'];
  onDataChange: (newData: AppData['annual']) => void;
  year: number;
}

const AnnualView: React.FC<AnnualViewProps> = ({ data, onDataChange, year }) => {
  const months = Array.from({ length: 12 }, (_, i) => i);
  const { t, language } = useLocalization();
  const { formatCurrency } = useCurrency();
  const { convertFromBRL } = useCurrencyConverter();
  
  // State for new financial goal - amount is now stored as number (BRL)
  const [newGoal, setNewGoal] = useState<{ text: string, amount: number }>({ text: '', amount: 0 });

  const handleUpdateFinancialGoal = (index: number, field: 'text' | 'amount', value: string | number) => {
    const updatedGoals = [...data.financialGoals];
    if (field === 'amount') {
        updatedGoals[index].amount = value as number;
    } else {
        updatedGoals[index].text = value as string;
    }
    onDataChange({ ...data, financialGoals: updatedGoals });
  };

  const handleDeleteFinancialGoal = (index: number) => {
    const updatedGoals = data.financialGoals.filter((_, i) => i !== index);
    onDataChange({ ...data, financialGoals: updatedGoals });
  };

  const handleAddFinancialGoal = () => {
    // Allows adding with empty text (uses placeholder) and 0 amount
    const text = newGoal.text.trim() ? newGoal.text : t('annualView.financialPlaceholder');
    const newEntry = { id: Date.now().toString(), text, amount: newGoal.amount };
    onDataChange({ ...data, financialGoals: [...data.financialGoals, newEntry] });
    setNewGoal({ text: '', amount: 0 });
  };

  // Ensure monthlyStats exists (migration for old data)
  const monthlyStats = data.monthlyStats || Array(12).fill({ income: 0, expenses: 0, investments: 0 });

  const handleMonthlyStatChange = (monthIndex: number, field: 'income' | 'expenses' | 'investments', value: number) => {
      const newStats = [...monthlyStats];
      newStats[monthIndex] = { ...newStats[monthIndex], [field]: value };
      onDataChange({ ...data, monthlyStats: newStats });
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {months.map(month => <MonthCalendar key={month} month={month} year={year}/>)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title={t('annualView.financialGoals')} icon={<PiggyBank />}>
           <ul className="space-y-2 mb-4">
            {data.financialGoals.map((goal, index) => (
              <li key={goal.id || index} className="flex items-center group space-x-2">
                <input
                  type="text"
                  value={goal.text}
                  onChange={(e) => handleUpdateFinancialGoal(index, 'text', e.target.value)}
                  className="w-full bg-transparent focus:outline-none border-b border-transparent focus:border-accent transition min-w-[100px]"
                  placeholder={t('annualView.financialPlaceholder')}
                />
                <MoneyInput
                   value={goal.amount}
                   onChange={(val) => handleUpdateFinancialGoal(index, 'amount', val)}
                   placeholder="0.00"
                   className="w-28 text-right bg-transparent focus:outline-none border-b border-transparent focus:border-accent transition font-mono text-sm"
                />
                <button
                  onClick={() => handleDeleteFinancialGoal(index)}
                  className="ml-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex items-center mt-2 border-t pt-2 dark:border-gray-700">
             <input
              type="text"
              value={newGoal.text}
              onChange={(e) => setNewGoal({ ...newGoal, text: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && handleAddFinancialGoal()}
              placeholder={t('annualView.financialPlaceholder')}
              className="w-full bg-background rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/50 mr-2"
            />
             <MoneyInput
              value={newGoal.amount}
              onChange={(val) => setNewGoal({ ...newGoal, amount: val })}
              onKeyDown={(e) => e.key === 'Enter' && handleAddFinancialGoal()}
              placeholder="0.00"
              className="w-24 bg-background rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/50 text-right"
            />
            <button
              onClick={handleAddFinancialGoal}
              className="ml-2 p-2 bg-primary text-primary-text rounded-full hover:bg-primary/90 transition"
            >
              <Plus size={16} />
            </button>
          </div>
        </Card>
        
        <Card title={t('annualView.personalGoals')} icon={<Briefcase />}>
          <EditableList
            items={data.personalGoals}
            onItemsChange={(newGoals) => onDataChange({ ...data, personalGoals: newGoals })}
            placeholder={t('annualView.personalPlaceholder')}
          />
        </Card>
      </div>

      <Card title={t('annualView.monthlyRecord')} icon={<Table2 />}>
        <p className="mb-4 text-sm text-text-main/70">{t('annualView.monthlyRecordDescription')}</p>
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                  <th className="p-3 font-semibold text-sm">{t('annualView.tableMonth')}</th>
                  <th className="p-3 font-semibold text-sm text-right text-green-700 dark:text-green-400">{t('monthlyView.entries')}</th>
                  <th className="p-3 font-semibold text-sm text-right text-red-700 dark:text-red-400">{t('monthlyView.exits')}</th>
                  <th className="p-3 font-semibold text-sm text-right text-blue-700 dark:text-blue-400">{t('monthlyView.investments')}</th>
                </tr>
              </thead>
              <tbody>
                {monthlyStats.map((stat, index) => (
                    <tr key={index} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                        <td className="p-3 font-medium text-sm">
                            {new Date(year, index, 1).toLocaleString(language, { month: 'long' })}
                        </td>
                        <td className="p-2">
                             <MoneyInput
                                value={stat.income}
                                onChange={(val) => handleMonthlyStatChange(index, 'income', val)}
                                className="w-full text-right bg-transparent border-b border-transparent focus:border-green-500 focus:outline-none py-1 text-sm font-mono text-green-700 dark:text-green-400"
                            />
                        </td>
                        <td className="p-2">
                             <MoneyInput
                                value={stat.expenses}
                                onChange={(val) => handleMonthlyStatChange(index, 'expenses', val)}
                                className="w-full text-right bg-transparent border-b border-transparent focus:border-red-500 focus:outline-none py-1 text-sm font-mono text-red-700 dark:text-red-400"
                            />
                        </td>
                        <td className="p-2">
                             <MoneyInput
                                value={stat.investments}
                                onChange={(val) => handleMonthlyStatChange(index, 'investments', val)}
                                className="w-full text-right bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none py-1 text-sm font-mono text-blue-700 dark:text-blue-400"
                            />
                        </td>
                    </tr>
                ))}
                {/* Total Row */}
                 <tr className="bg-gray-100 dark:bg-gray-800 font-bold border-t-2 border-gray-300 dark:border-gray-600">
                    <td className="p-3">{t('common.total')}</td>
                    <td className="p-3 text-right text-green-700 dark:text-green-400">
                        {formatCurrency(convertFromBRL(monthlyStats.reduce((acc, curr) => acc + (curr.income || 0), 0)))}
                    </td>
                    <td className="p-3 text-right text-red-700 dark:text-red-400">
                        {formatCurrency(convertFromBRL(monthlyStats.reduce((acc, curr) => acc + (curr.expenses || 0), 0)))}
                    </td>
                    <td className="p-3 text-right text-blue-700 dark:text-blue-400">
                        {formatCurrency(convertFromBRL(monthlyStats.reduce((acc, curr) => acc + (curr.investments || 0), 0)))}
                    </td>
                </tr>
              </tbody>
            </table>
        </div>
      </Card>

      <Card title={t('annualView.investmentMap')} icon={<TrendingUp />}>
        <p className="mb-4 text-sm text-text-main/70">{t('annualView.investmentMapDescription')}</p>
        <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[400px]">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="p-2 font-semibold">{t('annualView.tableMonth')}</th>
                  <th className="p-2 font-semibold">{t('annualView.tablePlanned')}</th>
                  <th className="p-2 font-semibold">{t('annualView.tableFocus')}</th>
                </tr>
              </thead>
              <tbody>
                {data.investmentPlan.map((plan, index) => (
                    <tr key={index} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="p-2">{new Date(year, index, 1).toLocaleString(language, { month: 'long' })}</td>
                        <td className="p-2">{formatCurrency(convertFromBRL(plan.amount))}</td>
                        <td className="p-2">{plan.focus}</td>
                    </tr>
                ))}
                 <tr >
                  <td className="p-2">...</td>
                  <td className="p-2">...</td>
                  <td className="p-2">...</td>
                </tr>
              </tbody>
            </table>
        </div>
      </Card>
    </div>
  );
};

export default AnnualView;
