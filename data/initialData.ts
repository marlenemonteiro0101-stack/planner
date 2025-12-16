
export interface ContentItem {
  id: string;
  title: string;
  platform: string;
  type: string;
  status: string;
  date: string;
}

export interface AppData {
  annual: {
    financialGoals: { id: string; text: string; amount: number }[];
    personalGoals: string[];
    investmentPlan: { month: string; amount: number; focus: string }[];
    monthlyStats: { income: number; expenses: number; investments: number }[];
  };
  monthly: {
    financialSummary: { entries: number; exits: number; investments: number };
    checklist: { text: string; checked: boolean }[];
    contentPlan: string[];
  };
  weekly: {
    schedule: Record<string, Record<string, { title: string; color: string }>>;
    quickReview: { expenses: number; investments: number };
    miniGoals: { text: string; completed: boolean }[];
  };
  daily: {
    priorities: { text: string; completed: boolean }[];
    financialLog: { type: 'income' | 'expense'; description: string; amount: number }[];
    gratitude: string;
    morningRoutine: string[];
    eveningRoutine: string[];
  };
  monthlyExpenses: { name: string; value: number }[];
  dashboard: {
    savingsData: { name: string; poupança: number; investimentos: number }[];
  };
  contentCalendar: ContentItem[];
}

export const getInitialDataForYear = (): AppData => ({
  annual: {
    financialGoals: [],
    personalGoals: [],
    investmentPlan: [],
    // Inicializa com 12 meses zerados
    monthlyStats: Array(12).fill({ income: 0, expenses: 0, investments: 0 }),
  },
  monthly: {
    financialSummary: { entries: 0, exits: 0, investments: 0 },
    checklist: [],
    contentPlan: [],
  },
  weekly: {
    schedule: {},
    quickReview: { expenses: 0, investments: 0 },
    miniGoals: [],
  },
  daily: {
    priorities: [],
    financialLog: [],
    gratitude: "",
    morningRoutine: [],
    eveningRoutine: [],
  },
  monthlyExpenses: [],
  dashboard: {
    savingsData: [] // Dados do gráfico começarão vazios
  },
  contentCalendar: []
});

export const initialMultiYearData: Record<number, AppData> = {
  [new Date().getFullYear()]: getInitialDataForYear()
};
