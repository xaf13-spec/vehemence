"use client";
import {useEffect,useState} from "react";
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
const pinnedPaths=["/games","/cloud-gaming","/music","/browser","/movies","/friends","/notes","/settings"];
export default function Desktop({user,initialPath,renderApp}){
 const [opened,setOpened]=useState(()=>lookup(initialPath)?[initialPath]:[]);
 const [active,setActive]=useState(lookup(initialPath)?initialPath:null);
 const [launcher,setLauncher]=useState(false),[query,setQuery]=useState(""),[wallpaper,setWallpaper]=useState("Aurora"),[wallOpen,setWallOpen]=useState(false),[clock,setClock]=useState(null),[owner,setOwner]=useState(false),[ownerOpen,setOwnerOpen]=useState(false);
 useEffect(()=>{try{const p=localStorage.getItem("vehemence_os_wallpaper");if(wallpapers[p])setWallpaper(p)}catch{};const update=()=>setClock(new Date());update();const id=setInterval(update,1000);let live=true;isOwnerAccount().then(r=>{if(live)setOwner(Boolean(r?.isOwner))}).catch(()=>{});return()=>{live=false;clearInterval(id)}},[]);
 useEffect(()=>{function key(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();setLauncher(v=>!v);setWallOpen(false);setQuery("")}else if(e.key==="Escape"){setLauncher(false);setWallOpen(false)}}window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key)},[]);
 function open(path){if(path==="/"){setActive(null)}else{if(!lookup(path))return;setOpened(prev=>prev.includes(path)?prev:[...prev,path]);setActive(path)}setLauncher(false);setWallOpen(false);setQuery("")}
 function close(path){setOpened(prev=>prev.filter(p=>p!==path));setActive(prev=>prev===path?null:prev);setLauncher(false);setQuery("")}
 function chooseWall(p){setWallpaper(p);try{localStorage.setItem("vehemence_os_wallpaper",p)}catch{};setWallOpen(false)}
 function toggleLauncher(){setLauncher(v=>!v);setWallOpen(false);setQuery("")}
 function appButton(a,compact=false){return <button type="button" key={a.path} className={compact?"vos-dock-app":"vos-app"} data-active={active===a.path} title={a.name} onClick={()=>open(a.path)}><span className="vos-icon" style={{"--app-color":a.color}}>{a.icon}</span><span>{a.name}</span>{opened.includes(a.path)&&<i className="vos-running-dot"/>}</button>}
 const matches=apps.filter(a=>(a.name+" "+a.detail).toLowerCase().includes(query.trim().toLowerCase()));
 const current=lookup(active);
 return <main className={"vos vos-fullscreen-shell"+(current?" vos-in-app":"")} style={{background:wallpapers[wallpaper]}}>
 <section className="vos-home-grid" aria-label="Desktop apps" hidden={Boolean(current)}>{apps.map(a=>appButton(a))}</section>
 {opened.map(path=>{const a=lookup(path);if(!a)return null;return <section key={path} className="vos-fullscreen-app" hidden={active!==path} aria-label={a.name}><div className="vos-app-content">{utilityApps.some(u=>u.path===path)?<UtilityApp path={path}/>:renderApp(path,open)}</div></section>})}
 {launcher&&<><button type="button" className="vos-switch-backdrop" aria-label="Dismiss app switcher" onClick={()=>setLauncher(false)}/><section className="vos-launcher vos-app-switcher" role="dialog" aria-label="App switcher">
 <div className="vos-switch-heading"><strong>Apps</strong><button type="button" onClick={()=>setLauncher(false)} aria-label="Dismiss app switcher">×</button></div>
 <div className="vos-switch-actions"><button type="button" onClick={()=>open("/")}>⌂ Home</button>{current&&<button type="button" className="vos-close-app" onClick={()=>close(active)}>× Close {current.name}</button>}</div>
 {opened.length>0&&<div className="vos-running"><p>Running apps</p>{opened.map(path=>{const a=lookup(path);return <div className="vos-running-row" key={path}><button type="button" className="vos-running-open" aria-current={active===path?"true":undefined} onClick={()=>open(path)}><span className="vos-icon" style={{"--app-color":a.color}}>{a.icon}</span><span>{a.name}{active===path&&<small>Current app</small>}</span></button><button type="button" aria-label={"Close "+a.name} onClick={()=>close(path)}>×</button></div>})}</div>}
 <input autoFocus placeholder="Search all apps…" aria-label="Search apps" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&matches[0])open(matches[0].path)}}/><div className="vos-launch-list">{matches.map(a=>appButton(a))}{!matches.length&&<p>No matching apps.</p>}</div>
 <div className="vos-launch-actions"><button onClick={()=>{setLauncher(false);setWallOpen(true)}}>Wallpaper</button><button onClick={()=>open("/profile")}>{user.username}</button>{owner&&<button onClick={()=>{setLauncher(false);setOwnerOpen(true)}}>Owner panel</button>}</div></section></>}
 {wallOpen&&<section className="vos-wall-picker" aria-label="Wallpapers">{Object.keys(wallpapers).map(p=><button key={p} onClick={()=>chooseWall(p)} aria-pressed={p===wallpaper}><span style={{background:wallpapers[p]}}/>{p}</button>)}</section>}
 <footer className="vos-dock vos-fullscreen-dock" aria-label="Taskbar"><button className="vos-start" title="App switcher" aria-label="App switcher" aria-haspopup="dialog" aria-expanded={launcher} onClick={toggleLauncher}>▦</button>{current?<span className="vos-current-label"><span className="vos-current-icon" style={{color:current.color}}>{current.icon}</span>{current.name}</span>:<><div className="vos-dock-divider"/>{apps.filter(a=>pinnedPaths.includes(a.path)).map(a=>appButton(a,true))}{opened.filter(p=>!pinnedPaths.includes(p)).map(p=>appButton(lookup(p),true))}</>}<time className="vos-dock-clock">{clock?clock.toLocaleTimeString("en-CA",{hour:"numeric",minute:"2-digit"}):""}</time></footer>
 {ownerOpen&&<OwnerPanel onClose={()=>setOwnerOpen(false)}/>}
 </main>
}
