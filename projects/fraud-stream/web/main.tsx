import React,{useState,useEffect,useRef} from "react";
import { createRoot } from "react-dom/client";
import { scenario,projectCases,type Event,type Case } from "../src/domain.js";
import "./style.css";
type Scenario="normal"|"review"|"dispute";
function App(){
 const isLocal=['127.0.0.1','localhost','[::1]'].includes(window.location.hostname);
 const [events,setEvents]=useState<Event[]>([]),[cases,setCases]=useState<Case[]>([]),[mode,setMode]=useState<"simulation"|"live">("simulation"),[status,setStatus]=useState("Ready"),[busy,setBusy]=useState(false),[analyst,setAnalyst]=useState(""),[ingest,setIngest]=useState(""),[filter,setFilter]=useState("ALL"),[selected,setSelected]=useState<string|null>(null);
 const lock=useRef(false);const displayed=mode==="simulation"?projectCases(events):cases;
 async function request(path:string,token:string,method="GET",body?:unknown){const r=await fetch("/api/"+path,{method,headers:{Authorization:"Bearer "+token,...(body?{"Content-Type":"application/json"}:{})},...(body?{body:JSON.stringify(body)}:{})});if(!r.ok)throw Error(r.status===401?"Check your role-specific token.":"API unavailable: "+r.status);return r.json()}
 async function refresh(){const [e,c]=await Promise.all([request("events",analyst),request("cases",analyst)]);setEvents(e);setCases(c)}
 useEffect(()=>{if(mode==="live"&&analyst){const t=setInterval(()=>refresh().catch(e=>setStatus(e.message)),1500);return()=>clearInterval(t)}},[mode,analyst]);
 async function run(kind:Scenario){
  if(lock.current)return;lock.current=true;setBusy(true);setStatus("Sending events…");
  try{
   const batch=scenario(kind,crypto.randomUUID().slice(0,8));
   for(const e of batch){
    if(mode==="live")await request("events",ingest,"POST",e);
    else setEvents(prev=>[...prev,e]);
    setStatus(e.kind+" "+(mode==="live"?"accepted":"simulated"));
    await new Promise(r=>setTimeout(r,350));
   }
   if(mode==="live"){await refresh();setStatus("Broker accepted; projection may update shortly")}
   else setStatus("Simulation complete")
  }catch(e){setStatus(e instanceof Error?e.message:"Request failed")}finally{setBusy(false);lock.current=false}
 }
 const matching=displayed.filter(c=>filter==="ALL"||c.status===filter),current=displayed.find(c=>c.orderId===selected);
 return <main><header><a href="../">← Portfolio</a><span className="eyebrow">FRAUDSTREAM / PERSONAL POC</span><span className="pill">Synthetic data only</span></header>
 <section className="hero"><div><p className="eyebrow">EVENT-DRIVEN COMMERCE SECURITY</p><h1>Every signal<br/>tells a story.</h1><p className="sub">Connect identity, behavior, orders and disputes to a transparent fraud-review decision. Follow each synthetic event through a Kafka-style pipeline.</p></div><div className="arch"><span>01 <b>INGEST</b> NestJS API</span><span>02 <b>STREAM</b> Kafka topic</span><span>03 <b>PROJECT</b> PostgreSQL</span><span>04 <b>REVIEW</b> React console</span></div></section>
 <section className="panel"><div className="panelhead"><div><p className="eyebrow">CONTROL ROOM</p><h2>Run a scenario</h2></div><span role="status">{status}</span></div>
 <p className="mode">{mode==="simulation"?"Interactive browser simulation — no live server or broker. The source includes a runnable NestJS + Kafka + PostgreSQL implementation.":"Local live mode — requires your running backend and broker. Tokens are held only in this tab's memory."}</p>
 {isLocal&&<label className="toggle"><input type="checkbox" disabled={busy} checked={mode==="live"} onChange={e=>{setMode(e.target.checked?"live":"simulation");setEvents([]);setCases([]);setStatus("Ready");setSelected(null)}}/> Local live API mode</label>}
 {mode==="live"&&<div className="tokens"><label>Analyst token<input type="password" autoComplete="off" value={analyst} onChange={e=>setAnalyst(e.target.value)}/></label><label>Ingest token<input type="password" autoComplete="off" value={ingest} onChange={e=>setIngest(e.target.value)}/></label><button onClick={()=>refresh().catch(e=>setStatus(e.message))}>Refresh cases</button></div>}
 <div className="scenario"><button disabled={busy} onClick={()=>run("normal")}><b>Normal order</b><small>Known customer · routine purchase</small></button><button disabled={busy} onClick={()=>run("review")}><b>Suspicious session</b><small>New device · unusual behavior</small></button><button disabled={busy} onClick={()=>run("dispute")}><b>Chargeback lifecycle</b><small>Order · dispute opened</small></button></div></section>
 <div className="metrics">{[["Events",events.length],["Allowed",displayed.filter(c=>c.status==="ALLOW").length],["Review",displayed.filter(c=>c.status==="REVIEW").length],["Disputed",displayed.filter(c=>c.status==="DISPUTE").length]].map(([label,num])=><div key={label}><span>{label}</span><b>{num}</b></div>)}</div>
 <div className="two"><section className="panel"><div className="panelhead"><h2>Case queue</h2><label>Filter <select value={filter} onChange={e=>setFilter(e.target.value)}><option>ALL</option><option>ALLOW</option><option>REVIEW</option><option>DISPUTE</option></select></label></div><div className="casegrid">{matching.length===0?<p className="empty">Generate a scenario to see an order projected here.</p>:matching.map(c=><button className="case" key={c.orderId} onClick={()=>setSelected(c.orderId)}><span><b>{c.orderId}</b><small>{c.customerId} · ${(c.amountCents/100).toFixed(2)}</small></span><span className={"badge "+c.status.toLowerCase()}>{c.status}</span></button>)}</div>{current&&<aside><h3>{current.orderId} • {current.severity} severity</h3><ul>{current.reasons.map(x=><li key={x}>{x}</li>)}</ul><p>Decision is explanatory, not an automated payment action.</p></aside>}</section><section className="panel"><div className="panelhead"><h2>Event ledger</h2><span className="pill">{mode==="simulation"?"SIMULATED":"LIVE"}</span></div>{!events.length?<p className="empty">No events yet.</p>:<ol className="events">{[...events].sort((a,b)=>b.occurredAt.localeCompare(a.occurredAt)).map(e=><li key={e.eventId}><b>{e.kind}</b><small>{e.customerId} · {e.eventId.slice(0,8)} · v{e.schemaVersion}</small></li>)}</ol>}</section></div>
 <footer><p><b>Architecture:</b> Kafka partition key = merchant + customer; replay-safe event IDs; PostgreSQL transaction writes event, case and audit; strict schema and role checks; poison messages quarantined without raw payload.</p><p>Educational proof of concept, not a production model, fraud guarantee or PCI DSS certification.</p><a href="https://github.com/Shivagardas/shell-app/tree/main/projects/fraud-stream">Source, tests and local setup ↗</a></footer></main>
}
createRoot(document.getElementById("root")!).render(<App/>);
