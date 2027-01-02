// Pure calculation functions for the proposed finance tool batch.
// No network, storage or DOM dependencies.
function finite(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError(name + ' must be finite');
}
export function discount(price, percent) {
  finite(price, 'Price'); finite(percent, 'Discount');
  if (price < 0 || percent < 0 || percent > 100) throw new RangeError('Invalid price or discount');
  const savings = price * (percent / 100);
  return { savings, finalPrice: price - savings };
}
export function profitMargin(cost, revenue) {
  finite(cost, 'Cost'); finite(revenue, 'Revenue');
  if (cost < 0 || revenue <= 0) throw new RangeError('Cost must be nonnegative and revenue positive');
  const profit = revenue - cost;
  const marginPercent = profit / revenue * 100;
  if (!Number.isFinite(marginPercent)) throw new RangeError('Result exceeds numeric range');
  return { profit, marginPercent };
}
export function breakEven(fixedCost, price, variableCost) {
  finite(fixedCost, 'Fixed cost'); finite(price, 'Price'); finite(variableCost, 'Variable cost');
  if (fixedCost < 0 || variableCost < 0 || price <= variableCost) throw new RangeError('Price must exceed nonnegative variable cost');
  const contribution = price - variableCost;
  const units = Math.ceil(fixedCost / contribution);
  if (!Number.isSafeInteger(units) || !Number.isFinite(units * price)) throw new RangeError('Result exceeds numeric range');
  return { contribution, units, revenue: units * price };
}
