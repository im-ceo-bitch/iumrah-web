"use client";
import {useEffect,useState} from 'react';
import type {Airport} from '@/lib/airports/types';
import {useSiteLocale} from '@/components/site/SiteLocaleProvider';
import {Symbol} from '@/components/design/Symbol';
import styles from './ConfiguratorAirportPicker.module.css';
export function ConfiguratorAirportPicker({value,onPick}:{value:string;onPick:(code:string)=>void}){
 const {locale}=useSiteLocale();
 const copy=locale==='ru'?['Все аэропорты','Город или аэропорт','Поиск…','Поиск недоступен','Аэропорты не найдены','Закрыть']:locale==='uz'?['Barcha aeroportlar','Shahar yoki aeroport','Qidirilmoqda…','Qidiruv mavjud emas','Aeroportlar topilmadi','Yopish']:locale==='uz-Cyrl'?['Барча аэропортлар','Шаҳар ёки аэропорт','Қидирилмоқда…','Қидирув мавжуд эмас','Аэропортлар топилмади','Ёпиш']:['All airports','City or airport','Searching…','Search unavailable','No airports found','Close'];
 const [open,setOpen]=useState(false),[query,setQuery]=useState(''),[result,setResult]=useState<{query:string;rows:Airport[];error:boolean}|null>(null);
 const q=query.trim();const current=result?.query===q?result:null;
 useEffect(()=>{
  if(!open||!q)return;
  const controller=new AbortController();
  const timer=window.setTimeout(()=>{void fetch(`/api/airports?q=${encodeURIComponent(q)}&limit=12`,{signal:controller.signal,cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();const payload=await r.json() as {airports?:Airport[]};if(!Array.isArray(payload.airports))throw Error();if(!controller.signal.aborted)setResult({query:q,rows:payload.airports.filter(a=>/^[A-Z]{3}$/.test(a.iata)&&!['JED','MED'].includes(a.iata)),error:false})}).catch(()=>{if(!controller.signal.aborted)setResult({query:q,rows:[],error:true})})},250);
  return()=>{controller.abort();window.clearTimeout(timer)};
 },[open,q]);
 return <div className={styles.root}><button type="button" className={styles.trigger} onClick={()=>{setQuery('');setOpen(v=>!v)}} aria-expanded={open}><Symbol name="airplane" size={20}/><span>{copy[0]}</span><b>{value}</b><Symbol name={open?'close':'arrowRight'} size={18}/></button>{open&&<div className={styles.sheet}><label><span>{copy[1]}</span><input type="search" autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder={copy[1]}/></label>{q&&!current&&<p role="status">{copy[2]}</p>}{current?.error&&<p role="alert">{copy[3]}</p>}{current&&!current.error&&!current.rows.length&&<p>{copy[4]}</p>}{current?.rows.map(a=><button type="button" key={a.iata} onClick={()=>{onPick(a.iata);setOpen(false);setQuery('')}}><b>{a.iata}</b><span><strong>{a.city||a.name}</strong><small>{a.name} · {a.country}</small></span>{a.iata===value&&<Symbol name="check" size={17}/>}</button>)}<button type="button" onClick={()=>setOpen(false)}>{copy[5]}</button></div>}</div>
}
