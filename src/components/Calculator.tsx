import { useMemo, useState } from 'react';
import { calculateRecipe, emptyRecipe, sampleRecipe, type IngredientInput, type RecipeInput, type Unit } from '../lib/costing';

type Locale = 'en' | 'es';
type Currency = 'USD' | 'CLP' | 'EUR' | 'MXN' | 'GBP' | 'CAD' | 'AUD' | 'PEN' | 'COP' | 'BRL';
const currencies: Currency[] = ['USD', 'CLP', 'EUR', 'MXN', 'GBP', 'CAD', 'AUD', 'PEN', 'COP', 'BRL'];
const units: Unit[] = ['kg', 'g', 'L', 'ml', 'unit'];

const copy = {
  en: {
    eyebrow: 'FREE RECIPE COST CALCULATOR', title: 'Know your costs. Price with confidence.',
    intro: 'Enter what you pay for each package and how much the recipe uses. Your batch cost and suggested price update as you type.',
    sample: 'Fictional example loaded', currency: 'Display currency', currencyNote: 'Currency changes labels only. It does not convert exchange rates.',
    load: 'Load example', clear: 'Clear calculator', ingredients: 'Ingredients', add: 'Add ingredient', remove: 'Remove ingredient',
    name: 'Ingredient', bought: 'Amount bought', buyUnit: 'Bought in', buyPrice: 'Package price', used: 'Amount used', useUnit: 'Used in', cost: 'Ingredient cost',
    costs: 'Other batch costs', packaging: 'Packaging per unit', labor: 'Labor per batch', overhead: 'Overhead per batch', yield: 'Units produced', margin: 'Target profit margin (%)',
    results: 'Your pricing snapshot', batch: 'Total batch cost', unit: 'Cost per unit', suggested: 'Suggested price per unit', unitProfit: 'Estimated profit per unit', batchProfit: 'Estimated batch profit',
    breakdown: 'Cost breakdown', food: 'Ingredients', packs: 'Packaging', laborLabel: 'Labor', overheadLabel: 'Overhead',
    unavailable: 'Complete the highlighted fields to see your price.', valid: 'Ready to price',
    errors: { required: 'Enter a name.', positive: 'Enter a number greater than zero.', nonnegative: 'Enter zero or a positive number.', incompatible: 'Use compatible metric units.', wholePositive: 'Enter a positive whole number.', margin: 'Enter a margin from 0 to below 100%.', atLeastOne: 'Add at least one ingredient.' },
    unitName: 'unit', note: 'Metric conversion supports kg ↔ g and L ↔ ml. Unit counts only convert to units. Using more than one package is allowed.',
    marginNote: 'Margin is profit ÷ selling price. A 40% margin is different from adding a 40% markup to cost.',
  },
  es: {
    eyebrow: 'CALCULADORA GRATUITA DE COSTOS', title: 'Conoce tus costos. Define precios con claridad.',
    intro: 'Ingresa cuánto pagas por cada envase y cuánto utiliza la receta. El costo de la tanda y el precio sugerido se actualizan al escribir.',
    sample: 'Ejemplo ficticio cargado', currency: 'Moneda de presentación', currencyNote: 'La moneda solo cambia la etiqueta. No convierte tipos de cambio.',
    load: 'Cargar ejemplo', clear: 'Limpiar calculadora', ingredients: 'Ingredientes', add: 'Agregar ingrediente', remove: 'Eliminar ingrediente',
    name: 'Ingrediente', bought: 'Cantidad comprada', buyUnit: 'Unidad de compra', buyPrice: 'Precio del envase', used: 'Cantidad utilizada', useUnit: 'Unidad utilizada', cost: 'Costo del ingrediente',
    costs: 'Otros costos de la tanda', packaging: 'Envase por unidad', labor: 'Mano de obra por tanda', overhead: 'Gastos indirectos por tanda', yield: 'Unidades producidas', margin: 'Margen de ganancia deseado (%)',
    results: 'Resumen de precios', batch: 'Costo total de la tanda', unit: 'Costo por unidad', suggested: 'Precio sugerido por unidad', unitProfit: 'Ganancia estimada por unidad', batchProfit: 'Ganancia estimada de la tanda',
    breakdown: 'Desglose de costos', food: 'Ingredientes', packs: 'Envases', laborLabel: 'Mano de obra', overheadLabel: 'Indirectos',
    unavailable: 'Completa los campos señalados para ver el precio.', valid: 'Lista para costear',
    errors: { required: 'Escribe un nombre.', positive: 'Ingresa un número mayor que cero.', nonnegative: 'Ingresa cero o un número positivo.', incompatible: 'Usa unidades métricas compatibles.', wholePositive: 'Ingresa un entero positivo.', margin: 'Ingresa un margen desde 0 hasta menos de 100%.', atLeastOne: 'Agrega al menos un ingrediente.' },
    unitName: 'unidad', note: 'La conversión métrica admite kg ↔ g y L ↔ ml. Las unidades solo se convierten a unidades. Puedes usar más de un envase.',
    marginNote: 'El margen es ganancia ÷ precio de venta. Un margen de 40% es distinto de sumar 40% de recargo al costo.',
  },
} as const;

function localizedSample(locale: Locale): RecipeInput {
  const recipe = structuredClone(sampleRecipe);
  if (locale === 'es') {
    const names = ['Harina de avena', 'Azúcar rubia', 'Mantequilla', 'Huevos', 'Chips de chocolate'];
    recipe.ingredients.forEach((row, i) => { row.name = names[i]; });
  }
  return recipe;
}

export default function Calculator({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [recipe, setRecipe] = useState<RecipeInput>(() => localizedSample(locale));
  const [currency, setCurrency] = useState<Currency>(locale === 'es' ? 'CLP' : 'USD');
  const [isSample, setIsSample] = useState(true);
  const result = useMemo(() => calculateRecipe(recipe), [recipe]);
  const calc = result.calculation;
  const format = (amount: number) => new Intl.NumberFormat(locale === 'es' ? 'es-CL' : 'en-US', {
    style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(amount);

  function changeRecipe<K extends keyof RecipeInput>(key: K, value: RecipeInput[K]) {
    setRecipe(current => ({ ...current, [key]: value })); setIsSample(false);
  }
  function changeIngredient(id: string, key: keyof IngredientInput, value: string) {
    setRecipe(current => ({ ...current, ingredients: current.ingredients.map(row => row.id === id ? { ...row, [key]: value } : row) }));
    setIsSample(false);
  }
  function addIngredient() {
    setRecipe(current => ({ ...current, ingredients: [...current.ingredients, { id: crypto.randomUUID(), name: '', purchaseQuantity: '', purchaseUnit: 'g', purchasePrice: '', usedQuantity: '', usedUnit: 'g' }] }));
    setIsSample(false);
  }
  function removeIngredient(id: string) {
    setRecipe(current => ({ ...current, ingredients: current.ingredients.filter(row => row.id !== id) }));
    setIsSample(false);
  }
  function textField(label: string, value: string, onChange: (value: string) => void, error?: string, extraClass = '') {
    return <label className={`field ${extraClass}`}>
      <span>{label}</span>
      <input value={value} onChange={event => onChange(event.target.value)} inputMode="decimal" aria-invalid={Boolean(error)} className={error ? 'invalid' : ''} />
      {error && <small role="alert">{t.errors[error as keyof typeof t.errors]}</small>}
    </label>;
  }
  function unitField(label: string, value: Unit, onChange: (value: Unit) => void, error?: string) {
    return <label className="field"><span>{label}</span><select value={value} onChange={event => onChange(event.target.value as Unit)} aria-invalid={Boolean(error)}>
      {units.map(unit => <option key={unit} value={unit}>{unit === 'unit' ? t.unitName : unit}</option>)}
    </select>{error && <small role="alert">{t.errors[error as keyof typeof t.errors]}</small>}</label>;
  }

  return <section className="calculator-shell" id="calculator" aria-labelledby="calculator-title">
    <div className="calc-heading"><div><p className="eyebrow">{t.eyebrow}</p><h2 id="calculator-title">{t.title}</h2><p>{t.intro}</p></div>
      <div className="calculator-actions"><button type="button" className="button button-secondary" onClick={() => { setRecipe(localizedSample(locale)); setIsSample(true); }}>{t.load}</button><button type="button" className="button button-plain" onClick={() => { setRecipe(emptyRecipe()); setIsSample(false); }}>{t.clear}</button></div>
    </div>
    <div className="calc-toolbar"><span className="status-pill">{isSample ? t.sample : calc ? t.valid : t.unavailable}</span><label className="currency-select"><span>{t.currency}</span><select value={currency} onChange={e => setCurrency(e.target.value as Currency)}>{currencies.map(code => <option key={code}>{code}</option>)}</select></label></div>
    <p className="subtle-note">{t.currencyNote}</p>
    <div className="calculator-layout">
      <div className="calculator-form">
        <div className="section-heading"><h3>{t.ingredients}</h3><button type="button" className="add-button" onClick={addIngredient}>+ {t.add}</button></div>
        {result.errors.ingredients && <p role="alert" className="form-error">{t.errors.atLeastOne}</p>}
        <div className="ingredient-list">{recipe.ingredients.map((row, index) => <fieldset className="ingredient-card" key={row.id}>
          <legend>{t.name} {index + 1}</legend>
          <button type="button" className="remove-button" onClick={() => removeIngredient(row.id)} aria-label={`${t.remove} ${index + 1}`}>×</button>
          <div className="ingredient-grid">
            {textField(t.name, row.name, value => changeIngredient(row.id, 'name', value), result.errors[`${row.id}.name`], 'name-field')}
            {textField(t.bought, row.purchaseQuantity, value => changeIngredient(row.id, 'purchaseQuantity', value), result.errors[`${row.id}.purchaseQuantity`])}
            {unitField(t.buyUnit, row.purchaseUnit, value => changeIngredient(row.id, 'purchaseUnit', value))}
            {textField(t.buyPrice, row.purchasePrice, value => changeIngredient(row.id, 'purchasePrice', value), result.errors[`${row.id}.purchasePrice`])}
            {textField(t.used, row.usedQuantity, value => changeIngredient(row.id, 'usedQuantity', value), result.errors[`${row.id}.usedQuantity`])}
            {unitField(t.useUnit, row.usedUnit, value => changeIngredient(row.id, 'usedUnit', value), result.errors[`${row.id}.usedUnit`])}
          </div>
          <div className="ingredient-cost"><span>{t.cost}</span><strong>{calc ? format(calc.ingredientCosts[row.id] ?? 0) : '—'}</strong></div>
        </fieldset>)}</div>
        <p className="subtle-note">{t.note}</p>
        <div className="section-heading"><h3>{t.costs}</h3></div>
        <div className="batch-fields">
          {textField(t.packaging, recipe.packagingPerUnit, value => changeRecipe('packagingPerUnit', value), result.errors.packagingPerUnit)}
          {textField(t.labor, recipe.laborPerBatch, value => changeRecipe('laborPerBatch', value), result.errors.laborPerBatch)}
          {textField(t.overhead, recipe.overheadPerBatch, value => changeRecipe('overheadPerBatch', value), result.errors.overheadPerBatch)}
          {textField(t.yield, recipe.unitsProduced, value => changeRecipe('unitsProduced', value), result.errors.unitsProduced)}
          {textField(t.margin, recipe.targetMargin, value => changeRecipe('targetMargin', value), result.errors.targetMargin)}
        </div>
        <p className="subtle-note">{t.marginNote}</p>
      </div>
      <aside className="results-card" aria-live="polite" aria-atomic="true"><div className="results-top"><span className="eyebrow">{t.results}</span><div className="results-orb">↗</div></div>
        {calc ? <><p className="result-label">{t.suggested}</p><p className="hero-price">{format(calc.suggestedPrice)}</p><div className="result-divider" />
          <dl className="metrics"><div><dt>{t.batch}</dt><dd>{format(calc.batchCost)}</dd></div><div><dt>{t.unit}</dt><dd>{format(calc.unitCost)}</dd></div><div><dt>{t.unitProfit}</dt><dd>{format(calc.suggestedProfitPerUnit)}</dd></div><div><dt>{t.batchProfit}</dt><dd>{format(calc.suggestedBatchProfit)}</dd></div></dl>
          <h4>{t.breakdown}</h4><dl className="breakdown"><div><dt>{t.food}</dt><dd>{format(calc.ingredientsTotal)}</dd></div><div><dt>{t.packs}</dt><dd>{format(calc.packagingTotal)}</dd></div><div><dt>{t.laborLabel}</dt><dd>{format(calc.laborTotal)}</dd></div><div><dt>{t.overheadLabel}</dt><dd>{format(calc.overheadTotal)}</dd></div></dl></> : <p className="empty-result">{t.unavailable}</p>}
      </aside>
    </div>
  </section>;
}
