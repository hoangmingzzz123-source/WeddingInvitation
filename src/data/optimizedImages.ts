import manifest from './optimizedImages.generated.json' with {type:'json'};
type Variant={src:string;width:number};
const variants=manifest as Record<string,Variant[]>;
// Strict allow-list of static catalogue/demo photos. Never rewrite a customer
// storage URL, signed URL, uploaded draft, data URI or archived export.
export function optimizedImageSrcSet(src:string|undefined) {
  if(!src||!Object.hasOwn(variants,src))return undefined;
  const options=variants[src];
  return options.length>1?options.map(item=>item.src+' '+item.width+'w').join(', '):undefined;
}
export const introPoster='/images/optimized/intro-poster-768.webp';
export const introPosterSrcSet='/images/optimized/intro-poster-480.webp 480w, /images/optimized/intro-poster-768.webp 768w, /images/optimized/intro-poster-1200.webp 1200w';
export const brandLogo='/images/optimized/brand-logo-192.webp';
export const brandLogoSrcSet='/images/optimized/brand-logo-96.webp 96w, /images/optimized/brand-logo-192.webp 192w, /images/optimized/brand-logo-288.webp 288w';
