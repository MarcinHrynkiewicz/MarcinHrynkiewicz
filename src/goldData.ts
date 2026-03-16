export interface GoldDataPoint {
  date: string;
  price: number;
  change: number;
}

// Dane historyczne kursu złota (XAU/USD) - luty/marzec 2026
export const goldData: GoldDataPoint[] = [
  { date: "17 Lut", price: 4872.30, change: 0.45 },
  { date: "18 Lut", price: 4915.60, change: 0.89 },
  { date: "19 Lut", price: 4953.20, change: 0.77 },
  { date: "20 Lut", price: 4988.40, change: 0.71 },
  { date: "21 Lut", price: 5024.10, change: 0.72 },
  { date: "24 Lut", price: 5041.80, change: 0.35 },
  { date: "25 Lut", price: 5061.20, change: 0.38 },
  { date: "26 Lut", price: 5048.70, change: -0.25 },
  { date: "27 Lut", price: 5082.50, change: 0.67 },
  { date: "28 Lut", price: 5103.90, change: 0.42 },
  { date: "3 Mar", price: 5128.40, change: 0.48 },
  { date: "4 Mar", price: 5154.60, change: 0.51 },
  { date: "5 Mar", price: 5183.20, change: 0.55 },
  { date: "6 Mar", price: 5201.80, change: 0.36 },
  { date: "7 Mar", price: 5224.30, change: 0.43 },
  { date: "10 Mar", price: 5234.00, change: 0.19 },
  { date: "11 Mar", price: 5198.40, change: -0.68 },
  { date: "12 Mar", price: 5163.70, change: -0.66 },
  { date: "13 Mar", price: 5098.50, change: -1.26 },
  { date: "16 Mar", price: 5026.24, change: -1.41 },
];

export const minPrice = Math.min(...goldData.map(d => d.price));
export const maxPrice = Math.max(...goldData.map(d => d.price));
export const priceRange = maxPrice - minPrice;
export const startPrice = goldData[0].price;
export const endPrice = goldData[goldData.length - 1].price;
export const totalChange = ((endPrice - startPrice) / startPrice) * 100;
