
import React, { useState } from 'react';
import Card from '../ui/Card';
import { Award, Sun, Moon, Heart, TrendingDown, TrendingUp, Trash2, ListChecks, CheckCircle } from 'lucide-react';
import type { AppData } from '../../data/initialData';
import { useCurrency } from '../../hooks/useCurrency';
import { useLocalization } from '../../context/LocalizationContext';
import { useCurrencyConverter } from '../../hooks/useCurrencyConverter';
import EditableList from '../common/EditableList';

interface DailyViewProps {
  data: AppData['daily'];
  weeklyData: AppData['weekly'];
  onDataChange: (newData: AppData['daily']) => void;
  onWeeklyDataChange: (newData: AppData['weekly']) => void;
}

const DailyView: React.FC<DailyViewProps> = ({ data, weeklyData, onDataChange, onWeeklyDataChange }) => {
  const [activeTab, setActiveTab] = useState<'routine' | 'todo'>('routine');
  const [newLog, setNewLog] = useState({ description: '', amount: '' });
  const { formatCurrency } = useCurrency();
  const { t } = useLocalization();
  const { convertFromBRL, convertToBRL } = useCurrencyConverter();

  const handlePriorityChange = (index: number, value: string) => {
    const newPriorities = [...data.priorities];
    // Garante que o objeto existe antes de editar
    if (!newPriorities[index]) {
        newPriorities[index] = { text: '', completed: false };
    }
    newPriorities[index].text = value;
    onDataChange({ ...data, priorities: newPriorities });
  };
  
  const handleTogglePriority = (index: number) => {
    const newPriorities = [...data.priorities];
    // Garante que o objeto existe antes de alternar
    if (!newPriorities[index]) {
        newPriorities[index] = { text: '', completed: false };
    }
    newPriorities[index].completed = !newPriorities[index].completed;
    onDataChange({ ...data, priorities: newPriorities });
  };


  const handleAddLog = (type: 'income' | 'expense') => {
    const amountInCurrentCurrency = parseFloat(newLog.amount);
    if (newLog.description && !isNaN(amountInCurrentCurrency)) {
      const amountInBase = convertToBRL(amountInCurrentCurrency);
      const newEntry = { type, description: newLog.description, amount: amountInBase };
      onDataChange({ ...data, financialLog: [...data.financialLog, newEntry] });
      setNewLog({ description: '', amount: '' });
    }
  };

  const handleDeleteLog = (index: number) => {
    const updatedLog = data.financialLog.filter((_, i) => i !== index);
    onDataChange({ ...data, financialLog: updatedLog });
  };

  const allTasks = [
    ...data.priorities.map((task, index) => ({ ...task, source: 'priority', originalIndex: index })),
    ...weeklyData.miniGoals.map((task, index) => ({ ...task, source: 'weekly', originalIndex: index })),
  ];

  const handleToggleTask = (task: typeof allTasks[0]) => {
    if (task.source === 'priority') {
      const newDailyData = JSON.parse(JSON.stringify(data));
      // Segurança extra caso a task venha de um estado inconsistente
      if (newDailyData.priorities[task.originalIndex]) {
          newDailyData.priorities[task.originalIndex].completed = !newDailyData.priorities[task.originalIndex].completed;
          onDataChange(newDailyData);
      }
    } else if (task.source === 'weekly') {
      const newWeeklyData = JSON.parse(JSON.stringify(weeklyData));
      if (newWeeklyData.miniGoals[task.originalIndex]) {
          newWeeklyData.miniGoals[task.originalIndex].completed = !newWeeklyData.miniGoals[task.originalIndex].completed;
          onWeeklyDataChange(newWeeklyData);
      }
    }
  };


  const TabButton: React.FC<{ tabName: 'routine' | 'todo'; children: React.ReactNode }> = ({ tabName, children }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`px-4 py-2 rounded-md font-semibold transition-colors ${
        activeTab === tabName
          ? 'bg-primary text-primary-text'
          : 'bg-surface hover:bg-background'
      }`}
    >
      {children}
    </button>
  );

  return (
    <>
      <div className="mb-6 flex justify-center space-x-4">
        <TabButton tabName="routine">{t('dailyView.tabs.routine')}</TabButton>
        <TabButton tabName="todo">{t('dailyView.tabs.todo')}</TabButton>
      </div>

      {activeTab === 'routine' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            <Card title={t('dailyView.priorities.title')} icon={<Award />} className="md:col-span-2 lg:col-span-1 lg:row-span-2">
                <ul className="space-y-4">
                    {[0, 1, 2].map((_, index) => (
                        <li key={index} className="flex items-center p-2 rounded-lg">
                             <input 
                                type="checkbox"
                                checked={data.priorities[index]?.completed || false}
                                onChange={() => handleTogglePriority(index)}
                                className="mr-3 h-5 w-5 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <span className="text-2xl font-serif text-accent mr-4">{index + 1}</span>
                            <input
                                type="text"
                                value={data.priorities[index]?.text || ''}
                                onChange={(e) => handlePriorityChange(index, e.target.value)}
                                placeholder={`${t('dailyView.priorities.placeholder')} ${index + 1}`}
                                className={`w-full bg-transparent focus:outline-none border-b border-transparent focus:border-accent transition ${data.priorities[index]?.completed ? 'line-through text-text-main/50' : ''}`}
                            />
                        </li>
                    ))}
                </ul>
            </Card>

            <div className="space-y-6">
                <Card title={t('dailyView.morning.title')} icon={<Sun />}>
                    <EditableList
                        items={data.morningRoutine}
                        onItemsChange={(newItems) => onDataChange({ ...data, morningRoutine: newItems })}
                        placeholder={t('dailyView.morning.placeholder')}
                    />
                </Card>
                <Card title={t('dailyView.evening.title')} icon={<Moon />}>
                    <EditableList
                        items={data.eveningRoutine}
                        onItemsChange={(newItems) => onDataChange({ ...data, eveningRoutine: newItems })}
                        placeholder={t('dailyView.evening.placeholder')}
                    />
                </Card>
            </div>

            <div className="space-y-6">
                <Card title={t('dailyView.financialLog.title')} icon={<TrendingUp />}>
                    <div className="space-y-2 mb-4">
                    {data.financialLog.map((log, index) => (
                        <div key={index} className="flex justify-between items-center group">
                        <span>
                            {log.type === 'expense' ? <TrendingDown className="inline mr-2 text-red-500" size={16}/> : <TrendingUp className="inline mr-2 text-green-500" size={16}/>}
                            {log.description}
                        </span>
                        <div className="flex items-center">
                            <span className={log.type === 'expense' ? 'text-red-600' : 'text-green-600'}>
                                {log.type === 'expense' ? '-' : '+'} {formatCurrency(convertFromBRL(log.amount))}
                            </span>
                            <button onClick={() => handleDeleteLog(index)} className="ml-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Trash2 size={14} />
                            </button>
                        </div>
                        </div>
                    ))}
                    </div>
                    <div className="space-y-2 pt-4 border-t dark:border-gray-700">
                        <input type="text" placeholder={t('dailyView.financialLog.description')} value={newLog.description} onChange={e => setNewLog({...newLog, description: e.target.value})} className="w-full bg-background dark:bg-gray-800 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50"/>
                        <input type="number" placeholder={t('dailyView.financialLog.amount')} value={newLog.amount} onChange={e => setNewLog({...newLog, amount: e.target.value})} className="w-full bg-background dark:bg-gray-800 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50"/>
                        <div className="flex justify-end space-x-2">
                            <button onClick={() => handleAddLog('expense')} className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-md hover:bg-red-200 dark:bg-red-900/50 dark:text-red-300 dark:hover:bg-red-900/70">{t('dailyView.financialLog.expense')}</button>
                            <button onClick={() => handleAddLog('income')} className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded-md hover:bg-green-200 dark:bg-green-900/50 dark:text-green-300 dark:hover:bg-green-900/70">{t('dailyView.financialLog.income')}</button>
                        </div>
                    </div>
                </Card>
                <Card title={t('dailyView.habits.title')} icon={<Heart />}>
                    <textarea
                        className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition duration-200 bg-white text-black dark:border-gray-700"
                        rows={4}
                        value={data.gratitude}
                        onChange={e => onDataChange({...data, gratitude: e.target.value})}
                        placeholder={t('dailyView.habits.placeholder')}
                    ></textarea>
                </Card>
            </div>
        </div>
      )}

      {activeTab === 'todo' && (
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
            <Card title={t('dailyView.todoList.priorities')} icon={<Award />}>
                <ul className="space-y-3">
                    {data.priorities.map((task, index) => (
                        <li key={`p-${index}`} className="flex items-center p-2 rounded-md border-l-4 border-amber-400 bg-background dark:bg-gray-800/50">
                             <input
                                type="checkbox"
                                checked={task.completed}
                                onChange={() => handleToggleTask({ ...task, source: 'priority', originalIndex: index })}
                                className="h-5 w-5 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <span className={`ml-3 ${task.completed ? 'line-through text-text-main/50' : ''}`}>
                                {task.text}
                            </span>
                        </li>
                    ))}
                </ul>
            </Card>
            <Card title={t('dailyView.todoList.weeklyGoal')} icon={<CheckCircle />}>
                <ul className="space-y-3">
                    {weeklyData.miniGoals.map((task, index) => (
                        <li key={`w-${index}`} className="flex items-center p-2 rounded-md border-l-4 border-teal-400 bg-background dark:bg-gray-800/50">
                             <input
                                type="checkbox"
                                checked={task.completed}
                                onChange={() => handleToggleTask({ ...task, source: 'weekly', originalIndex: index })}
                                className="h-5 w-5 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <span className={`ml-3 ${task.completed ? 'line-through text-text-main/50' : ''}`}>
                                {task.text}
                            </span>
                        </li>
                    ))}
                </ul>
            </Card>
         </div>
      )}
    </>
  );
};

export default DailyView;
