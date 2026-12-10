"use client";
import {useState} from "react";
const spotifyPlaylists = [
  {
    id: "0U28P0QVB1QRxpqp5IHOlH",
    name: "CHROMAKOPIA",
    creator: "Tyler, The Creator",
    type: "album",
  },
  {
    id: "3bjHe3Dd46bZ6Za7iIffoD",
    name: "best songs brent faiyaz",
    creator: "unofficial person",
    type: "playlist",
  },
  {
    id: "76rIPTSqm8noZgcmNhe1Hp",
    name: "90s rap songs",
    creator: "unofficial person",
    type: "playlist",
  },
  {
    id: "5TyvcgbIV0jT4LBInrJafN",
    name: "malcolm todd, frank ocean, steve lacy, daniel caeser, childish gambino, tyler the creator.",
    creator: "unofficial person",
    type: "playlist",
  },
  {
    id: "0vonmhVqP4CbuOlSbWBZ1h",
    name: "3am playlist",
    creator: "spotify playlist",
    type: "playlist",
  },
  {
    id: "1HFnpLBaSM3XC3LX5UtnfO",
    name: "mj",
    creator: "spotify playlist",
    type: "playlist",
  },
  {
    id: "33UoJTtfrwN75RFYB5hTyA",
    name: "school playlist",
    creator: "Spotify",
    type: "playlist",
  },
  {
    id: "5dzv5eutKhMhPb7KeY5ZA7",
    name: "no lyrics just thoughts",
    creator: "Spotify",
    type: "playlist",
  },
  {
    id: "4tNdcHxqk9R9QdIlFNjV3F",
    name: "chill",
    creator: "Spotify",
    type: "playlist",
  },
  {
    id: "3DYvo2SJ4NS8DkJTsMCvXf",
    name: "idk",
    creator: "Spotify",
    type: "playlist",
  },
];
function parseLink(input){
  try {
    const u=new URL(input.trim());
    if(u.protocol!=="https:"||u.username||u.password)return null;
    const path=u.pathname.split("/").filter(Boolean);
    if(u.hostname==="open.spotify.com"){
      const i=path[0]==="embed"?1:0, type=path[i], id=path[i+1];
      if(!["track","album","playlist","artist","episode","show"].includes(type)||!/^[A-Za-z0-9]{22}$/.test(id||""))return null;
      return {id,type,name:"Spotify selection",creator:"Spotify",src:"https://open.spotify.com/embed/"+type+"/"+id};
    }
    if(["soundcloud.com","www.soundcloud.com"].includes(u.hostname)&&path.length>=2){
      return {id:u.pathname,type:"soundcloud",name:decodeURIComponent(path[path.length-1]),creator:"SoundCloud",src:"https://w.soundcloud.com/player/?url="+encodeURIComponent(u.origin+u.pathname)+"&auto_play=false"};
    }
  }catch{}return null;
}
function preset(item){return {...item,src:"https://open.spotify.com/embed/"+item.type+"/"+item.id}}
export default function MusicClient(){
  const [selection,setSelection]=useState(null);
  const [link,setLink]=useState("");
  const [error,setError]=useState("");
  function choose(item){setSelection(item);setError("");try{localStorage.setItem("vehemence_last_played",JSON.stringify({id:item.id,name:item.name,creator:item.creator,type:item.type,at:Date.now()}));window.dispatchEvent(new Event("vehemence-music-last-played"))}catch{}}
  return <main className="music-page"><section className="music-hero"><div><p className="eyebrow">VEHEMENCE / LISTEN</p><h1>Music</h1><p>Play your favorite tracks and playlists with official music players.</p></div></section>
  <section className="music-section"><div className="music-section-heading"><div><h2>Now playing</h2><p>Choose a playlist or paste a Spotify or SoundCloud link.</p></div></div>
  <form className="music-form" onSubmit={e=>{e.preventDefault();const item=parseLink(link);if(item)choose(item);else setError("Paste a full Spotify or SoundCloud track or playlist URL.")}}><input aria-label="Music link" type="url" value={link} onChange={e=>setLink(e.target.value)} placeholder="https://open.spotify.com/track/…" required/><button className="primary-button">Load player</button></form>
  {error&&<p className="auth-error" role="alert">{error}</p>}
  <div className="music-provider-links"><a className="secondary-button" href="https://open.spotify.com/search" target="_blank" rel="noopener noreferrer">Search Spotify ↗</a><a className="secondary-button" href="https://soundcloud.com/search" target="_blank" rel="noopener noreferrer">Search SoundCloud ↗</a></div>
  {selection?<><h3>{selection.name}</h3><iframe key={selection.src} className="music-embed" title={selection.name} src={selection.src} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowFullScreen/><button type="button" className="secondary-button" onClick={()=>setSelection(null)}>Close player</button></>:<p>Nothing loaded yet. Select a playlist below to start.</p>}
  <p className="browser-help">Playback and track availability depend on the provider, your account and region. The player may require signing in.</p></section><section className="music-section"><h2>Featured playlists</h2><div className="music-picker">{spotifyPlaylists.map(item=><button key={item.id} type="button" aria-pressed={selection?.id===item.id} onClick={()=>choose(preset(item))}>{item.name}<small>{item.creator}</small></button>)}</div></section></main>;
}
