const channels = ['facebook','zalo','tiktok','google','instagram','youtube','referral','direct'] as const;
export type MarketingSource = typeof channels[number];
export function normalizeMarketingSource(value: unknown): MarketingSource | undefined {
  if(typeof value!=='string')return;
  const clean=value.trim().toLowerCase();
  return channels.find(c=>c===clean);
}
export function rememberMarketingSource() {
  if(typeof window==='undefined')return;
  try {
    const tagged = normalizeMarketingSource(new URLSearchParams(window.location.search).get('utm_source'));
    if(tagged){sessionStorage.setItem('mp-source',tagged);return;}
    if(sessionStorage.getItem('mp-source'))return;
    let source: MarketingSource='direct';
    if(document.referrer){
      const host=new URL(document.referrer).hostname.toLowerCase();
      const match=channels.find(c=>!['direct','referral'].includes(c)&&(host===c+'.com'||host.endsWith('.'+c+'.com')||(c==='zalo'&&(host==='zalo.me'||host.endsWith('.zalo.me')))));
      source=match??'referral';
    }
    sessionStorage.setItem('mp-source',source);
  }catch{}
}
export function marketingSource(): string {
  try{rememberMarketingSource();return normalizeMarketingSource(sessionStorage.getItem('mp-source'))??'direct';}catch{return 'direct';}
}
