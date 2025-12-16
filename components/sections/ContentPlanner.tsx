
import React, { useState } from 'react';
import Card from '../ui/Card';
import { Youtube, Instagram, FileText, Trash2, Plus, Linkedin, Twitter } from 'lucide-react';
import { useLocalization } from '../../context/LocalizationContext';
import { AppData, ContentItem } from '../../data/initialData';

interface ContentPlannerProps {
    items: AppData['contentCalendar'];
    onItemsChange: (items: AppData['contentCalendar']) => void;
}

const getPlatformIcon = (platform: string) => {
  switch (platform.toLowerCase()) {
    case 'youtube':
      return <Youtube className="text-red-600 dark:text-red-400" size={18} />;
    case 'instagram':
      return <Instagram className="text-pink-600 dark:text-pink-400" size={18} />;
    case 'ebook':
      return <FileText className="text-blue-600 dark:text-blue-400" size={18} />;
    case 'linkedin':
      return <Linkedin className="text-blue-700 dark:text-blue-500" size={18} />;
    case 'twitter':
    case 'x':
        return <Twitter className="text-sky-500" size={18} />;
    default:
      return <FileText className="text-gray-500" size={18} />;
  }
};

const getStatusStyle = (status: string) => {
    switch (status) {
        case 'Publicado':
            return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/40 dark:text-green-300 dark:border-green-800';
        case 'Agendado':
            return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800';
        case 'Em Progresso':
            return 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-300 dark:border-yellow-800';
        case 'A Gravar':
            return 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/40 dark:text-purple-300 dark:border-purple-800';
        case 'Ideia':
            return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-700/50 dark:text-gray-300 dark:border-gray-600';
        default:
            return 'bg-gray-100 text-gray-800 border border-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600';
    }
}

const getStatusTooltip = (status: string, lang: string) => {
    const tooltips: Record<string, Record<string, string>> = {
        'Ideia': {
            pt: 'Conceito inicial, anotações.',
            en: 'Initial concept, notes.',
            es: 'Concepto inicial, notas.',
            fr: 'Concept initial, notes.',
            de: 'Erstes Konzept, Notizen.',
            it: 'Concetto iniziale, note.'
        },
        'A Gravar': {
            pt: 'Pronto para gravação/produção.',
            en: 'Ready to record/produce.',
            es: 'Listo para grabar/producir.',
            fr: 'Prêt à enregistrer/produire.',
            de: 'Bereit zur Aufnahme/Produktion.',
            it: 'Pronto per registrare/produrre.'
        },
        'Em Progresso': {
            pt: 'Sendo editado ou escrito.',
            en: 'Being edited or written.',
            es: 'Siendo editado o escrito.',
            fr: 'En cours d\'édition ou d\'écriture.',
            de: 'Wird bearbeitet oder geschrieben.',
            it: 'In fase di modifica o scrittura.'
        },
        'Agendado': {
            pt: 'Pronto e com data definida.',
            en: 'Ready and scheduled.',
            es: 'Listo y programado.',
            fr: 'Prêt et planifié.',
            de: 'Bereit und geplant.',
            it: 'Pronto e programmato.'
        },
        'Publicado': {
            pt: 'Já postado nas redes.',
            en: 'Already posted.',
            es: 'Ya publicado.',
            fr: 'Déjà publié.',
            de: 'Bereits veröffentlicht.',
            it: 'Già pubblicato.'
        }
    };
    return tooltips[status]?.[lang] || tooltips[status]?.['pt'] || '';
};

const ContentPlanner: React.FC<ContentPlannerProps> = ({ items, onItemsChange }) => {
  const { language, t } = useLocalization();
  const [newItem, setNewItem] = useState<Partial<ContentItem>>({
      title: '',
      platform: 'Instagram',
      type: 'Post',
      status: 'Ideia',
      date: new Date().toISOString().split('T')[0]
  });

  const handleUpdate = (id: string, field: keyof ContentItem, value: string) => {
      const updatedItems = items.map(item => item.id === id ? { ...item, [field]: value } : item);
      onItemsChange(updatedItems);
  };

  const handleDelete = (id: string) => {
      onItemsChange(items.filter(item => item.id !== id));
  };

  const handleAdd = () => {
      if(newItem.title) {
          const itemToAdd: ContentItem = {
              id: Date.now().toString(),
              title: newItem.title || 'Sem título',
              platform: newItem.platform || 'Outro',
              type: newItem.type || 'Geral',
              status: newItem.status || 'Ideia',
              date: newItem.date || new Date().toISOString().split('T')[0]
          };
          onItemsChange([...items, itemToAdd]);
          setNewItem({
              title: '',
              platform: 'Instagram',
              type: 'Post',
              status: 'Ideia',
              date: new Date().toISOString().split('T')[0]
          });
      }
  };

  const platforms = ['Youtube', 'Instagram', 'eBook', 'LinkedIn', 'Twitter', 'Blog', 'Outro'];
  const statuses = ['Ideia', 'A Gravar', 'Em Progresso', 'Agendado', 'Publicado'];

  return (
    <Card title={t('contentPlanner.title')}>
        <div className="overflow-x-auto min-h-[400px]">
      <table className="w-full text-left border-collapse min-w-[750px]">
        <thead>
          <tr className="border-b-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
            <th className="p-3 text-sm font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider w-1/3">{t('contentPlanner.table.title')}</th>
            <th className="p-3 text-sm font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">{t('contentPlanner.table.platform')}</th>
            <th className="p-3 text-sm font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">{t('contentPlanner.table.type')}</th>
            <th className="p-3 text-sm font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">{t('contentPlanner.table.date')}</th>
            <th className="p-3 text-sm font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">{t('contentPlanner.table.status')}</th>
            <th className="p-3 text-sm font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider w-10"></th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id} className="border-b border-gray-200 dark:border-gray-700 group hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
              <td className="p-2">
                  <input 
                    type="text" 
                    value={item.title}
                    onChange={(e) => handleUpdate(item.id, 'title', e.target.value)}
                    className="w-full bg-transparent border-none focus:ring-0 font-medium text-gray-900 dark:text-gray-100 placeholder-gray-400"
                    placeholder={t('contentPlanner.placeholders.title')}
                  />
              </td>
              <td className="p-2">
                <div className="flex items-center space-x-2">
                    {getPlatformIcon(item.platform)}
                    <select
                        value={item.platform}
                        onChange={(e) => handleUpdate(item.id, 'platform', e.target.value)}
                        className="bg-transparent border-none focus:ring-0 text-gray-700 dark:text-gray-300 text-sm cursor-pointer"
                    >
                        {platforms.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                </div>
              </td>
              <td className="p-2">
                  <input 
                    type="text" 
                    value={item.type}
                    onChange={(e) => handleUpdate(item.id, 'type', e.target.value)}
                    className="w-full bg-transparent border-none focus:ring-0 text-gray-700 dark:text-gray-300 text-sm"
                  />
              </td>
              <td className="p-2">
                  <input 
                    type="date" 
                    value={item.date}
                    onChange={(e) => handleUpdate(item.id, 'date', e.target.value)}
                    className="bg-transparent border-none focus:ring-0 text-gray-700 dark:text-gray-300 text-sm font-mono"
                  />
              </td>
              <td className="p-2">
                 <select
                    value={item.status}
                    onChange={(e) => handleUpdate(item.id, 'status', e.target.value)}
                    className={`px-2 py-1 text-xs font-semibold rounded-full border cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primary ${getStatusStyle(item.status)}`}
                    title={getStatusTooltip(item.status, language)}
                 >
                    {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                 </select>
              </td>
              <td className="p-2 text-center">
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                      <Trash2 size={16} />
                  </button>
              </td>
            </tr>
          ))}
          
          {/* New Item Row */}
          <tr className="bg-primary/5 border-t border-primary/20">
              <td className="p-2">
                  <input 
                    type="text" 
                    value={newItem.title}
                    onChange={(e) => setNewItem({...newItem, title: e.target.value})}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                    className="w-full bg-transparent border-b border-transparent focus:border-primary focus:outline-none px-2 py-1 text-sm"
                    placeholder={t('contentPlanner.placeholders.new')}
                  />
              </td>
               <td className="p-2">
                <div className="flex items-center space-x-2">
                    {getPlatformIcon(newItem.platform || 'Outro')}
                    <select
                        value={newItem.platform}
                        onChange={(e) => setNewItem({...newItem, platform: e.target.value})}
                        className="bg-transparent border-none focus:ring-0 text-sm cursor-pointer"
                    >
                        {platforms.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                </div>
              </td>
              <td className="p-2">
                  <input 
                    type="text" 
                    value={newItem.type}
                    onChange={(e) => setNewItem({...newItem, type: e.target.value})}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                    className="w-full bg-transparent border-b border-transparent focus:border-primary focus:outline-none px-2 py-1 text-sm"
                    placeholder={t('contentPlanner.placeholders.type')}
                  />
              </td>
              <td className="p-2">
                  <input 
                    type="date" 
                    value={newItem.date}
                    onChange={(e) => setNewItem({...newItem, date: e.target.value})}
                    className="bg-transparent border-none focus:ring-0 text-sm font-mono"
                  />
              </td>
              <td className="p-2">
                 <select
                    value={newItem.status}
                    onChange={(e) => setNewItem({...newItem, status: e.target.value})}
                    className={`px-2 py-1 text-xs font-semibold rounded-full border cursor-pointer ${getStatusStyle(newItem.status || 'Ideia')}`}
                    title={getStatusTooltip(newItem.status || 'Ideia', language)}
                 >
                    {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                 </select>
              </td>
              <td className="p-2 text-center">
                  <button 
                    onClick={handleAdd}
                    className="text-primary hover:text-primary-text hover:bg-primary rounded-full p-1 transition-all"
                    title="Adicionar"
                  >
                      <Plus size={20} />
                  </button>
              </td>
          </tr>
        </tbody>
      </table>
      </div>
    </Card>
  );
};

export default ContentPlanner;
