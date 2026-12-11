"use client";
import {useEffect,useRef,useState} from "react";

function format(seconds){if(!Number.isFinite(seconds))return "0:00";return Math.floor(seconds/60)+":"+String(Math.floor(seconds%60)).padStart(2,"0")}
export default function LocalPlayer(){
 const [tracks,setTracks]=useState([]),[index,setIndex]=useState(0),[playing,setPlaying]=useState(false),[time,setTime]=useState(0),[duration,setDuration]=useState(0),[volume,setVolume]=useState(.75),[error,setError]=useState("");
 const audio=useRef(null),urls=useRef([]),shouldPlay=useRef(false);
 const track=tracks[index];
 useEffect(()=>()=>{urls.current.forEach(URL.revokeObjectURL)},[]);
 useEffect(()=>{const a=audio.current;if(a)a.volume=volume},[volume]);
 useEffect(()=>{const a=audio.current;setTime(0);setDuration(0);setError("");if(a&&track&&shouldPlay.current)a.play().catch(()=>{setPlaying(false);setError("Press play to start this track.")})},[track?.url]);
 function add(event){const valid=Array.from(event.target.files||[]).filter(f=>f.type.startsWith("audio/")||/\.(mp3|wav|ogg|m4a|aac|flac|opus|webm)$/i.test(f.name));if(!valid.length){setError("Choose a supported audio file.");return}const added=valid.map(f=>{const url=URL.createObjectURL(f);urls.current.push(url);return {url,name:f.name.replace(/\.[^.]+$/,"")}});setTracks(t=>[...t,...added]);event.target.value="";setError("")}
 function select(i){if(i<0||i>=tracks.length)return;shouldPlay.current=true;if(i===index){audio.current?.play().catch(()=>setError("This audio format could not play."));return}setIndex(i)}
 function toggle(){const a=audio.current;if(!a||!track)return;if(a.paused){shouldPlay.current=true;a.play().catch(()=>setError("This audio format could not play."))}else{shouldPlay.current=false;a.pause()}}
 function clear(){audio.current?.pause();shouldPlay.current=false;setTracks([]);setIndex(0);setPlaying(false);setTime(0);setDuration(0);urls.current.forEach(URL.revokeObjectURL);urls.current=[]}
 return <section className="music-section"><div className="music-section-heading"><div><h2>Your music</h2><p>Play audio files from your device. Nothing is uploaded.</p></div></div>
 <input aria-label="Add audio files" type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.opus" multiple onChange={add}/>
 <audio ref={audio} src={track?.url} preload="metadata" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onTimeUpdate={e=>setTime(e.currentTarget.currentTime)} onLoadedMetadata={e=>setDuration(e.currentTarget.duration)} onEnded={()=>{if(index+1<tracks.length)select(index+1);else{shouldPlay.current=false;setPlaying(false)}}} onError={()=>{if(track){setPlaying(false);setError("This browser cannot play the selected file.")}}}/>
 <div style={{marginTop:20}}><strong>{track?.name||"No audio selected"}</strong><div className="music-form"><button className="secondary-button" disabled={index===0||!track} onClick={()=>select(index-1)}>Previous</button><button className="primary-button" disabled={!track} onClick={toggle}>{playing?"Pause":"Play"}</button><button className="secondary-button" disabled={index>=tracks.length-1} onClick={()=>select(index+1)}>Next</button></div>
 <label style={{display:"block"}}>{format(time)} / {format(duration)}<input aria-label="Seek" type="range" min="0" max={Number.isFinite(duration)&&duration>0?duration:1} step=".1" value={time} disabled={!track||!duration} onChange={e=>{if(audio.current)audio.current.currentTime=Number(e.target.value)}} style={{width:"100%"}}/></label>
 <label>Volume <input aria-label="Volume" type="range" min="0" max="1" step=".01" value={volume} onChange={e=>setVolume(Number(e.target.value))}/></label></div>
 {error&&<p role="alert" className="auth-error">{error}</p>}
 {tracks.length>0&&<><div className="music-picker">{tracks.map((t,i)=><button key={t.url} type="button" aria-pressed={i===index} onClick={()=>select(i)}>{t.name}</button>)}</div><button className="secondary-button" type="button" onClick={clear} style={{marginTop:14}}>Clear queue</button></>}
 <p className="browser-help">Minimize this window to keep listening. Closing it clears the local queue. Use audio you own or have permission to play.</p></section>
}
