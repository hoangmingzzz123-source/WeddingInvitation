import {useEffect,useRef,useState,type RefObject} from 'react';
const devices={
  phone:{label:'Điện thoại',width:390,height:844},
  tablet:{label:'Tablet',width:768,height:1024},
  desktop:{label:'Máy tính',width:1200,height:800},
} as const;
type Device=keyof typeof devices;
export function StudioDevicePreview({frameRef,title,onLoad}:{frameRef:RefObject<HTMLIFrameElement|null>;title:string;onLoad:()=>void}){
  const [device,setDevice]=useState<Device>('phone');
  const [available,setAvailable]=useState(360);
  const host=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const element=host.current;if(!element)return;
    const measure=()=>{const width=element.clientWidth;if(width>0)setAvailable(width);};
    measure();
    const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(measure):null;
    observer?.observe(element);
    window.addEventListener('resize',measure);
    return()=>{observer?.disconnect();window.removeEventListener('resize',measure);};
  },[]);
  const {width,height,label}=devices[device];
  const scale=Math.min(1,Math.max(0.1,available/width));
  return <>
    <div className="creator-device-controls" role="group" aria-label="Kích thước bản xem trước">
      {(Object.keys(devices) as Device[]).map(key=><button key={key} type="button" aria-pressed={device===key} onClick={()=>setDevice(key)}>{devices[key].label}</button>)}
    </div>
    <p className="creator-device-label" role="status">{label} · {width} × {height}px{scale<1?' · thu nhỏ '+Math.round(scale*100)+'%':''}</p>
    <div className="creator-device-host" ref={host}>
      <div className={'creator-device-frame creator-device-frame--'+device} style={{width:width*scale,height:height*scale}}>
        <iframe ref={frameRef} src="/tao-thiep/live" title={title} onLoad={onLoad}
          width={width} height={height} style={{width,height,transform:'scale('+scale+')'}}/>
      </div>
    </div>
  </>;
}
