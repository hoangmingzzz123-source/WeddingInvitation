export type RouteStyleGroup='catalogue'|'editor';
export function routeStyleGroup(path:string):RouteStyleGroup {
  return /^\/(admin|demo|invite|preview|tao-thiep)(\/|$)/.test(path)?'editor':'catalogue';
}
export const routeStyleHref=(group:RouteStyleGroup)=>'/route-styles/'+group+'-v9-1.css';

// Each page group is a complete ordered bundle. Swap them rather than
// accumulating duplicate style rules during SPA navigation. React places its
// precedence-managed release sheets before the static entry CSS. Keep the
// original cascade by appending the route bundle after the entry stylesheet.
let active:{group:RouteStyleGroup;link:HTMLLinkElement}|undefined;
let pending:{group:RouteStyleGroup;link:HTMLLinkElement;promise:Promise<void>;cancel:()=>void}|undefined;
export function loadRouteStyles(group:RouteStyleGroup):Promise<void>{
  if(pending?.group===group)return pending.promise;
  pending?.cancel();
  if(active?.group===group)return Promise.resolve();
  const link=document.createElement('link');
  link.rel='stylesheet';link.href=routeStyleHref(group);
  link.dataset.mpRouteStyles=group;
  let cancel:()=>void=()=>{};
  const promise=new Promise<void>((resolve,reject)=>{
    let finished=false;
    const dispose=()=>{link.onload=null;link.onerror=null;window.clearTimeout(timer);};
    const fail=(message:string)=>{if(finished)return;finished=true;dispose();link.remove();if(pending?.link===link)pending=undefined;reject(new Error(message));};
    const timer=window.setTimeout(()=>fail('Quá thời gian tải giao diện.'),18000);
    cancel=()=>fail('Đã chuyển trang.');
    link.onload=()=>{if(finished)return;finished=true;dispose();active?.link.remove();active={group,link};if(pending?.link===link)pending=undefined;resolve();};
    link.onerror=()=>fail('Chưa tải được giao diện. Vui lòng thử lại.');
  });
  pending={group,link,promise,cancel};
  document.head.appendChild(link);
  return promise;
}
