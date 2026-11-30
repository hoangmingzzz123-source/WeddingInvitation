// Known local covers only. Customer photos retain their original URL.
const sources:Record<string,readonly [string,number,number]> = {
  "/images/vietnam/wedding-19791963.webp": [
    "/images/mobile/wedding-19791963-640.webp",
    640,
    1400
  ],
  "/images/vietnam/wedding-34481898.webp": [
    "/images/mobile/wedding-34481898-640.webp",
    639,
    1065
  ],
  "/images/vietnam/wedding-7216412.webp": [
    "/images/mobile/wedding-7216412-640.webp",
    640,
    1600
  ],
  "/images/vietnam/wedding-36630693.webp": [
    "/images/mobile/wedding-36630693-640.webp",
    640,
    1067
  ],
  "/images/vietnam/wedding-36647816.webp": [
    "/images/mobile/wedding-36647816-640.webp",
    640,
    1200
  ],
  "/images/vietnam/wedding-35343290.webp": [
    "/images/mobile/wedding-35343290-640.webp",
    626,
    1044
  ],
  "/images/vietnam/wedding-12409630.webp": [
    "/images/mobile/wedding-12409630-640.webp",
    640,
    1067
  ],
  "/images/vietnam/wedding-35343297.webp": [
    "/images/mobile/wedding-35343297-640.webp",
    640,
    1067
  ],
  "/images/vietnam/wedding-38776686.webp": [
    "/images/mobile/wedding-38776686-640.webp",
    640,
    1066
  ],
  "/images/editorial/bride-portrait.webp": [
    "/images/mobile/bride-portrait-640.webp",
    640,
    933
  ],
  "/images/vietnam/wedding-9061879.webp": [
    "/images/mobile/wedding-9061879-640.webp",
    640,
    1600
  ],
  "/images/vietnam/wedding-34949949.webp": [
    "/images/mobile/wedding-34949949-640.webp",
    619,
    1032
  ]
};
export function weddingImageSrcSet(src:string){const item=sources[src];return item?`${item[0]} ${item[1]}w, ${src} ${item[2]}w`:undefined;}

export const weddingMobileImage=(src:string)=>sources[src]?.[0];
