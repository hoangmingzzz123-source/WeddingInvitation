import {useCallback,useReducer} from 'react';
export const MAX_DRAFT_HISTORY=30;
export type History<T>={past:T[];present:T;future:T[];group?:string;at:number};
export type HistoryAction<T>={type:'edit';update:T|((current:T)=>T);group?:string;at:number}|{type:'undo'}|{type:'redo'};
export function createHistory<T>(present:T):History<T>{return {past:[],present,future:[],at:0};}
function unchanged<T>(a:T,b:T){
  if(Object.is(a,b))return true;
  if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;
  const left=Object.keys(a),right=Object.keys(b);
  return left.length===right.length&&left.every(key=>Object.is((a as Record<string,unknown>)[key],(b as Record<string,unknown>)[key]));
}
export function historyReducer<T>(state:History<T>,action:HistoryAction<T>):History<T>{
  if(action.type==='undo'){
    if(!state.past.length)return state;
    return {past:state.past.slice(0,-1),present:state.past.at(-1)!,future:[state.present,...state.future].slice(0,MAX_DRAFT_HISTORY),at:0};
  }
  if(action.type==='redo'){
    if(!state.future.length)return state;
    return {past:[...state.past,state.present].slice(-MAX_DRAFT_HISTORY),present:state.future[0],future:state.future.slice(1),at:0};
  }
  const next=typeof action.update==='function'?(action.update as (current:T)=>T)(state.present):action.update;
  if(unchanged(state.present,next))return state;
  const coalesced=state.past.length>0&&state.future.length===0&&Boolean(action.group)&&state.group===action.group&&action.at>=state.at&&action.at-state.at<=650;
  return {past:coalesced?state.past:[...state.past,state.present].slice(-MAX_DRAFT_HISTORY),present:next,future:[],group:action.group,at:action.at};
}
export function useDraftHistory<T>(initialize:()=>T){
  const [history,dispatch]=useReducer(historyReducer<T>,undefined,()=>createHistory(initialize()));
  const set=useCallback((update:T|((current:T)=>T),group?:string)=>dispatch({type:'edit',update,group,at:Date.now()}),[]);
  const undo=useCallback(()=>dispatch({type:'undo'}),[]);
  const redo=useCallback(()=>dispatch({type:'redo'}),[]);
  return {draft:history.present,setDraft:set,undo,redo,canUndo:history.past.length>0,canRedo:history.future.length>0};
}
