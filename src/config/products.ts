export const shopUrl = 'https://denisecebrian.gumroad.com';

// Add the verified Gumroad product URLs when they are published. Until then,
// calls to action lead to the store rather than an invented product page.
export const products = {
  en: {
    name: 'Recipe Cost Calculator & Profit Tracker',
    price: 'USD 5.49',
    url: 'https://denisecebrian.gumroad.com/l/recipe-cost-calculator' as string | null,
  },
  es: {
    name: 'Calculadora de Costos de Recetas y Rentabilidad',
    price: 'USD 3.99',
    url: 'https://denisecebrian.gumroad.com/l/calculadora-costos-recetas' as string | null,
  },
} as const;

export function productUrl(locale: 'en' | 'es') {
  return products[locale].url ?? shopUrl;
}
