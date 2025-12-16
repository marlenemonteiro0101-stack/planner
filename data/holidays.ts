
export interface Holiday {
  date: string; // YYYY-MM-DD
  name: string;
}

// Helper to format date as YYYY-MM-DD
const formatDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Calculate Easter date using Meeus/Jones/Butcher's algorithm
const getEaster = (year: number): Date => {
  const f = Math.floor;
  const G = year % 19;
  const C = f(year / 100);
  const H = (C - f(C / 4) - f((8 * C + 13) / 25) + 19 * G + 15) % 30;
  const I = H - f(H / 28) * (1 - f(29 / (H + 1)) * f((21 - G) / 11));
  const J = (year + f(year / 4) + I + 2 - C + f(C / 4)) % 7;
  const L = I - J;
  const month = 3 + f((L + 40) / 44);
  const day = L + 28 - 31 * f(month / 4);
  return new Date(year, month - 1, day);
};

// Helper to add days to a date
const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

// Helper to find the Nth weekday of a month (e.g., 2nd Monday, last Friday)
// weekday: 0 (Sunday) to 6 (Saturday)
// n: 1 (1st), 2 (2nd), ... or -1 (Last)
const getNthWeekday = (year: number, month: number, weekday: number, n: number): Date => {
  // month is 0-indexed for Date constructor (0 = Jan)
  
  if (n > 0) {
    const date = new Date(year, month, 1);
    let count = 0;
    while (date.getMonth() === month) {
      if (date.getDay() === weekday) {
        count++;
        if (count === n) return new Date(date);
      }
      date.setDate(date.getDate() + 1);
    }
  } else {
    // Find from the end of the month
    const date = new Date(year, month + 1, 0); // Last day of month
    while (date.getMonth() === month) {
      if (date.getDay() === weekday) return new Date(date);
      date.setDate(date.getDate() - 1);
    }
  }
  return new Date(year, month, 1); // Fallback
};

const getHolidaysForYear = (country: string, year: number): Holiday[] => {
  const holidays: Holiday[] = [];
  const easter = getEaster(year);

  // Helper to add holiday
  const add = (date: Date, name: string) => {
    holidays.push({ date: formatDate(date), name });
  };

  // Helper for fixed dates (month is 1-based here for readability)
  const addFixed = (day: number, month: number, name: string) => {
    add(new Date(year, month - 1, day), name);
  };

  if (country === 'BR') {
    addFixed(1, 1, 'Confraternização Universal');
    addFixed(21, 4, 'Tiradentes');
    addFixed(1, 5, 'Dia do Trabalho');
    addFixed(7, 9, 'Independência do Brasil');
    addFixed(12, 10, 'Nossa Senhora Aparecida');
    addFixed(2, 11, 'Finados');
    addFixed(15, 11, 'Proclamação da República');
    addFixed(25, 12, 'Natal');

    add(addDays(easter, -47), 'Carnaval');
    add(addDays(easter, -2), 'Paixão de Cristo');
    add(addDays(easter, 60), 'Corpus Christi');
  } 
  else if (country === 'US') {
    addFixed(1, 1, "New Year's Day");
    addFixed(19, 6, "Juneteenth");
    addFixed(4, 7, "Independence Day");
    addFixed(11, 11, "Veterans Day");
    addFixed(25, 12, "Christmas Day");

    add(getNthWeekday(year, 0, 1, 3), "Martin Luther King, Jr. Day"); // 3rd Mon Jan
    add(getNthWeekday(year, 1, 1, 3), "Presidents' Day"); // 3rd Mon Feb
    add(getNthWeekday(year, 4, 1, -1), "Memorial Day"); // Last Mon May
    add(getNthWeekday(year, 8, 1, 1), "Labor Day"); // 1st Mon Sep
    add(getNthWeekday(year, 9, 1, 2), "Columbus Day"); // 2nd Mon Oct
    add(getNthWeekday(year, 10, 4, 4), "Thanksgiving Day"); // 4th Thu Nov
  } 
  else if (country === 'PT') {
    addFixed(1, 1, 'Ano Novo');
    addFixed(25, 4, 'Dia da Liberdade');
    addFixed(1, 5, 'Dia do Trabalhador');
    addFixed(10, 6, 'Dia de Portugal');
    addFixed(15, 8, 'Assunção de Nossa Senhora');
    addFixed(5, 10, 'Implantação da República');
    addFixed(1, 11, 'Dia de Todos os Santos');
    addFixed(1, 12, 'Restauração da Independência');
    addFixed(8, 12, 'Imaculada Conceição');
    addFixed(25, 12, 'Natal');

    add(addDays(easter, -2), 'Sexta-feira Santa');
    add(easter, 'Páscoa');
    add(addDays(easter, 60), 'Corpo de Deus');
  }
  else if (country === 'FR') {
    addFixed(1, 1, 'Jour de l\'An');
    addFixed(1, 5, 'Fête du Travail');
    addFixed(8, 5, 'Victoire 1945');
    addFixed(14, 7, 'Fête Nationale');
    addFixed(15, 8, 'Assomption');
    addFixed(1, 11, 'Toussaint');
    addFixed(11, 11, 'Armistice 1918');
    addFixed(25, 12, 'Noël');
    
    add(addDays(easter, 1), 'Lundi de Pâques');
    add(addDays(easter, 39), 'Ascension');
    add(addDays(easter, 50), 'Lundi de Pentecôte');
  }
  else if (country === 'DE') {
    addFixed(1, 1, 'Neujahr');
    addFixed(1, 5, 'Tag der Arbeit');
    addFixed(3, 10, 'Tag der Deutschen Einheit');
    addFixed(25, 12, '1. Weihnachtstag');
    addFixed(26, 12, '2. Weihnachtstag');

    add(addDays(easter, -2), 'Karfreitag');
    add(addDays(easter, 1), 'Ostermontag');
    add(addDays(easter, 39), 'Christi Himmelfahrt');
    add(addDays(easter, 50), 'Pfingstmontag');
  }
  else if (country === 'IT') {
    addFixed(1, 1, 'Capodanno');
    addFixed(6, 1, 'Epifania');
    addFixed(25, 4, 'Festa della Liberazione');
    addFixed(1, 5, 'Festa del Lavoro');
    addFixed(2, 6, 'Festa della Repubblica');
    addFixed(15, 8, 'Ferragosto');
    addFixed(1, 11, 'Ognissanti');
    addFixed(8, 12, 'Immacolata Concezione');
    addFixed(25, 12, 'Natale');
    addFixed(26, 12, 'Santo Stefano');
    
    add(addDays(easter, 1), 'Lunedì dell\'Angelo');
  }
  else if (country === 'UK') {
    addFixed(1, 1, 'New Year\'s Day');
    addFixed(25, 12, 'Christmas Day');
    addFixed(26, 12, 'Boxing Day');

    add(addDays(easter, -2), 'Good Friday');
    add(addDays(easter, 1), 'Easter Monday');
    add(getNthWeekday(year, 4, 1, 1), 'Early May Bank Holiday');
    add(getNthWeekday(year, 4, 1, -1), 'Spring Bank Holiday');
    add(getNthWeekday(year, 7, 1, -1), 'Summer Bank Holiday');
  }

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
};

export const holidays: Record<string, Record<number, Holiday[]>> = new Proxy({}, {
  get: (_target, countryProp) => {
    const country = String(countryProp);
    return new Proxy({}, {
      get: (_target, yearProp) => {
        const year = Number(yearProp);
        if (isNaN(year)) return [];
        return getHolidaysForYear(country, year);
      }
    });
  }
}) as any;
