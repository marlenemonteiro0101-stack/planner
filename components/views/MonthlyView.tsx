
import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import { ArrowDownCircle, ArrowUpCircle, CheckSquare, Edit, DollarSign, TrendingUp, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import type { AppData } from '../../data/initialData';
import EditableList from '../common/EditableList';
import { useLocalization } from '../../context/LocalizationContext';
import { useCurrencyConverter } from '../../hooks/useCurrencyConverter';
import { holidays } from '../../data/holidays';
import MoneyInput from '../common/MoneyInput';

interface MonthlyCalendarProps {
    month: number;
    year: number;
    weeklySchedule?: AppData['weekly']['schedule'];
}

// Helper para formatar YYYY-MM-DD (deve ser consistente com WeeklyView)
const formatDateKey = (year: number, month: number, day: number) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
};

const MonthlyCalendar: React.FC<MonthlyCalendarProps> = ({ month, year, weeklySchedule }) => {
  const { language, country, t } = useLocalization();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDay }, (_, i) => i);

  const weekdays = [...Array(7).keys()].map(i => new Date(2023, 0, i + 1).toLocaleString(language, { weekday: 'short' }));

  const yearHolidays = holidays[country]?.[year] || [];
  const monthHolidays = yearHolidays
      .filter(h => new Date(h.date).getUTCMonth() === month)
      .map(h => ({ day: new Date(h.date).getUTCDate(), name: h.name }));

  // Garante que o schedule exista para evitar erros de leitura
  const safeSchedule = weeklySchedule || {};

  return (
    <div className="bg-surface p-2 sm:p-4 rounded-lg shadow-inner h-full border border-gray-100 dark:border-gray-700">
      <div className="grid grid-cols-7 text-center text-[10px] sm:text-xs text-text-main/60 font-semibold border-b pb-2 mb-2">
        {weekdays.map((day, index) => <div key={index} className="truncate">{day}</div>)}
      </div>
      <div className="grid grid-cols-7 grid-rows-5 gap-1 text-sm">
        {blanks.map(b => <div key={`b-${b}`}></div>)}
        {days.map(day => {
            const currentDayHolidays = monthHolidays.filter(e => e.day === day);
            
            // Lógica para pegar eventos da Agenda (agora por data específica e segura)
            const dateKey = formatDateKey(year, month, day);
            
            // Cast explicitly to Record to avoid inference issues
            const dailyEventsObj = (safeSchedule[dateKey] || {}) as Record<string, { title: string; color: string }>;
            
            // Converte o objeto de eventos em array e ordena por horário
            const dailyEvents = Object.entries(dailyEventsObj)
                .map(([time, event]) => ({ time, ...event }))
                .sort((a, b) => a.time.localeCompare(b.time));

            const hasEvents = dailyEvents.length > 0;

            return (
              <div 
                key={day} 
                onClick={() => {
                    let message = '';
                    if (currentDayHolidays.length > 0) {
                        message += `${t('common.holidays')}: ${currentDayHolidays.map(e => e.name).join(', ')}\n`;
                    }
                    if (hasEvents) {
                        message += `\n${t('common.schedule')} (${dateKey}):\n${dailyEvents.map(e => `${e.time} - ${e.title}`).join('\n')}`;
                    }
                    if (message) alert(message);
                }}
                className={`
                    border border-gray-100 dark:border-gray-700 rounded p-0.5 sm:p-1 
                    min-h-[5rem] sm:min-h-[6rem] 
                    flex flex-col transition-colors overflow-hidden group 
                    ${currentDayHolidays.length > 0 || hasEvents ? 'cursor-pointer hover:bg-accent/5' : ''}
                `}
              >
                <span className={`font-medium text-xs mb-0.5 flex justify-between ${currentDayHolidays.length > 0 ? 'text-accent' : ''}`}>
                    {day}
                    {hasEvents && <span className="text-[8px] opacity-50 block sm:hidden">●</span>}
                </span>
                
                {/* Holidays */}
                {currentDayHolidays.map(e => (
                  <div key={e.name} className="text-[9px] sm:text-[10px] mb-0.5 bg-accent/20 text-accent-darker dark:text-accent rounded px-1 truncate leading-tight" title={e.name}>
                    {e.name}
                  </div>
                ))}

                {/* Weekly Schedule Events - Agora com scroll se houver muitos */}
                <div className="flex-1 flex flex-col gap-0.5 mt-0.5 overflow-hidden">
                    {dailyEvents.slice(0, 3).map((event, idx) => (
                        <div key={idx} className={`text-[8px] sm:text-[9px] px-1 rounded truncate flex items-center ${event.color} bg-opacity-40 dark:bg-opacity-40 text-gray-800 dark:text-gray-100`} title={`${event.time} - ${event.title}`}>
                            <span className="opacity-70 mr-1 hidden sm:inline text-[7px]">{event.time}</span>
                            <span className="truncate font-medium">{event.title}</span>
                        </div>
                    ))}
                    {dailyEvents.length > 3 && (
                        <div className="text-[8px] sm:text-[9px] text-text-main/50 pl-1">
                            +{dailyEvents.length - 3} {t('common.more')}
                        </div>
                    )}
                </div>
              </div>
            );
        })}
      </div>
    </div>
  );
};

interface MonthlyViewProps {
  data: AppData['monthly'];
  weeklyData: AppData['weekly']; 
  onDataChange: (newData: AppData['monthly']) => void;
  year: number;
}

const MonthlyView: React.FC<MonthlyViewProps> = ({ data, weeklyData, onDataChange, year }) => {
  const { t, language, currency } = useLocalization();
  const { convertFromBRL, convertToBRL } = useCurrencyConverter();
  
  // State to manage calendar navigation independently of the global selected year
  // Initialize with the current real-world month relative to the selected year
  const [displayDate, setDisplayDate] = useState(new Date(year, new Date().getMonth(), 1));

  // If the user changes the year in the sidebar, reset the calendar to that year
  useEffect(() => {
    setDisplayDate(new Date(year, new Date().getMonth(), 1));
  }, [year]);

  const handleNavigateMonth = (direction: 'prev' | 'next') => {
    setDisplayDate(prev => {
        const newDate = new Date(prev);
        newDate.setMonth(prev.getMonth() + (direction === 'next' ? 1 : -1));
        return newDate;
    });
  };

  const displayMonthName = displayDate.toLocaleString(language, { month: 'long', year: 'numeric' });
  const displayMonthIndex = displayDate.getMonth();
  const displayYearValue = displayDate.getFullYear();

  // handleFinancialChange agora recebe o valor numérico em BRL diretamente do MoneyInput
  const handleFinancialChange = (field: keyof typeof data.financialSummary, value: number) => {
    onDataChange({
      ...data,
      financialSummary: {
        ...data.financialSummary,
        [field]: value
      }
    });
  };

  const handleChecklistToggle = (index: number) => {
    const updatedChecklist = [...data.checklist];
    updatedChecklist[index].checked = !updatedChecklist[index].checked;
    onDataChange({ ...data, checklist: updatedChecklist });
  };
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <Card title={t('monthlyView.calendarTitle').replace(' de', '')}> 
            {/* Custom Navigation Header inside the Card */}
            <div className="flex items-center justify-between mb-4 px-2">
                <button 
                    onClick={() => handleNavigateMonth('prev')}
                    className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-primary border border-gray-200 dark:border-gray-700"
                >
                    <ChevronLeft size={20} />
                </button>
                <h3 className="text-lg sm:text-xl font-serif text-primary capitalize font-medium text-center">
                    {displayMonthName}
                </h3>
                <button 
                    onClick={() => handleNavigateMonth('next')}
                    className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-primary border border-gray-200 dark:border-gray-700"
                >
                    <ChevronRight size={20} />
                </button>
            </div>
            <MonthlyCalendar 
                month={displayMonthIndex} 
                year={displayYearValue} 
                weeklySchedule={weeklyData.schedule} 
            />
        </Card>
      </div>

      <div className="space-y-6">
        <Card title={t('monthlyView.summaryTitle')} icon={<DollarSign />}>
          <div className="space-y-3">
            {/* Entradas */}
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg dark:bg-green-900/20 border border-green-100 dark:border-green-800">
              <label htmlFor="entries" className="flex items-center text-green-700 dark:text-green-300 font-medium text-sm sm:text-base">
                <ArrowUpCircle size={20} className="mr-2"/>
                <span>{t('monthlyView.entries')}</span>
              </label>
              <div className="flex items-center space-x-2">
                 <span className="text-xs font-bold text-green-600 dark:text-green-400 opacity-70">{currency}</span>
                 <MoneyInput 
                    value={data.financialSummary.entries}
                    onChange={(val) => handleFinancialChange('entries', val)}
                    className="font-bold text-lg text-green-700 dark:text-green-300 bg-transparent w-24 sm:w-28 text-right focus:outline-none placeholder-green-700/30"
                 />
              </div>
            </div>

            {/* Saídas */}
            <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg dark:bg-red-900/20 border border-red-100 dark:border-red-800">
              <label htmlFor="exits" className="flex items-center text-red-700 dark:text-red-300 font-medium text-sm sm:text-base">
                <ArrowDownCircle size={20} className="mr-2"/>
                <span>{t('monthlyView.exits')}</span>
              </label>
              <div className="flex items-center space-x-2">
                 <span className="text-xs font-bold text-red-600 dark:text-red-400 opacity-70">{currency}</span>
                 <MoneyInput 
                    value={data.financialSummary.exits}
                    onChange={(val) => handleFinancialChange('exits', val)}
                    className="font-bold text-lg text-red-700 dark:text-red-300 bg-transparent w-24 sm:w-28 text-right focus:outline-none placeholder-red-700/30"
                 />
              </div>
            </div>

             {/* Investimentos */}
             <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800">
              <label htmlFor="investments" className="flex items-center text-blue-700 dark:text-blue-300 font-medium text-sm sm:text-base">
                <TrendingUp size={20} className="mr-2"/>
                <span>{t('monthlyView.investments')}</span>
              </label>
              <div className="flex items-center space-x-2">
                 <span className="text-xs font-bold text-blue-600 dark:text-blue-400 opacity-70">{currency}</span>
                 <MoneyInput 
                    value={data.financialSummary.investments}
                    onChange={(val) => handleFinancialChange('investments', val)}
                    className="font-bold text-lg text-blue-700 dark:text-blue-300 bg-transparent w-24 sm:w-28 text-right focus:outline-none placeholder-blue-700/30"
                 />
              </div>
            </div>

          </div>
        </Card>
        
        <Card title={t('monthlyView.checklistTitle')} icon={<CheckSquare />}>
          <ul className="space-y-2">
            {data.checklist.map((item, index) => (
              <li key={index} className="flex items-center">
                <input 
                  type="checkbox" 
                  className="mr-2 accent-primary h-5 w-5" 
                  checked={item.checked}
                  onChange={() => handleChecklistToggle(index)}
                /> 
                <span className={item.checked ? 'line-through text-text-main/50' : ''}>{item.text}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title={t('monthlyView.contentTitle')} icon={<Edit />}>
           <EditableList
            items={data.contentPlan}
            onItemsChange={(newPlan) => onDataChange({ ...data, contentPlan: newPlan })}
            placeholder={t('monthlyView.contentPlaceholder')}
          />
        </Card>
      </div>
    </div>
  );
};

export default MonthlyView;
