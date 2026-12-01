import {useEffect,useState,type ReactNode} from 'react';
import {loadRouteStyles,routeStyleGroup,type RouteStyleGroup} from '../utils/routeStyles';
export function RouteStyleGate({route,fallback,children}:{route:string;fallback:ReactNode;children:ReactNode}){
  const group=routeStyleGroup(route);
  const [ready,setReady]=useState<RouteStyleGroup>();
  const [failure,setFailure]=useState('');
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    let cancelled=false;
    setFailure('');
    loadRouteStyles(group).then(()=>{if(!cancelled)setReady(group);},e=>{if(!cancelled)setFailure(e instanceof Error?e.message:'Chưa tải được giao diện.');});
    return()=>{cancelled=true;};
  },[group,retry]);
  // Stay on the lightweight loader until the required CSS is present; avoid
  // a flash of unstyled invitation while the user opens their card.
  if(ready!==group)return failure?<main className="route-loader" role="alert"><p>{failure}</p><button type="button" onClick={()=>{setFailure('');setRetry(v=>v+1);}}>Tải lại giao diện</button></main>:fallback;
  return <>{children}</>;
}
