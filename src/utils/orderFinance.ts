import type { CustomerOrderFinance, CustomerOrderPayment } from '../lib/supabaseRest';
import type { CustomerStatus } from '../types/admin';

export const paymentNetByOrder=(payments:readonly CustomerOrderPayment[])=>{
  const totals=new Map<string,number>();
  for(const p of payments)totals.set(p.order_id,(totals.get(p.order_id)??0)+(p.kind==='receipt'?1:-1)*Number(p.amount));
  return totals;
};
export function cashSummary(orders:readonly CustomerOrderFinance[],payments:readonly CustomerOrderPayment[],month:string,statuses:ReadonlyMap<string,CustomerStatus>){
  const monthly=payments.filter(p=>p.paid_on.startsWith(month));
  const received=monthly.filter(p=>p.kind==='receipt').reduce((n,p)=>n+Number(p.amount),0);
  const refunded=monthly.filter(p=>p.kind==='refund').reduce((n,p)=>n+Number(p.amount),0);
  const totals=paymentNetByOrder(payments);
  const confirmed=orders.filter(o=>o.customer_id&&(['confirmed','completed'] as CustomerStatus[]).includes(statuses.get(o.customer_id)!));
  return {received,refunded,net:received-refunded,quote:confirmed.reduce((n,o)=>n+Number(o.quoted_amount),0),outstanding:confirmed.reduce((n,o)=>n+Math.max(0,Number(o.quoted_amount)-(totals.get(o.id)??0)),0)};
}
export function cashTrend(payments:readonly CustomerOrderPayment[],month:string){
  const [year,m]=month.split('-').map(Number);
  return Array.from({length:6},(_,i)=>{const key=new Date(Date.UTC(year,m-1-5+i,1)).toISOString().slice(0,7);const rows=payments.filter(p=>p.paid_on.startsWith(key));return {key,received:rows.filter(p=>p.kind==='receipt').reduce((sum,p)=>sum+Number(p.amount),0),refunded:rows.filter(p=>p.kind==='refund').reduce((sum,p)=>sum+Number(p.amount),0)};});
}
