export type Unit = 'kg' | 'g' | 'L' | 'ml' | 'unit';

export type IngredientInput = {
  id: string;
  name: string;
  purchaseQuantity: string;
  purchaseUnit: Unit;
  purchasePrice: string;
  usedQuantity: string;
  usedUnit: Unit;
};

export type RecipeInput = {
  ingredients: IngredientInput[];
  packagingPerUnit: string;
  laborPerBatch: string;
  overheadPerBatch: string;
  unitsProduced: string;
  targetMargin: string;
};

export type FieldErrors = Record<string, string>;

export type Calculation = {
  ingredientCosts: Record<string, number>;
  ingredientsTotal: number;
  packagingTotal: number;
  laborTotal: number;
  overheadTotal: number;
  batchCost: number;
  unitCost: number;
  suggestedPrice: number;
  suggestedProfitPerUnit: number;
  suggestedBatchProfit: number;
  effectiveMargin: number | null;
};

export type Result = { errors: FieldErrors; calculation: Calculation | null };

const decimalPattern = /^[+]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/;

export function parseDecimal(value: string): number | null {
  const text = value.trim();
  if (!decimalPattern.test(text)) return null;
  const number = Number(text.replace(',', '.'));
  return Number.isFinite(number) ? number : null;
}

export function convertAmount(amount: number, from: Unit, to: Unit): number | null {
  if (!Number.isFinite(amount) || amount < 0) return null;
  if (from === to) return amount;
  const mass: Partial<Record<Unit, number>> = { kg: 1000, g: 1 };
  const volume: Partial<Record<Unit, number>> = { L: 1000, ml: 1 };
  if (mass[from] && mass[to]) return amount * mass[from]! / mass[to]!;
  if (volume[from] && volume[to]) return amount * volume[from]! / volume[to]!;
  return null;
}

// Keep arithmetic unrounded until the displayed selling price is set.
// The small tolerance prevents an exact cent from rising due to binary floats.
export function roundUpToCent(amount: number): number {
  return Math.ceil(amount * 100 - 1e-9) / 100;
}

function nonnegative(text: string, key: string, errors: FieldErrors): number | null {
  const value = parseDecimal(text);
  if (value === null || value < 0) errors[key] = 'nonnegative';
  return value;
}

export function calculateRecipe(input: RecipeInput): Result {
  const errors: FieldErrors = {};
  const ingredientCosts: Record<string, number> = {};
  let activeIngredients = 0;

  for (const row of input.ingredients) {
    const hasAny = Boolean(row.name.trim() || row.purchaseQuantity.trim() || row.purchasePrice.trim() || row.usedQuantity.trim());
    if (!hasAny) continue;
    activeIngredients++;
    if (!row.name.trim()) errors[`${row.id}.name`] = 'required';
    const purchased = parseDecimal(row.purchaseQuantity);
    const price = parseDecimal(row.purchasePrice);
    const used = parseDecimal(row.usedQuantity);
    if (purchased === null || purchased <= 0) errors[`${row.id}.purchaseQuantity`] = 'positive';
    if (price === null || price < 0) errors[`${row.id}.purchasePrice`] = 'nonnegative';
    if (used === null || used <= 0) errors[`${row.id}.usedQuantity`] = 'positive';
    const converted = used === null ? null : convertAmount(used, row.usedUnit, row.purchaseUnit);
    if (converted === null && used !== null) errors[`${row.id}.usedUnit`] = 'incompatible';
    if (purchased !== null && purchased > 0 && price !== null && price >= 0 && converted !== null && used !== null && used > 0) {
      ingredientCosts[row.id] = price * converted / purchased;
    }
  }
  if (!activeIngredients) errors.ingredients = 'atLeastOne';

  const packaging = nonnegative(input.packagingPerUnit, 'packagingPerUnit', errors);
  const labor = nonnegative(input.laborPerBatch, 'laborPerBatch', errors);
  const overhead = nonnegative(input.overheadPerBatch, 'overheadPerBatch', errors);
  const units = parseDecimal(input.unitsProduced);
  if (units === null || units <= 0 || !Number.isInteger(units)) errors.unitsProduced = 'wholePositive';
  const margin = parseDecimal(input.targetMargin);
  if (margin === null || margin < 0 || margin >= 100) errors.targetMargin = 'margin';

  if (Object.keys(errors).length) return { errors, calculation: null };
  const ingredientsTotal = Object.values(ingredientCosts).reduce((sum, cost) => sum + cost, 0);
  const packagingTotal = packaging! * units!;
  const batchCost = ingredientsTotal + packagingTotal + labor! + overhead!;
  const unitCost = batchCost / units!;
  const suggestedPrice = roundUpToCent(unitCost / (1 - margin! / 100));
  const suggestedProfitPerUnit = suggestedPrice - unitCost;
  const suggestedBatchProfit = suggestedPrice * units! - batchCost;
  return {
    errors,
    calculation: {
      ingredientCosts,
      ingredientsTotal,
      packagingTotal,
      laborTotal: labor!,
      overheadTotal: overhead!,
      batchCost,
      unitCost,
      suggestedPrice,
      suggestedProfitPerUnit,
      suggestedBatchProfit,
      effectiveMargin: suggestedPrice > 0 ? suggestedProfitPerUnit / suggestedPrice : null,
    },
  };
}

export const sampleRecipe: RecipeInput = {
  ingredients: [
    { id: 'flour', name: 'Oat flour', purchaseQuantity: '1000', purchaseUnit: 'g', purchasePrice: '1.80', usedQuantity: '500', usedUnit: 'g' },
    { id: 'sugar', name: 'Brown sugar', purchaseQuantity: '1000', purchaseUnit: 'g', purchasePrice: '1.60', usedQuantity: '250', usedUnit: 'g' },
    { id: 'butter', name: 'Butter', purchaseQuantity: '250', purchaseUnit: 'g', purchasePrice: '2.20', usedQuantity: '150', usedUnit: 'g' },
    { id: 'eggs', name: 'Eggs', purchaseQuantity: '12', purchaseUnit: 'unit', purchasePrice: '3.60', usedQuantity: '3', usedUnit: 'unit' },
    { id: 'chips', name: 'Chocolate chips', purchaseQuantity: '500', purchaseUnit: 'g', purchasePrice: '4.50', usedQuantity: '200', usedUnit: 'g' },
  ],
  packagingPerUnit: '0.12', laborPerBatch: '3.60', overheadPerBatch: '1.00', unitsProduced: '12', targetMargin: '40',
};

export function emptyRecipe(): RecipeInput {
  return {
    ingredients: [{ id: crypto.randomUUID(), name: '', purchaseQuantity: '', purchaseUnit: 'g', purchasePrice: '', usedQuantity: '', usedUnit: 'g' }],
    packagingPerUnit: '0', laborPerBatch: '0', overheadPerBatch: '0', unitsProduced: '', targetMargin: '40',
  };
}
