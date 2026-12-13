"use client";
import {useEffect,useRef,useState} from "react";
export const utilityApps=[
 {path:"/calculator",name:"Calculator",icon:"▦",color:"#7b8295",detail:"Basic arithmetic"},
 {path:"/paint",name:"Paint",icon:"✿",color:"#e4819b",detail:"Draw and export pictures"},
 {path:"/clock",name:"Clock",icon:"◷",color:"#747d9e",detail:"Clock and stopwatch"},
 {path:"/calendar",name:"Calendar",icon:"▤",color:"#ec8a75",detail:"Monthly calendar"},
 {path:"/files",name:"Files",icon:"▱",color:"#64b2e9",detail:"View files from your device"}
];
function Calculator(){
 const [display,setDisplay]=useState("0"),[pending,setPending]=useState(null),[fresh,setFresh]=useState(true);
 function press(key){
  if(key==="C"){setDisplay("0");setPending(null);setFresh(true);return}
  if(key==="±"){setDisplay(v=>String(-Number(v)));return}
  if(key==="%"){setDisplay(v=>String(Number(v)/100));return}
  if(/^[0-9.]$/.test(key)){setDisplay(v=>{const next=fresh||v==="Error"?"0":v;if(key==="."&&next.includes("."))return next;return (key==="."?next+".":next==="0"?key:next+key).slice(0,16)});setFresh(false);return}
  let val=Number(display);
  if(pending&&!fresh){const a=pending.value,b=val;val=pending.op==="+"?a+b:pending.op==="−"?a-b:pending.op==="×"?a*b:b===0?NaN:a/b}
  if(!Number.isFinite(val)){setDisplay("Error");setPending(null);setFresh(true);return}
  setDisplay(String(Number(val.toPrecision(12))));setPending(key==="="?null:{value:val,op:key});setFresh(true);
 }
 return <div className="vos-calc"><div className="vos-calc-display" aria-live="polite">{display}</div><div className="vos-calc-grid">{["C","±","%","÷","7","8","9","×","4","5","6","−","1","2","3","+","0",".","="].map(k=><button key={k} onClick={()=>press(k)}>{k}</button>)}</div></div>
}
function Paint(){
 const canvas=useRef(null),drawing=useRef(false),last=useRef(null);
 const [color,setColor]=useState("#202036"),[size,setSize]=useState(5),[eraser,setEraser]=useState(false);
 function clear(){const c=canvas.current;if(c){const ctx=c.getContext("2d");ctx.fillStyle="#ffffff";ctx.fillRect(0,0,c.width,c.height)}}
 useEffect(()=>{clear()},[]);
 function point(e){const r=canvas.current.getBoundingClientRect();return [(e.clientX-r.left)*canvas.current.width/r.width,(e.clientY-r.top)*canvas.current.height/r.height]}
 function draw(e){if(!drawing.current)return;const p=point(e),ctx=canvas.current.getContext("2d");ctx.strokeStyle=eraser?"#ffffff":color;ctx.lineWidth=size;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(...last.current);ctx.lineTo(p[0]+.01,p[1]+.01);ctx.stroke();last.current=p}
 return <><div className="vos-util-controls"><label>Color <input type="color" value={color} onChange={e=>{setColor(e.target.value);setEraser(false)}}/></label><label>Brush <input type="range" min="1" max="45" value={size} onChange={e=>setSize(Number(e.target.value))}/></label><button aria-pressed={eraser} onClick={()=>setEraser(v=>!v)}>{eraser?"Use brush":"Eraser"}</button><button onClick={clear}>Clear</button><button onClick={()=>{canvas.current.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="vehemence-paint.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},"image/png")}}>Save PNG</button></div><canvas className="vos-paint-canvas" width={900} height={540} ref={canvas} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drawing.current=true;last.current=point(e);draw(e)}} onPointerMove={draw} onPointerUp={()=>{drawing.current=false}} onPointerCancel={()=>{drawing.current=false}} onLostPointerCapture={()=>{drawing.current=false}}/></>
}
function Clock(){
 const [now,setNow]=useState(null),[elapsed,setElapsed]=useState(0),[start,setStart]=useState(null);
 useEffect(()=>{const tick=()=>setNow(Date.now());tick();const id=setInterval(tick,100);return()=>clearInterval(id)},[]);
 const ms=elapsed+(start===null?0:Math.max(0,(now??start)-start)),seconds=Math.floor(ms/1000);
 return <><div className="vos-clock-display">{now?new Date(now).toLocaleTimeString():"--:--"}</div><p style={{textAlign:"center"}}>{now?new Date(now).toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"}):""}</p><h3>Stopwatch</h3><div className="vos-clock-display">{String(Math.floor(seconds/60)).padStart(2,"0")}:{String(seconds%60).padStart(2,"0")}.{Math.floor(ms/100)%10}</div><div className="vos-util-controls"><button onClick={()=>{if(start===null)setStart(Date.now());else{setElapsed(v=>v+Math.max(0,Date.now()-start));setStart(null)}}}>{start===null?"Start":"Pause"}</button><button onClick={()=>{setStart(null);setElapsed(0)}}>Reset</button></div></>
}
function Calendar(){
 const [date,setDate]=useState(()=>new Date());const today=new Date(),year=date.getFullYear(),month=date.getMonth(),first=new Date(year,month,1).getDay(),days=new Date(year,month+1,0).getDate();
 return <><div className="vos-util-controls"><button aria-label="Previous month" onClick={()=>setDate(new Date(year,month-1,1))}>‹</button><strong>{date.toLocaleDateString(undefined,{month:"long",year:"numeric"})}</strong><button aria-label="Next month" onClick={()=>setDate(new Date(year,month+1,1))}>›</button><button onClick={()=>setDate(new Date())}>Today</button></div><div className="vos-calendar">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=><span key={d}>{d}</span>)}{Array.from({length:first},(_,i)=><span key={"blank"+i}/>)}{Array.from({length:days},(_,i)=><span className={year===today.getFullYear()&&month===today.getMonth()&&i+1===today.getDate()?"today":""} key={i}>{i+1}</span>)}</div></>
}
function Files(){
 const [files,setFiles]=useState([]),[preview,setPreview]=useState(null),[message,setMessage]=useState("");const url=useRef(null),version=useRef(0);
 function release(){version.current++;if(url.current){URL.revokeObjectURL(url.current);url.current=null}}
 useEffect(()=>()=>release(),[]);
 async function view(f){release();const id=version.current;setPreview(null);setMessage("");try{if(f.type.startsWith("image/")&&f.type!=="image/svg+xml"){url.current=URL.createObjectURL(f);setPreview({kind:"image",url:url.current,name:f.name})}else if(f.type.startsWith("audio/")){url.current=URL.createObjectURL(f);setPreview({kind:"audio",url:url.current,name:f.name})}else if(f.type.startsWith("text/")||/\.(txt|md|json|csv|log|js|css|html|xml|svg)$/i.test(f.name)){const value=await f.slice(0,200000).text();if(id===version.current)setPreview({kind:"text",text:value,name:f.name})}else setMessage("Preview unavailable for this file type.")}catch{if(id===version.current)setMessage("Could not read file.")}}
 return <><p>Choose files from your device. They stay on your device and are never uploaded or executed.</p><input aria-label="Select files" type="file" multiple onChange={e=>{release();setPreview(null);setMessage("");setFiles(Array.from(e.target.files||[]))}}/><div className="vos-file-list">{files.map((f,i)=><button key={i} onClick={()=>view(f)}>{f.name} · {Math.max(1,Math.round(f.size/1024))} KB</button>)}</div>{message&&<p role="status">{message}</p>}{preview&&<section><h3>{preview.name}</h3>{preview.kind==="image"?<img src={preview.url} alt={preview.name}/>:preview.kind==="audio"?<audio controls src={preview.url}/>:<pre className="vos-file-preview">{preview.text}</pre>}</section>}</>
}
export function UtilityApp({path}){const app=utilityApps.find(a=>a.path===path);return <div className="vos-util"><h2>{app?.name}</h2>{path==="/calculator"?<Calculator/>:path==="/paint"?<Paint/>:path==="/clock"?<Clock/>:path==="/calendar"?<Calendar/>:path==="/files"?<Files/>:null}</div>}
