
import React from 'react';
import Card from '../ui/Card';
import { Heart, BrainCircuit, Lightbulb } from 'lucide-react';
import { useLocalization } from '../../context/LocalizationContext';

const ReflectionArea: React.FC = () => {
  const { t } = useLocalization();

  return (
    <div className="space-y-6">
      <Card title={t('reflectionArea.gratitude.title')} icon={<Heart />}>
        <p className="mb-2">{t('reflectionArea.gratitude.prompt')}</p>
        <textarea
          className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition duration-200 dark:bg-gray-800 dark:border-gray-700"
          rows={4}
          placeholder={t('reflectionArea.gratitude.placeholder')}
        ></textarea>
      </Card>

      <Card title={t('reflectionArea.lessons.title')} icon={<BrainCircuit />}>
        <p className="mb-2">{t('reflectionArea.lessons.prompt')}</p>
        <textarea
          className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition duration-200 dark:bg-gray-800 dark:border-gray-700"
          rows={4}
          placeholder={t('reflectionArea.lessons.placeholder')}
        ></textarea>
      </Card>

      <Card title={t('reflectionArea.inspirations.title')} icon={<Lightbulb />}>
        <p className="mb-2">{t('reflectionArea.inspirations.prompt')}</p>
        <textarea
          className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition duration-200 dark:bg-gray-800 dark:border-gray-700"
          rows={4}
          placeholder={t('reflectionArea.inspirations.placeholder')}
        ></textarea>
      </Card>
    </div>
  );
};

export default ReflectionArea;