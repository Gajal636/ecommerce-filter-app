/**
 * Formats a number into Indian Rupee currency format (e.g. ₹24,999)
 * @param {number} amount
 * @returns {string}
 */
export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Calculates percentage discount between original and current price
 * @param {number} current
 * @param {number} original
 * @returns {number|null}
 */
export const getDiscountPercentage = (current, original) => {
  if (!original || original <= current) return null;
  return Math.round(((original - current) / original) * 100);
};

/**
 * Formats review count with short abbreviations (e.g. 1.2k)
 * @param {number} count
 * @returns {string}
 */
export const formatReviewCount = (count) => {
  if (!count) return '0';
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return count.toString();
};
