export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export const cleanPhone = (value) => value.replace(/[\s-]/g, "");

export const isPhone = (value) => /^\+?\d{8,15}$/.test(cleanPhone(value));

// Any 13-19 digit number, same rule as the server and the database.
export const isCardNumber = (value) => /^\d{13,19}$/.test(value);

// Value of <input type="month">: a card is valid until the end of that month.
export function isFutureMonth(value) {
  const now = new Date().toLocaleDateString("en-CA").slice(0, 7);
  return /^\d{4}-\d{2}$/.test(value) && value >= now;
}
