import { describe, expect, it } from 'vitest';
import { calculateRecipe, convertAmount, roundUpToCent, sampleRecipe, type RecipeInput } from './costing';

const clone = (): RecipeInput => structuredClone(sampleRecipe);

describe('recipe costing', () => {
  it('matches the validated spreadsheet example', () => {
    const result = calculateRecipe(clone());
    expect(result.errors).toEqual({});
    expect(result.calculation?.ingredientsTotal).toBeCloseTo(5.32);
    expect(result.calculation?.batchCost).toBeCloseTo(11.36);
    expect(result.calculation?.unitCost).toBeCloseTo(11.36 / 12);
    expect(result.calculation?.suggestedPrice).toBe(1.58);
    expect(result.calculation?.suggestedBatchProfit).toBeCloseTo(7.60);
  });

  it('converts mass, volume, and multiple packages', () => {
    expect(convertAmount(250, 'g', 'kg')).toBe(.25);
    expect(convertAmount(1.5, 'kg', 'g')).toBe(1500);
    expect(convertAmount(250, 'ml', 'L')).toBe(.25);
    expect(convertAmount(2, 'L', 'ml')).toBe(2000);
    const recipe = clone();
    recipe.ingredients = [{ id: 'x', name: 'Flour', purchaseQuantity: '1', purchaseUnit: 'kg', purchasePrice: '2', usedQuantity: '2500', usedUnit: 'g' }];
    expect(calculateRecipe(recipe).calculation?.ingredientCosts.x).toBe(5);
  });

  it('rejects incompatible or incomplete ingredients', () => {
    const recipe = clone();
    recipe.ingredients[0].usedUnit = 'ml';
    expect(calculateRecipe(recipe).errors['flour.usedUnit']).toBe('incompatible');
    recipe.ingredients[0].usedUnit = 'g';
    recipe.ingredients[0].purchasePrice = '';
    expect(calculateRecipe(recipe).errors['flour.purchasePrice']).toBe('nonnegative');
  });

  it('rejects invalid yields, margins, and negative values without NaN', () => {
    const recipe = clone();
    recipe.unitsProduced = '1.5';
    recipe.targetMargin = '100';
    recipe.laborPerBatch = '-1';
    recipe.ingredients[0].purchasePrice = 'hello';
    const result = calculateRecipe(recipe);
    expect(result.calculation).toBeNull();
    expect(result.errors.unitsProduced).toBe('wholePositive');
    expect(result.errors.targetMargin).toBe('margin');
    expect(result.errors.laborPerBatch).toBe('nonnegative');
    expect(result.errors['flour.purchasePrice']).toBe('nonnegative');
  });

  it('distinguishes margin from markup and rounds up to cents', () => {
    const recipe = clone();
    recipe.ingredients = [{ id: 'x', name: 'Ingredient', purchaseQuantity: '1', purchaseUnit: 'unit', purchasePrice: '1', usedQuantity: '1', usedUnit: 'unit' }];
    recipe.packagingPerUnit = '0'; recipe.laborPerBatch = '0'; recipe.overheadPerBatch = '0'; recipe.unitsProduced = '1'; recipe.targetMargin = '40';
    expect(calculateRecipe(recipe).calculation?.suggestedPrice).toBe(1.67);
    expect(roundUpToCent(1.23)).toBe(1.23);
    expect(roundUpToCent(1.231)).toBe(1.24);
  });

  it('allows zero purchase price but rejects blank price', () => {
    const recipe = clone();
    recipe.ingredients[0].purchasePrice = '0';
    expect(calculateRecipe(recipe).calculation).not.toBeNull();
    recipe.ingredients[0].purchasePrice = '';
    expect(calculateRecipe(recipe).errors['flour.purchasePrice']).toBe('nonnegative');
  });
});
