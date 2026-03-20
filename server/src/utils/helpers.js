/**
 * Format a date as YYYY-MM-DD
 */
export const formatDate = (date) => {
  return new Date(date).toISOString().split('T')[0];
};

/**
 * Paginate an array
 */
export const paginate = (array, page = 1, limit = 20) => {
  const start = (page - 1) * limit;
  return array.slice(start, start + limit);
};

/**
 * Generate a consistent month/year label
 */
export const monthYearLabel = (month, year) => {
  const date = new Date(year, month - 1, 1);
  return date.toLocaleString('default', { month: 'long', year: 'numeric' });
};
