"use client";
import {useEffect,useRef,useState} from "react";
import OwnerPanel from "./OwnerPanel";
import {UtilityApp, utilityApps} from "./DesktopUtilities";
import {isOwnerAccount} from "./owner-actions";
const apps=[
 {path:"/games",name:"Games",icon:"▦",color:"#8b79fa",detail:"Browser game library"},
 {path:"/cloud-gaming",name:"Cloud",icon:"☁",color:"#5db9ed",detail:"Cloud gaming providers"},
 {path:"/music",name:"Music",icon:"♫",color:"#ec80a8",detail:"Local audio & official music players"},
 {path:"/browser",name:"Browser",icon:"◎",color:"#6eb5f0",detail:"Embedded web viewer"},
 {path:"/movies",name:"Movies / TV",icon:"▶",color:"#f3a06f",detail:"Entertainment"},
 {path:"/friends",name:"Friends",icon:"♧",color:"#67cfa8",detail:"Your community"},
 {path:"/notes",name:"Notes",icon:"▤",color:"#e7ca72",detail:"Personal notes"},
 {path:"/ai",name:"AI",icon:"✳",color:"#ad9cf7",detail:"AI workspace"},
 {path:"/marketplace",name:"Marketplace",icon:"◇",color:"#73bcb7",detail:"Community listings"},
 {path:"/profile",name:"Profile",icon:"◉",color:"#8aabe9",detail:"Your account"},
 {path:"/settings",name:"Settings",icon:"⚙",color:"#aab1c8",detail:"Personalization"},
 {path:"/notifications",name:"Notifications",icon:"◌",color:"#efb37e",detail:"Updates"},
 {path:"/rules",name:"Rules",icon:"✓",color:"#b1cba0",detail:"Community guidelines"},
 ...utilityApps
];
const wallpapers={Aurora:"radial-gradient(ellipse at 90% 10%,#deaf79 0%,transparent 44%),radial-gradient(ellipse at 12% 10%,#9553b6 0%,transparent 50%),radial-gradient(ellipse at 85% 95%,#43866f 0%,transparent 60%),linear-gradient(145deg,#625baa,#3b5975 65%,#4a8d83)",Midnight:"radial-gradient(ellipse at 65% 20%,#3c305a 0%,transparent 48%),linear-gradient(145deg,#12131e,#080910 80%)",Ocean:"radial-gradient(ellipse at 75% 15%,#225c76,transparent 55%),linear-gradient(145deg,#101b29,#080d18)",Forest:"radial-gradient(ellipse at 75% 15%,#284e43,transparent 55%),linear-gradient(145deg,#131c1b,#080e0d)",Rose:"radial-gradient(ellipse at 75% 15%,#703a59,transparent 55%),linear-gradient(145deg,#221520,#110c15)"};
const lookup=path=>apps.find(a=>a.path===path);
const createWindow=(path,z,index)=>({path,z,x:32+(index%5)*28,y:18+(index%5)*18,minimized:false,maximized:false});
export default function Desktop({user,initialPath,renderApp}){
 const [windows,setWindows]=useState(()=>lookup(initialPath)?[createWindow(initialPath,1,0)]:[]);
 const [active,setActive]=useState(lookup(initialPath)?initialPath:null);
 const [launcher,setLauncher]=useState(false),[query,setQuery]=useState(""),[wallpaper,setWallpaper]=useState("Aurora"),[wallOpen,setWallOpen]=useState(false),[clock,setClock]=useState(null),[owner,setOwner]=useState(false),[ownerOpen,setOwnerOpen]=useState(false);
 const z=useRef(1),drag=useRef(null),area=useRef(null);
 useEffect(()=>{try{const p=localStorage.getItem("vehemence_os_wallpaper");if(wallpapers[p])setWallpaper(p)}catch{};const update=()=>setClock(new Date());update();const id=setInterval(update,1000);let live=true;isOwnerAccount().then(r=>{if(live)setOwner(Boolean(r?.isOwner))}).catch(()=>{});return()=>{live=false;clearInterval(id)}},[]);
 useEffect(()=>{function key(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();setLauncher(v=>!v);setQuery("")}else if(e.key==="Escape"){setLauncher(false);setWallOpen(false)}}window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key)},[]);
 function open(path){if(path==="/"){setWindows(ws=>ws.map(w=>({...w,minimized:true})));setActive(null);setLauncher(false);setWallOpen(false);return;}if(!lookup(path))return;const layer=++z.current;setWindows(ws=>ws.some(w=>w.path===path)?ws.map(w=>w.path===path?{...w,minimized:false,z:layer}:w):[...ws,createWindow(path,layer,ws.length)]);setActive(path);setLauncher(false);setWallOpen(false);setQuery("")}
 function focus(path){const layer=++z.current;setActive(path);setWindows(ws=>ws.map(w=>w.path===path?{...w,z:layer}:w))}
 function hide(path){setWindows(ws=>ws.map(w=>w.path===path?{...w,minimized:true}:w));setActive(a=>a===path?null:a)}
 function close(path){setWindows(ws=>ws.filter(w=>w.path!==path));setActive(a=>a===path?null:a)}
 function maximize(path){focus(path);setWindows(ws=>ws.map(w=>w.path===path?{...w,maximized:!w.maximized}:w))}
 function start(e,w){if(e.button!==0||w.maximized||e.target.closest("button"))return;focus(w.path);drag.current={path:w.path,dx:e.clientX-w.x,dy:e.clientY-w.y};e.currentTarget.setPointerCapture(e.pointerId)}
 function move(e){const d=drag.current;if(!d||!area.current)return;const b=area.current.getBoundingClientRect();const x=Math.max(0,Math.min(b.width-160,e.clientX-d.dx)),y=Math.max(8,Math.min(b.height-120,e.clientY-d.dy));setWindows(ws=>ws.map(w=>w.path===d.path?{...w,x,y}:w))}
 function stop(){drag.current=null}
 function chooseWall(p){setWallpaper(p);try{localStorage.setItem("vehemence_os_wallpaper",p)}catch{};setWallOpen(false)}
 function appButton(a,compact=false){return <button type="button" key={a.path} className={compact?"vos-dock-app":"vos-app"} data-active={compact&&active===a.path&&!windows.find(w=>w.path===a.path)?.minimized} title={a.name} onClick={()=>open(a.path)}><span className="vos-icon" style={{"--app-color":a.color}}>{a.icon}</span><span>{a.name}</span>{compact&&windows.some(w=>w.path===a.path)&&<i/>}</button>}
 const matches=apps.filter(a=>(a.name+" "+a.detail).toLowerCase().includes(query.trim().toLowerCase()));
 return <main className="vos" ref={area} style={{background:wallpapers[wallpaper]}}>
 <section className="vos-home-grid" aria-label="Desktop apps">{apps.map(a=>appButton(a))}</section>
 {windows.map(w=>{const a=lookup(w.path);if(!a)return null;return <section key={w.path} className={"vos-window"+(w.maximized?" vos-max":"")+(w.minimized?" vos-min":"")} style={{left:w.x,top:w.y,zIndex:10+w.z}} aria-label={a.name} aria-hidden={w.minimized} onPointerDown={()=>{if(active!==w.path)focus(w.path)}}><header className="vos-titlebar" onPointerDown={e=>start(e,w)} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} onDoubleClick={e=>{if(!e.target.closest("button"))maximize(w.path)}}><strong><span style={{color:a.color}}>{a.icon}</span> {a.name}</strong><div><button aria-label={"Minimize "+a.name} onClick={()=>hide(w.path)}>−</button><button aria-label={(w.maximized?"Restore ":"Maximize ")+a.name} onClick={()=>maximize(w.path)}>{w.maximized?"❐":"□"}</button><button aria-label={"Close "+a.name} onClick={()=>close(w.path)}>×</button></div></header><div className="vos-app-content">{utilityApps.some(a=>a.path===w.path)?<UtilityApp path={w.path}/>:renderApp(w.path,open)}</div></section>})}
 {launcher&&<section className="vos-launcher" role="dialog" aria-label="App launcher"><input autoFocus placeholder="Search apps…" aria-label="Search apps" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&matches[0])open(matches[0].path)}}/><div className="vos-launch-list">{matches.map(a=>appButton(a))}{!matches.length&&<p>No matching apps.</p>}</div><div className="vos-launch-actions"><button onClick={()=>{setLauncher(false);setWallOpen(true)}}>Wallpaper</button><button onClick={()=>open("/profile")}>{user.username}</button>{owner&&<button onClick={()=>{setLauncher(false);setOwnerOpen(true)}}>Owner panel</button>}</div></section>}
 {wallOpen&&<section className="vos-wall-picker" aria-label="Wallpapers">{Object.keys(wallpapers).map(p=><button key={p} onClick={()=>chooseWall(p)} aria-pressed={p===wallpaper}><span style={{background:wallpapers[p]}}/>{p}</button>)}</section>}
 <footer className="vos-dock" aria-label="Taskbar"><button className="vos-start" aria-label="App launcher" aria-expanded={launcher} onClick={()=>{setLauncher(v=>!v);setQuery("")}}>▦</button><div className="vos-dock-divider"/>{apps.filter(a=>["/games","/cloud-gaming","/music","/browser","/movies","/friends","/notes","/settings"].includes(a.path)).map(a=>appButton(a,true))}{windows.filter(w=>!["/games","/cloud-gaming","/music","/browser","/movies","/friends","/notes","/settings"].includes(w.path)).map(w=>appButton(lookup(w.path),true))}<div className="vos-dock-divider"/><button className="vos-start" title="Show desktop" aria-label="Show desktop" onClick={()=>open("/")}>⌂</button><time className="vos-dock-clock">{clock?clock.toLocaleTimeString("en-CA",{hour:"numeric",minute:"2-digit"}):""}</time></footer>
 {ownerOpen&&<OwnerPanel onClose={()=>setOwnerOpen(false)}/>}
 </main>
}
