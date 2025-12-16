
import React, { useState, useEffect, useMemo } from 'react';
import Card from '../ui/Card';
import { DollarSign, CheckCircle, X, Trash2, Edit2, ChevronLeft, ChevronRight, Save } from 'lucide-react';
import type { AppData } from '../../data/initialData';
import EditableChecklist from '../common/EditableChecklist';
import { useLocalization } from '../../context/LocalizationContext';
import MoneyInput from '../common/MoneyInput';

const timeSlots = [
  "05:00", "06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00", 
  "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", 
  "21:00", "22:00", "23:00", "00:00"
];

const eventColors = [
  "bg-blue-200 dark:bg-blue-900 dark:text-blue-200", 
  "bg-green-200 dark:bg-green-900 dark:text-green-200", 
  "bg-red-200 dark:bg-red-900 dark:text-red-200", 
  "bg-yellow-200 dark:bg-yellow-900 dark:text-yellow-200", 
  "bg-purple-200 dark:bg-purple-900 dark:text-purple-200", 
  "bg-pink-200 dark:bg-pink-900 dark:text-pink-200"
];

interface WeeklyViewProps {
  data: AppData['weekly'];
  onDataChange: (newData: AppData['weekly']) => void;
  year: number;
}

// Helper para formatar YYYY-MM-DD
const formatDateKey = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

// Helper para pegar o inicio da semana (Segunda-feira)
const getStartOfWeek = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(d.setDate(diff));
};

const WeeklyView: React.FC<WeeklyViewProps> = ({ data, onDataChange, year }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSlots, setSelectedSlots] = useState<{ dateKey: string; time: string }[]>([]);
  const [eventTitle, setEventTitle] = useState('');
  const [eventColor, setEventColor] = useState(eventColors[0]);
  const { t, currency, language } = useLocalization();

  // State para controlar a data atual da semana visualizada
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const now = new Date();
    // Se o ano atual corresponder ao ano selecionado, usa hoje, senão usa 1º de Jan do ano selecionado
    if (now.getFullYear() === year) return getStartOfWeek(now);
    return getStartOfWeek(new Date(year, 0, 1));
  });

  // Atualiza a semana se o ano mudar na sidebar
  useEffect(() => {
    const now = new Date();
    if (now.getFullYear() === year) {
        setCurrentWeekStart(getStartOfWeek(now));
    } else {
        setCurrentWeekStart(getStartOfWeek(new Date(year, 0, 1)));
    }
  }, [year]);

  const handleNavigateWeek = (direction: 'prev' | 'next') => {
      const newDate = new Date(currentWeekStart);
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
      setCurrentWeekStart(newDate);
  };

  // Gera os 7 dias da semana atual
  const weekDays = useMemo(() => {
      const days = [];
      for (let i = 0; i < 7; i++) {
          const d = new Date(currentWeekStart);
          d.setDate(d.getDate() + i);
          days.push(d);
      }
      return days;
  }, [currentWeekStart]);

  const weekRangeLabel = useMemo(() => {
      const start = weekDays[0];
      const end = weekDays[6];
      return `${start.toLocaleDateString(language, { day: 'numeric', month: 'short' })} - ${end.toLocaleDateString(language, { day: 'numeric', month: 'short' })}`;
  }, [weekDays, language]);

  const scheduleData = data.schedule || {};

  const handleSlotClick = (dateKey: string, time: string) => {
    setSelectedSlots(prev => {
      const exists = prev.some(s => s.dateKey === dateKey && s.time === time);
      if (exists) {
        return prev.filter(s => s.dateKey !== dateKey || s.time !== time);
      } else {
        return [...prev, { dateKey, time }];
      }
    });
  };

  const openModal = () => {
    if (selectedSlots.length === 0) return;

    // Pega dados do primeiro slot selecionado para preencher (edição)
    const { dateKey, time } = selectedSlots[0];
    const existingEvent = scheduleData[dateKey]?.[time];
    
    setEventTitle(existingEvent?.title || '');
    setEventColor(existingEvent?.color || eventColors[0]);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEventTitle('');
    setEventColor(eventColors[0]);
    setSelectedSlots([]);
  };

  const handleSaveEvent = () => {
    if (selectedSlots.length > 0 && eventTitle.trim()) {
      // Cria uma cópia profunda segura do schedule atual
      const newSchedule = JSON.parse(JSON.stringify(scheduleData)); 
      
      selectedSlots.forEach(({ dateKey, time }) => {
        if (!newSchedule[dateKey]) {
          newSchedule[dateKey] = {};
        }
        newSchedule[dateKey][time] = { title: eventTitle, color: eventColor };
      });

      // Atualiza o estado global chamando a função do pai
      onDataChange({ ...data, schedule: newSchedule });
      closeModal();
    }
  };

  const handleDeleteEvent = () => {
    if (selectedSlots.length > 0) {
      const newSchedule = JSON.parse(JSON.stringify(scheduleData));
      selectedSlots.forEach(({ dateKey, time }) => {
        if (newSchedule[dateKey]) {
           delete newSchedule[dateKey][time];
           // Limpa o objeto do dia se estiver vazio para manter o JSON limpo
           if (Object.keys(newSchedule[dateKey]).length === 0) {
               delete newSchedule[dateKey];
           }
        }
      });
      onDataChange({ ...data, schedule: newSchedule });
      closeModal();
    }
  };

  const clearSelection = () => {
    setSelectedSlots([]);
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <Card title={t('weeklyView.schedule.title')}>
             <div className="mb-4 flex flex-col sm:flex-row items-center justify-between gap-2">
                <div className="flex items-center space-x-2 w-full sm:w-auto justify-between sm:justify-start">
                     <button onClick={() => handleNavigateWeek('prev')} className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                        <ChevronLeft size={20} />
                     </button>
                     <span className="font-semibold text-lg capitalize min-w-[150px] text-center">{weekRangeLabel}</span>
                     <button onClick={() => handleNavigateWeek('next')} className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                        <ChevronRight size={20} />
                     </button>
                </div>
                <span className="text-xs sm:text-sm text-text-main/60">{t('weeklyView.selection.hint')}</span>
             </div>

            <div className="overflow-x-auto relative shadow-inner border border-gray-200 dark:border-gray-700 rounded-lg max-h-[600px] overflow-y-auto">
              {/* Grid: 8 colunas (1 hora + 7 dias) */}
              <div className="grid grid-cols-[80px_repeat(7,minmax(120px,1fr))] min-w-[920px]">
                
                {/* Cabeçalho */}
                <div className="sticky left-0 top-0 z-30 bg-surface border-r border-b border-gray-200 dark:border-gray-700 p-2"></div>
                {weekDays.map(day => (
                  <div key={day.toISOString()} className="sticky top-0 z-20 bg-surface border-b border-gray-200 dark:border-gray-700 text-center p-2 flex flex-col justify-center">
                      <span className="font-semibold capitalize text-sm">{day.toLocaleDateString(language, { weekday: 'short' })}</span>
                      <span className="text-xs text-text-main/60">{day.toLocaleDateString(language, { day: '2-digit', month: '2-digit' })}</span>
                  </div>
                ))}
                
                {/* Corpo do Calendário */}
                {timeSlots.map(time => (
                  <React.Fragment key={time}>
                    <div className="sticky left-0 z-10 bg-surface border-r border-b border-gray-200 dark:border-gray-700 p-2 text-right text-xs font-mono flex items-center justify-end text-text-main/70">
                        {time}
                    </div>
                    {weekDays.map(day => {
                      const dateKey = formatDateKey(day);
                      const event = scheduleData[dateKey]?.[time];
                      const isSelected = selectedSlots.some(s => s.dateKey === dateKey && s.time === time);
                      
                      return (
                        <div 
                          key={`${dateKey}-${time}`} 
                          className={`
                            relative p-1 min-h-[60px] cursor-pointer transition-colors border-b border-r border-gray-100 dark:border-gray-800
                            ${isSelected ? 'bg-primary/20 ring-2 ring-inset ring-primary z-0' : 'bg-background hover:bg-gray-50 dark:hover:bg-gray-800/50'}
                          `}
                          onClick={() => handleSlotClick(dateKey, time)}
                        >
                          {event && (
                             <div className={`w-full h-full ${event.color} rounded text-xs p-1 flex items-center justify-center text-gray-800 font-medium overflow-hidden text-center leading-tight shadow-sm`}>
                              {event.title}
                             </div>
                          )}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Painel de Ação Flutuante ou Fixo para Seleção */}
          <div className={`transition-all duration-300 ${selectedSlots.length > 0 ? 'opacity-100 translate-y-0' : 'opacity-50 translate-y-4 pointer-events-none'}`}>
             <Card title={t('weeklyView.selection.edit')} className="border-primary border-2">
                <div className="flex flex-col space-y-3">
                    <p className="font-semibold text-primary">{selectedSlots.length} {t('weeklyView.selection.count')}</p>
                    <button 
                        onClick={openModal}
                        className="w-full py-2 bg-primary text-primary-text rounded-md hover:bg-primary/90 flex items-center justify-center space-x-2 shadow-sm"
                        disabled={selectedSlots.length === 0}
                    >
                        <Edit2 size={18} />
                        <span>{t('weeklyView.selection.edit')}</span>
                    </button>
                     <button 
                        onClick={clearSelection}
                        className="w-full py-2 bg-surface border border-gray-300 dark:border-gray-600 text-text-main rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center space-x-2"
                        disabled={selectedSlots.length === 0}
                    >
                        <X size={18} />
                        <span>{t('weeklyView.selection.clear')}</span>
                    </button>
                </div>
             </Card>
          </div>

          <Card title={t('weeklyView.review.title')} icon={<DollarSign />}>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label htmlFor="weekly-expenses" className="text-sm">{t('weeklyView.review.expenses')}:</label>
                <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-text-main/70">{currency}</span>
                    <MoneyInput 
                        value={data.quickReview.expenses}
                        onChange={(val) => onDataChange({...data, quickReview: {...data.quickReview, expenses: val}})}
                        className="w-24 bg-background dark:bg-gray-700 rounded-md px-2 py-1 text-right focus:outline-none"
                    />
                </div>
              </div>
              <div className="flex justify-between items-center">
                <label htmlFor="weekly-investments" className="text-sm">{t('weeklyView.review.investments')}:</label>
                <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-text-main/70">{currency}</span>
                    <MoneyInput 
                        value={data.quickReview.investments}
                        onChange={(val) => onDataChange({...data, quickReview: {...data.quickReview, investments: val}})}
                        className="w-24 bg-background dark:bg-gray-700 rounded-md px-2 py-1 text-right focus:outline-none"
                    />
                </div>
              </div>
            </div>
          </Card>
          <Card title={t('weeklyView.miniGoals.title')} icon={<CheckCircle />}>
            <EditableChecklist 
              items={data.miniGoals}
              onItemsChange={(newGoals) => onDataChange({...data, miniGoals: newGoals})}
              placeholder={t('weeklyView.miniGoals.placeholder')}
            />
          </Card>
        </div>
      </div>
      
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface rounded-xl shadow-2xl p-6 w-full max-w-md animate-fade-in border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-serif text-xl text-primary font-bold">
                {t('weeklyView.modal.addTitle')}
              </h3>
              <button onClick={closeModal} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"><X size={24} className="text-gray-500" /></button>
            </div>
            
            <p className="text-sm text-text-main/70 mb-4 bg-primary/10 p-3 rounded-md border border-primary/20">
                <strong>{selectedSlots.length}</strong> {t('weeklyView.modal.selected')}
            </p>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="event-title" className="block text-sm font-medium text-text-main mb-1">{t('weeklyView.modal.fieldTitle')}</label>
                <input
                  id="event-title"
                  type="text"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  className="w-full bg-background border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm p-2.5 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  autoFocus
                />
              </div>
               <div>
                <label className="block text-sm font-medium text-text-main mb-2">{t('weeklyView.modal.fieldColor')}</label>
                <div className="flex flex-wrap gap-3">
                  {eventColors.map(color => (
                    <button 
                        key={color} 
                        onClick={() => setEventColor(color)} 
                        className={`w-10 h-10 rounded-full transition-transform hover:scale-110 shadow-sm ${color.split(' ')[0]} ${eventColor === color ? 'ring-2 ring-offset-2 ring-primary scale-110' : ''}`}
                    ></button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-between gap-4">
               <button onClick={handleDeleteEvent} className="px-4 py-2 bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300 rounded-lg hover:bg-red-100 flex items-center transition-colors text-sm font-medium">
                <Trash2 size={16} className="mr-2"/>
                {t('weeklyView.modal.delete')}
              </button>
              <button onClick={handleSaveEvent} className="px-6 py-2 bg-primary text-primary-text rounded-lg hover:bg-primary/90 shadow-md transition-colors font-medium flex-1 flex items-center justify-center">
                <Save size={16} className="mr-2" />
                {t('weeklyView.modal.save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default WeeklyView;
