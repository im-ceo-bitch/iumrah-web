/** Public read-only share bookmarks. Never persist booking-owner credentials here. */
const STORAGE_KEY="iumrah:shared-trip-bookmarks:v1";
export type SharedBookmark={token:string;addedAt:string;start:string|null;end:string|null};
const isToken=(value:unknown):value is string=>typeof value==="string"&&/^[A-Za-z0-9_-]{43}$/.test(value);
export function readSharedBookmarks():SharedBookmark[]{
 if(typeof window==="undefined")return [];
 try{const raw=JSON.parse(window.localStorage.getItem(STORAGE_KEY)||"[]") as unknown;
  if(!Array.isArray(raw))return [];
  return raw.filter((item):item is SharedBookmark=>{
   if(!item||typeof item!=="object")return false;
   const v=item as Partial<SharedBookmark>;
   return isToken(v.token)&&typeof v.addedAt==="string"&&(v.start===null||typeof v.start==="string")&&(v.end===null||typeof v.end==="string");
  }).slice(0,50);
 }catch{return []}
}
export function bookmarkSharedTrip(token:string,dates:{start:string|null;end:string|null}):boolean{
 if(!isToken(token)||typeof window==="undefined")return false;
 const entries=readSharedBookmarks().filter(item=>item.token!==token);
 const value:SharedBookmark={token,addedAt:new Date().toISOString(),start:dates.start?.slice(0,10)||null,end:dates.end?.slice(0,10)||null};
 try{window.localStorage.setItem(STORAGE_KEY,JSON.stringify([value,...entries].slice(0,50)));return true}catch{return false}
}
export function removeSharedBookmark(token:string):void{
 if(!isToken(token)||typeof window==="undefined")return;
 try{window.localStorage.setItem(STORAGE_KEY,JSON.stringify(readSharedBookmarks().filter(item=>item.token!==token)))}catch{/* storage can be disabled */}
}
