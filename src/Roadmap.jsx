import {useState,useEffect,useRef} from 'react'
import R from './roadmap.json'
import D from './data.json'
import {useLS} from './ls.js'

const ST=R.stages
const KIND={theory:['Lý thuyết','#3b82f6'],lab:['Lab','#10b981'],example:['Ví dụ DN','#d97706'],trouble:['Sự cố','#ef4444'],quiz:['Trắc nghiệm','#8b5cf6'],cheat:['Cheat sheet','#64748b']}
const DOCSEC=Object.fromEntries(D.chapters.flatMap(c=>c.sections.map(s=>[s.id,s.title.replace(/^\d+\.\s*/,'')])))
const ALL=ST.flatMap(s=>s.chapters.flatMap(c=>c.sections.map(x=>({...x,st:s.no,ch:c}))))
const IDX=Object.fromEntries(ALL.map((x,i)=>[x.id,i]))
const PLAIN=Object.fromEntries(ALL.map(x=>[x.id,(x.title+' '+x.html.replace(/<[^>]+>/g,' ')).toLowerCase()]))
// Nhánh bổ sung: các phần CCNA mà 4 file giai đoạn chưa có -> lấy từ tài liệu tổng hợp (dùng chung tiến độ "đã học")
const EXTRA=[
  {no:5,title:'Switching: VLAN, trunk, STP, EtherChannel',ids:['s11','s12','s13','s14','s15','s41']},
  {no:6,title:'Định tuyến động & IP Services',ids:['s18','s19','s20','s24','s25','s42','s43']},
  {no:7,title:'Bảo mật, WAN, Wireless & Automation',ids:['s26','s27','s28','s31','s32','s33','s37','s44','s45']},
  {no:8,title:'Ôn thi & Troubleshooting tổng hợp',ids:['s34','s35','s46','s47','s36']}]

function Ring({p,size=40}){
  const r=size/2-4,c=2*Math.PI*r,v=Math.max(0,Math.min(1,p||0)),m=size/2
  return <svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
    <circle cx={m} cy={m} r={r} fill="none" stroke="var(--line)" strokeWidth="4"/>
    <circle cx={m} cy={m} r={r} fill="none" stroke="var(--ac)" strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c*(1-v)} transform={`rotate(-90 ${m} ${m})`}/>
    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fontSize={size/3.6} fill="currentColor">{Math.round(v*100)}%</text>
  </svg>
}
const Tag=({k})=><span className="tag" style={{background:KIND[k][1]}}>{KIND[k][0]}</span>
const doCopy=e=>{
  const b=e.target.closest('button.cp');if(!b)return
  navigator.clipboard?.writeText(b.parentElement.querySelector('code')?.textContent||'').then(()=>{b.textContent='Đã chép'},()=>{b.textContent='Lỗi'})
  setTimeout(()=>{b.textContent='Sao chép'},1500)
}

export default function Roadmap({active,docDone,toggleDoc,onOpenDoc}){
  const [rm,setRm]=useLS('ccna-rm',{done:{},sel:null})
  const {done,sel}=rm
  const [q,setQ]=useState(''),[kf,setKf]=useState('')
  const [open,setOpen]=useState(()=>new Set([(ST.find(s=>s.chapters.some(c=>c.sections.some(x=>!done[x.id])))||ST[0]).no]))
  const mainRef=useRef()
  const cur=sel?ALL[IDX[sel]]:null
  const total=ALL.length,nDone=ALL.filter(x=>done[x.id]).length,next=ALL.find(x=>!done[x.id])
  const setDone=(id,v)=>setRm(r=>({...r,done:{...r.done,[id]:v}}))
  const openSt=n=>setOpen(s=>new Set(s).add(n))
  const pick=x=>{setRm(r=>({...r,sel:x.id}));openSt(x.st)}
  const go=d=>{const n=ALL[IDX[sel]+d];n&&pick(n)}
  const prog=s=>{const xs=s.chapters.flatMap(c=>c.sections);return xs.filter(x=>done[x.id]).length/xs.length}
  const ql=q.trim().toLowerCase()
  const ok=x=>(!kf||(kf==='fig'?x.fig>0:x.kind===kf))&&(!ql||PLAIN[x.id].includes(ql))

  useEffect(()=>{mainRef.current?.scrollTo({top:0})},[sel])
  useEffect(()=>{
    if(!active||!sel)return
    const f=e=>{if(/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return
      if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)}
    addEventListener('keydown',f);return()=>removeEventListener('keydown',f)
  })
  const kinds=s=>{const c={};s.chapters.forEach(ch=>ch.sections.forEach(x=>{c[x.kind]=(c[x.kind]||0)+1}));return c}

  return <div className={'rm'+(sel?' reading':'')}>
    <aside className="rm-list">
      <div className="rm-sum">
        <Ring p={nDone/total} size={52}/>
        <div style={{flex:1}}><b>{nDone}/{total} mục</b><div className="sub">4 giai đoạn từ tài liệu của bạn</div></div>
        <button className="on" onClick={()=>next?pick(next):onOpenDoc('s11')}>▶ Học tiếp</button>
      </div>
      <input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Tìm trong lộ trình… (vd: NAT, DHCP)"/>
      <div className="chips" style={{margin:'8px 0'}}>
        {Object.entries(KIND).map(([k,[l]])=><button key={k} className={'chip'+(kf===k?' on':'')} onClick={()=>setKf(kf===k?'':k)}>{l}</button>)}
        <button className={'chip'+(kf==='fig'?' on':'')} onClick={()=>setKf(kf==='fig'?'':'fig')}>🖼 Có sơ đồ</button>
      </div>
      {ST.map(s=>{
        const vis=s.chapters.map(c=>({c,xs:c.sections.filter(ok)})).filter(o=>o.xs.length)
        if(!vis.length)return null
        const isOpen=open.has(s.no)||ql||kf
        return <div className="rm-st" key={s.no}>
          <button className="rm-sth" onClick={()=>setOpen(o=>{const n=new Set(o);n.has(s.no)?n.delete(s.no):n.add(s.no);return n})}>
            <Ring p={prog(s)} size={36}/><div style={{flex:1}}><b>Giai đoạn {s.no}</b><div className="sub">{s.title}</div></div><span>{isOpen?'▾':'▸'}</span>
          </button>
          {isOpen&&vis.map(({c,xs})=><div key={c.id}>
            <div className="rm-ch">{c.title}</div>
            {xs.map(x=><div key={x.id} className={'rm-it'+(sel===x.id?' act':'')} onClick={()=>pick(ALL[IDX[x.id]])}>
              <input type="checkbox" checked={!!done[x.id]} onClick={e=>e.stopPropagation()} onChange={e=>setDone(x.id,e.target.checked)}/>
              <span className="rm-t">{x.title}{x.fig>0&&<span title="Có sơ đồ minh họa"> 🖼</span>}</span><Tag k={x.kind}/>
            </div>)}
          </div>)}
        </div>})}
      {!ql&&!kf&&<>
        <div className="rm-sep">Nhánh bổ sung — phần 4 file chưa có (mở trong tab Tài liệu)</div>
        {EXTRA.map(g=>{const p=g.ids.filter(i=>docDone[i]).length/g.ids.length;const isOpen=open.has(g.no)
          return <div className="rm-st" key={g.no}>
            <button className="rm-sth" onClick={()=>setOpen(o=>{const n=new Set(o);n.has(g.no)?n.delete(g.no):n.add(g.no);return n})}>
              <Ring p={p} size={36}/><div style={{flex:1}}><b>Giai đoạn {g.no}</b><div className="sub">{g.title}</div></div><span>{isOpen?'▾':'▸'}</span>
            </button>
            {isOpen&&g.ids.map(i=><div key={i} className="rm-it" onClick={()=>onOpenDoc(i)}>
              <input type="checkbox" checked={!!docDone[i]} onClick={e=>e.stopPropagation()} onChange={e=>toggleDoc(i,e.target.checked)}/>
              <span className="rm-t">{DOCSEC[i]}</span><span className="tag" style={{background:'#0ea5e9'}}>↗ Tài liệu</span>
            </div>)}
          </div>})}
      </>}
    </aside>

    <article className="rm-main" ref={mainRef}><div className="in">
      {!cur?<>
        <h2>🗺️ Lộ trình học CCNA thực chiến</h2>
        <p className="sub">Đi tuần tự 4 giai đoạn từ tài liệu của bạn (lý thuyết → CLI → định tuyến tĩnh → DHCP/NAT/Internet), sau đó học tiếp nhánh bổ sung. Bấm mục ở cột trái để đọc ngay trong trang; phím ← → để chuyển bài.</p>
        <div className="rm-cards">
          {ST.map(s=>{const kc=kinds(s),xs=s.chapters.flatMap(c=>c.sections),nx=xs.find(x=>!done[x.id])
            return <div className="rm-card" key={s.no}>
              <div style={{display:'flex',gap:12,alignItems:'center'}}><Ring p={prog(s)} size={64}/>
                <div><div className="sub">Giai đoạn {s.no}</div><h3 style={{margin:'2px 0'}}>{s.title}</h3></div></div>
              <p className="sub">{s.sub}</p>
              <div className="chips">{Object.entries(kc).map(([k,n])=><span key={k} className="tag" style={{background:KIND[k][1]}}>{KIND[k][0]} {n}</span>)}</div>
              <div style={{margin:'10px 0'}}>
                <button className="on" onClick={()=>pick(ALL[IDX[(nx||xs[0]).id]])}>{nx?(xs.some(x=>done[x.id])?'Tiếp tục':'Bắt đầu'):'Xem lại'}</button></div>
              <details><summary>Giới thiệu & mục tiêu của giai đoạn</summary><div className="rd" onClick={doCopy} dangerouslySetInnerHTML={{__html:s.intro}}/></details>
            </div>})}
        </div>
        <h3 style={{marginTop:24}}>Nhánh bổ sung (tab Tài liệu)</h3>
        <p className="sub">Tên các chương trong 4 file không có VLAN/STP, OSPF, ACL, Wireless… nên mình nối thêm 4 giai đoạn từ tài liệu tổng hợp để lộ trình đủ phạm vi CCNA. Tiến độ ở đây dùng chung ô “đã học” của tab Tài liệu.</p>
        <div className="rm-cards">{EXTRA.map(g=>{const d=g.ids.filter(i=>docDone[i]).length
          return <div className="rm-card" key={g.no}><div style={{display:'flex',gap:12,alignItems:'center'}}><Ring p={d/g.ids.length} size={48}/>
            <div><div className="sub">Giai đoạn {g.no} · {d}/{g.ids.length} phần</div><b>{g.title}</b></div></div></div>})}</div>
      </>:<>
        <div className="rm-bar">
          <button className="rm-back" onClick={()=>setRm(r=>({...r,sel:null}))}>← Tổng quan</button>
          <span className="sub">Giai đoạn {cur.st} › {cur.ch.title.split(':')[0]}</span><Tag k={cur.kind}/><span className="sub">≈ {cur.min} phút đọc</span>
        </div>
        <h2>{cur.title}</h2>
        <div className="rd" onClick={doCopy} dangerouslySetInnerHTML={{__html:cur.html}}/>
        {cur.ch.refs.length>0&&<div className="rm-refs"><b>Tra cứu thêm trong tab Tài liệu:</b>{' '}
          {cur.ch.refs.map(r=><button key={r} className="chip" onClick={()=>onOpenDoc(r)}>{DOCSEC[r]}</button>)}</div>}
        <div className="rm-nav">
          <button disabled={IDX[cur.id]===0} onClick={()=>go(-1)}>← Trước</button>
          <button className={done[cur.id]?'':'on'} onClick={()=>setDone(cur.id,!done[cur.id])}>{done[cur.id]?'✓ Đã học (bấm để bỏ)':'Đánh dấu đã học'}</button>
          <button disabled={IDX[cur.id]===total-1} onClick={()=>{setDone(cur.id,true);go(1)}}>Học xong & tiếp →</button>
        </div>
      </>}
    </div></article>
  </div>
}
