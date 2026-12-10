"use client";
import { useEffect, useState } from "react";

const shortcuts = [
  ["DuckDuckGo", "https://duckduckgo.com/"], ["Wikipedia", "https://www.wikipedia.org/"],
  ["YouTube", "https://www.youtube.com/"], ["GitHub", "https://github.com/"],
  ["SoundCloud", "https://soundcloud.com/"], ["Google", "https://www.google.com/"]
];
function toUrl(value) {
  const raw = value.trim();
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw) || /^[\w-]+(?:\.[\w-]+)+(?:[/:?#]|$)/.test(raw)) {
    try {
      const url = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
      if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return null;
      return url.href;
    } catch { return null; }
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return null;
  return "https://duckduckgo.com/?q=" + encodeURIComponent(raw);
}
export default function BrowserClient() {
  const [address,setAddress] = useState("");
  const [history,setHistory] = useState([]);
  const [error,setError] = useState("");
  useEffect(() => {
    try { const saved = JSON.parse(localStorage.getItem("vehemence_browser_history") || "[]"); if (Array.isArray(saved)) setHistory(saved.filter(x => x && typeof x.url === "string" && /^https?:\/\//i.test(x.url)).slice(0,12)); } catch {}
  }, []);
  function open(value) {
    const url = toUrl(value);
    if (!url) { setError("Enter a valid web address or search."); return; }
    setError("");
    window.open(url, "_blank", "noopener,noreferrer");
    const next = [{url,title:new URL(url).hostname},...history.filter(x=>x.url!==url)].slice(0,12);
    setHistory(next);
    try { localStorage.setItem("vehemence_browser_history",JSON.stringify(next)); } catch {}
  }
  return <main className="browser-shell"><header className="browser-heading"><div className="browser-heading-copy"><p className="eyebrow">VEHEMENCE / WEB</p><h1>Browser</h1><p>Search the web and launch your favorite websites.</p></div><span className="browser-connection-pill">Direct browsing</span></header>
    <section className="browser-window"><form className="browser-toolbar" onSubmit={e=>{e.preventDefault();open(address)}}><input className="browser-address" aria-label="Website or search" placeholder="Search or enter a website" value={address} onChange={e=>setAddress(e.target.value)} required/><button className="browser-go">Open ↗</button></form>
    {error && <p className="browser-error" role="alert">{error}</p>}
    <div className="cloud-content"><p className="eyebrow">QUICK ACCESS</p><div className="cloud-grid">{shortcuts.map(([name,url])=><button type="button" className="cloud-card" key={url} onClick={()=>open(url)}><strong>{name}</strong><span>Open website ↗</span></button>)}</div>
    <div className="cloud-history"><h2>Recent websites</h2>{history.length ? <><button className="secondary-button" onClick={()=>{setHistory([]);try{localStorage.removeItem("vehemence_browser_history")}catch{}}}>Clear history</button><div className="cloud-grid">{history.map(item=><button type="button" className="cloud-card" key={item.url} onClick={()=>open(item.url)}><strong>{item.title||item.url}</strong><span>{item.url}</span></button>)}</div></>:<p>No recent websites.</p>}</div></div></section>
    <p className="browser-help">Websites open directly in a new tab. No proxy service is connected; network restrictions still apply.</p>
  </main>;
}
