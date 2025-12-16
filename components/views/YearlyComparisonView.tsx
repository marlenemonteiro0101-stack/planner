
import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import { AppData } from '../../data/initialData';
import { useLocalization } from '../../context/LocalizationContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import { useCurrency } from '../../hooks/useCurrency';
import { useCurrencyConverter } from '../../hooks/useCurrencyConverter';
import { Briefcase, GitCompareArrows, PiggyBank, TrendingUp, BarChart as BarChartIcon } from 'lucide-react';

interface YearlyComparisonViewProps {
  multiYearData: Record<number, AppData>;
}

const NoData: React.FC<{ year: number }> = ({ year }) => {
    const { t } = useLocalization();
    return <div className="text-center text-text-main/50 p-4">{t('comparisonView.noData')} ({year})</div>;
};

const YearlyComparisonView: React.FC<YearlyComparisonViewProps> = ({ multiYearData }) => {
  const { t, language } = useLocalization();
  const { theme } = useTheme();
  const { formatCurrency } = useCurrency();
  const { convertFromBRL } = useCurrencyConverter();
  
  const availableYears = Object.keys(multiYearData).map(Number).sort((a, b) => b - a);
  const currentYear = new Date().getFullYear();

  const [yearA, setYearA] = useState(availableYears.find(y => y === currentYear - 1) || availableYears[1] || currentYear - 1);
  const [yearB, setYearB] = useState(availableYears.find(y => y === currentYear) || availableYears[0] || currentYear);

  const dataA = multiYearData[yearA];
  const dataB = multiYearData[yearB];
  
  const summaryData = useMemo(() => {
    if (!dataA || !dataB) return [];

    // Helper function to sum annual stats if available, otherwise fallback to snapshot (legacy support)
    const getAnnualTotal = (data: AppData, field: 'income' | 'expenses' | 'investments') => {
        if (data.annual.monthlyStats && data.annual.monthlyStats.length > 0) {
            return data.annual.monthlyStats.reduce((acc, curr) => acc + (curr[field] || 0), 0);
        }
        // Fallback for legacy structure - maps to snapshot properties
        const map = {
            'income': data.monthly.financialSummary.entries,
            'expenses': data.monthly.financialSummary.exits,
            'investments': data.monthly.financialSummary.investments
        };
        return map[field];
    };

    return [
      { name: t('monthlyView.entries'), [yearA]: getAnnualTotal(dataA, 'income'), [yearB]: getAnnualTotal(dataB, 'income') },
      { name: t('monthlyView.exits'), [yearA]: getAnnualTotal(dataA, 'expenses'), [yearB]: getAnnualTotal(dataB, 'expenses') },
      { name: t('monthlyView.investments'), [yearA]: getAnnualTotal(dataA, 'investments'), [yearB]: getAnnualTotal(dataB, 'investments') },
    ];
  }, [dataA, dataB, yearA, yearB, t]);

  const wealthData = useMemo(() => {
    // Generate month names dynamically based on selected language
    const months = Array.from({ length: 12 }, (_, i) => 
        new Date(2023, i, 1).toLocaleString(language, { month: 'short' })
    );

    return months.map((month, index) => {
        const base = { name: month };
        if(dataA?.dashboard?.savingsData[index]) {
            base[`${t('dashboard.savings')} ${yearA}`] = dataA.dashboard.savingsData[index].poupança;
            base[`${t('dashboard.investments')} ${yearA}`] = dataA.dashboard.savingsData[index].investimentos;
        }
        if(dataB?.dashboard?.savingsData[index]) {
            base[`${t('dashboard.savings')} ${yearB}`] = dataB.dashboard.savingsData[index].poupança;
            base[`${t('dashboard.investments')} ${yearB}`] = dataB.dashboard.savingsData[index].investimentos;
        }
        return base;
    });
  }, [dataA, dataB, yearA, yearB, t, language]);

  const YearSelector: React.FC<{
    selectedYear: number;
    onChange: (year: number) => void;
  }> = ({ selectedYear, onChange }) => (
    <select
      value={selectedYear}
      onChange={(e) => onChange(parseInt(e.target.value, 10))}
      className="bg-background border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary p-2 font-semibold"
    >
      {availableYears.map(year => (
        <option key={year} value={year}>{year}</option>
      ))}
      {!availableYears.includes(selectedYear) && <option value={selectedYear}>{selectedYear}</option>}
    </select>
  );

  return (
    <div className="space-y-6">
        <Card title={t('comparisonView.selectYears')} icon={<GitCompareArrows />}>
            <div className="flex items-center justify-center gap-4">
                <YearSelector selectedYear={yearA} onChange={setYearA} />
                <span className="font-serif text-lg">{t('comparisonView.with')}</span>
                <YearSelector selectedYear={yearB} onChange={setYearB} />
            </div>
        </Card>

        <Card title={`${t('comparisonView.financialSummary')} (${t('common.total')} ${t('sidebar.annual')})`} icon={<BarChartIcon/>}>
            {dataA && dataB ? (
            <div style={{ width: '100%', height: 350 }}>
                <ResponsiveContainer>
                    <BarChart data={summaryData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme.colors['grid-stroke']} />
                    <XAxis dataKey="name" stroke={theme.colors['text-main']} />
                    <YAxis tickFormatter={(tick) => formatCurrency(convertFromBRL(tick))} stroke={theme.colors['text-main']} />
                    <Tooltip
                        formatter={(value: number) => formatCurrency(convertFromBRL(value))}
                        contentStyle={{ backgroundColor: theme.colors.surface, border: '1px solid #ccc', borderRadius: '8px', color: theme.colors['text-main'] }}
                        itemStyle={{ color: theme.colors['text-main'] }}
                    />
                    <Legend />
                    <Bar dataKey={yearA} name={yearA.toString()} fill={theme.colors.primary} />
                    <Bar dataKey={yearB} name={yearB.toString()} fill={theme.colors.accent} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            ) : <NoData year={!dataA ? yearA : yearB}/>}
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card title={`${t('comparisonView.financialGoals')}`} icon={<PiggyBank/>}>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <h4 className="font-bold text-lg mb-2">{yearA}</h4>
                        {dataA ? <ul className="list-disc list-inside text-sm space-y-1">
                            {dataA.annual.financialGoals.map((goal, i) => (
                                <li key={i}>
                                    {goal.text}
                                    {goal.amount > 0 && <span className="font-semibold ml-1">({formatCurrency(convertFromBRL(goal.amount))})</span>}
                                </li>
                            ))}
                        </ul> : <NoData year={yearA}/>}
                    </div>
                    <div>
                        <h4 className="font-bold text-lg mb-2">{yearB}</h4>
                         {dataB ? <ul className="list-disc list-inside text-sm space-y-1">
                            {dataB.annual.financialGoals.map((goal, i) => (
                                <li key={i}>
                                    {goal.text}
                                    {goal.amount > 0 && <span className="font-semibold ml-1">({formatCurrency(convertFromBRL(goal.amount))})</span>}
                                </li>
                            ))}
                        </ul> : <NoData year={yearB}/>}
                    </div>
                </div>
            </Card>
            <Card title={`${t('comparisonView.personalGoals')}`} icon={<Briefcase/>}>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <h4 className="font-bold text-lg mb-2">{yearA}</h4>
                        {dataA ? <ul className="list-disc list-inside text-sm space-y-1">
                            {dataA.annual.personalGoals.map((goal, i) => <li key={i}>{goal}</li>)}
                        </ul> : <NoData year={yearA}/>}
                    </div>
                    <div>
                        <h4 className="font-bold text-lg mb-2">{yearB}</h4>
                         {dataB ? <ul className="list-disc list-inside text-sm space-y-1">
                            {dataB.annual.personalGoals.map((goal, i) => <li key={i}>{goal}</li>)}
                        </ul> : <NoData year={yearB}/>}
                    </div>
                </div>
            </Card>
        </div>
        
        <Card title={t('comparisonView.wealthEvolution')} icon={<TrendingUp />}>
            {dataA && dataB ? (
            <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                <LineChart data={wealthData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme.colors['grid-stroke']} />
                    <XAxis dataKey="name" stroke={theme.colors['text-main']} />
                    <YAxis tickFormatter={(tick) => formatCurrency(convertFromBRL(tick))} stroke={theme.colors['text-main']} />
                    <Tooltip
                        formatter={(value: number) => formatCurrency(convertFromBRL(value))}
                        contentStyle={{ backgroundColor: theme.colors.surface, border: '1px solid #ccc', borderRadius: '8px', color: theme.colors['text-main'] }}
                        itemStyle={{ color: theme.colors['text-main'] }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey={`${t('dashboard.savings')} ${yearA}`} stroke={theme.colors.primary} strokeDasharray="5 5" />
                    <Line type="monotone" dataKey={`${t('dashboard.investments')} ${yearA}`} stroke={theme.colors.primary} />
                    <Line type="monotone" dataKey={`${t('dashboard.savings')} ${yearB}`} stroke={theme.colors.accent} strokeDasharray="5 5" />
                    <Line type="monotone" dataKey={`${t('dashboard.investments')} ${yearB}`} stroke={theme.colors.accent} />
                </LineChart>
                </ResponsiveContainer>
            </div>
             ) : <NoData year={!dataA ? yearA : yearB}/>}
        </Card>
    </div>
  );
};

export default YearlyComparisonView;
