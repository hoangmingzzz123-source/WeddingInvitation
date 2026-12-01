import type { TemplateTier } from './templates';
export const priceTiers = ['109k','159k','199k'] as const;
export type PackagePrices = Record<TemplateTier,{original:number;sale:number|null}>;
export type PackagePriceRow = {
  id:1; basic_original:number;basic_sale:number|null; premium_original:number;premium_sale:number|null;
  diamond_original:number;diamond_sale:number|null;updated_at:string;
};
export const defaultPackagePrices:PackagePrices = {
  '109k':{original:109000,sale:null},'159k':{original:159000,sale:null},'199k':{original:199000,sale:null},
};
export const tierNames:Record<TemplateTier,string> = {'109k':'Basic','159k':'Premium','199k':'Diamond'};
export const effectivePrice = (prices:PackagePrices,tier:TemplateTier) => prices[tier].sale ?? prices[tier].original;
export const formatPrice = (value:number) => new Intl.NumberFormat('vi-VN').format(value)+'đ';
export function validatePrices(prices:PackagePrices) {
  for (const tier of priceTiers) {
    const {original,sale}=prices[tier];
    if (!Number.isInteger(original)||original<1000||original>1_000_000_000||
      (sale!==null&&(!Number.isInteger(sale)||sale<1000||sale>original))) throw new Error('Giá '+tierNames[tier]+' phải từ 1.000đ, nguyên VNĐ; giá khuyến mãi không vượt giá gốc.');
  }
  return prices;
}
export function pricesFromRow(row:PackagePriceRow):PackagePrices {
  return validatePrices({'109k':{original:row.basic_original,sale:row.basic_sale},'159k':{original:row.premium_original,sale:row.premium_sale},'199k':{original:row.diamond_original,sale:row.diamond_sale}});
}
export function pricesToRow(prices:PackagePrices) {
  validatePrices(prices);
  return {basic_original:prices['109k'].original,basic_sale:prices['109k'].sale,premium_original:prices['159k'].original,premium_sale:prices['159k'].sale,diamond_original:prices['199k'].original,diamond_sale:prices['199k'].sale};
}
export function discountAll(prices:PackagePrices,percent:number):PackagePrices {
  if (!Number.isFinite(percent)||percent<0||percent>=100) throw new Error('Giảm giá chung phải từ 0 đến dưới 100%.');
  return validatePrices(Object.fromEntries(priceTiers.map(t=>[t,{original:prices[t].original,sale:percent===0?null:Math.round(prices[t].original*(1-percent/100))}])) as PackagePrices);
}
export function uniformPrice(prices:PackagePrices,amount:number):PackagePrices {
  return validatePrices(Object.fromEntries(priceTiers.map(t=>[t,{original:prices[t].original,sale:amount===prices[t].original?null:amount}])) as PackagePrices);
}
