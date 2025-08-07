// frontend/src/utils/dateUtils.js
export const formatDateKey = (year, month, day) => {
  const monthStr = String(month).padStart(2, '0');
  const dayStr = String(day).padStart(2, '0');
  return `${year}-${monthStr}-${dayStr}`;
};

export const formatDisplayDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('it-IT', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const getDaysInMonth = (year, month) => {
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const daysInMonth = lastDay.getDate();
  const firstDayOfWeek = firstDay.getDay();
  
  // Aggiusta per iniziare da lunedì
  const startDay = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  
  const days = [];
  
  // Giorni vuoti all'inizio
  for (let i = 0; i < startDay; i++) {
    days.push(null);
  }
  
  // Giorni del mese
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(day);
  }
  
  return days;
};

export const getMonthName = (month) => {
  const monthNames = [
    'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
    'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'
  ];
  return monthNames[month - 1];
};