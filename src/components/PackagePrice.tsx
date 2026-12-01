import {useEffect,useSyncExternalStore} from 'react';
import {defaultPackagePrices,effectivePrice,formatPrice,pricesFromRow,type PackagePriceRow} from '../data/packagePrices';
import type {TemplateTier} from '../data/templates';
import {getSitePackagePriceRow} from '../lib/supabaseRest';
type Snapshot={prices:typeof defaultPackagePrices;state:'initial'|'ready'|'fallback'};
const initial:Snapshot={prices:defaultPackagePrices,state:'initial'};
let snapshot=initial;
let pending:Promise<void>|undefined;
let lastRead=0;
const listeners=new Set<()=>void>();
const subscribe=(listener:()=>void)=>{listeners.add(listener);return ()=>{listeners.delete(listener);};};
const publish=(value:Snapshot)=>{snapshot=value;listeners.forEach(listener=>listener());};
export function applyPublicPrices(row:PackagePriceRow){lastRead=Date.now();publish({prices:pricesFromRow(row),state:'ready'});}
export function refreshPublicPrices(){
  if(pending)return pending;
  pending=getSitePackagePriceRow().then(applyPublicPrices).catch(()=>{lastRead=Date.now();if(snapshot.state!=='ready')publish({prices:defaultPackagePrices,state:'fallback'});}).finally(()=>{pending=undefined;});
  return pending;
}
export function usePackagePrices(){
  const result=useSyncExternalStore(subscribe,()=>snapshot,()=>initial);
  useEffect(()=>{if(Date.now()-lastRead>30_000)void refreshPublicPrices();},[]);
  return result.prices;
}
export function useTierPrice(tier:TemplateTier){return formatPrice(effectivePrice(usePackagePrices(),tier));}
export function PackagePrice({tier,compact=false}:{tier:TemplateTier;compact?:boolean}){
  const prices=usePackagePrices();
  const {original,sale}=prices[tier];
  const discounted=sale!==null&&sale<original;
  return <span className={'mp-package-price'+(compact?' mp-package-price--compact':'')}><strong>{formatPrice(effectivePrice(prices,tier))}</strong>{discounted&&<span className="mp-package-price-old"><del aria-label={'Giá gốc '+formatPrice(original)}>{formatPrice(original)}</del>{!compact&&<small>-{Math.round((1-sale/original)*100)}%</small>}</span>}</span>;
}
