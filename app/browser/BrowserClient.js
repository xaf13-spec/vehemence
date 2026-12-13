"use client";
import {useEffect,useRef,useState} from "react";
export default function BrowserClient(){
 const [pages,setPages]=useState([]),[address,setAddress]=useState(""),[result,setResult]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const request=useRef(null);
 useEffect(()=>{const controller=new AbortController();fetch("/api/browser/approved",{signal:controller.signal,cache:"no-store"}).then(async r=>{const data=await r.json();if(!r.ok)throw Error(data.error);setPages(data.pages);setAddress(data.pages[0]||"")}).catch(e=>{if(e.name!=="AbortError")setError(e.message||"Unable to load approved pages.")});return()=>{controller.abort();request.current?.abort()}},[]);
 async function open(url){
  if(!url||!pages.includes(url))return;
  request.current?.abort();const controller=new AbortController();request.current=controller;setBusy(true);setError("");setResult(null);
  try{const response=await fetch("/api/browser/approved?page="+encodeURIComponent(url),{signal:controller.signal,cache:"no-store"});const data=await response.json();if(!response.ok)throw Error(data.error);if(request.current===controller)setResult(data)}
  catch(e){if(e.name!=="AbortError"&&request.current===controller)setError(e.message||"Unable to load page.")}
  finally{if(request.current===controller)setBusy(false)}
 }
 function home(){request.current?.abort();request.current=null;setBusy(false);setResult(null);setError("")}
 return <main className="browser-shell browser-iframe-shell"><header className="browser-heading"><div className="browser-heading-copy"><p className="eyebrow">VEHEMENCE / WEB</p><h1>Browser</h1><p>Approved page reader</p></div></header><section className="browser-window"><form className="browser-toolbar" onSubmit={e=>{e.preventDefault();open(address)}}><button type="button" className="browser-toolbar-button" aria-label="Home" onClick={home}>⌂</button><button type="button" className="browser-toolbar-button" aria-label="Reload" disabled={busy||!result} onClick={()=>open(result.url)}>↻</button><select className="browser-address" aria-label="Approved website" value={address} onChange={e=>setAddress(e.target.value)}>{pages.length===0&&<option value="">No approved pages</option>}{pages.map(p=><option key={p} value={p}>{p}</option>)}</select><button className="browser-go" disabled={busy||!address}>{busy?"Loading…":"Go"}</button></form>{error&&<p className="browser-error" role="alert">{error}</p>}{result?<article className="browser-approved-reader"><p className="eyebrow">{result.url}</p><pre>{result.text||"No readable text returned."}</pre></article>:<div className="browser-empty"><h2>{busy?"Loading page…":"Approved websites"}</h2><p>Choose a permitted page. This reader displays text only and does not load scripts, media, logins or redirects.</p></div>}</section></main>
}
