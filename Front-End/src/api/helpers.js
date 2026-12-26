export const orderTotal = (items) =>
  items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
