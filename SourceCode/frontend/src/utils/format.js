const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'TRY',
  currencyDisplay: 'narrowSymbol',
});

const dateTime = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const dateOnly = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export const formatPrice = (value) => money.format(Number(value ?? 0));

export const formatDateTime = (value) => (value ? dateTime.format(new Date(value)) : '');

export const formatDate = (value) => (value ? dateOnly.format(new Date(value)) : '');

export const ORDER_STATUS = {
  PENDING: { label: 'Pending', color: 'default' },
  CONFIRMED: { label: 'Confirmed', color: 'info' },
  SHIPPED: { label: 'Shipped', color: 'secondary' },
  DELIVERED: { label: 'Delivered', color: 'success' },
  CANCELLED: { label: 'Cancelled', color: 'error' },
};
