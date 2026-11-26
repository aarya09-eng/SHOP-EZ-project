const transitions = Object.freeze({
  Pending: Object.freeze(['Confirmed', 'Cancelled']),
  Confirmed: Object.freeze(['Shipped', 'Cancelled']),
  Shipped: Object.freeze(['Delivered']),
  Delivered: Object.freeze([]),
  Cancelled: Object.freeze([]),
});

export function canTransitionOrderStatus(current, next) {
  return current === next || Boolean(transitions[current]?.includes(next));
}
