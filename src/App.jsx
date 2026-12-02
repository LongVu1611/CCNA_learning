import {useState,useEffect,useMemo,useRef,useCallback} from 'react'
import D from './data.json'
import {LABS,QUIZ} from './practice.js'
const G=D.glossary
const CH=D.chapters, CM=D.commands, SEC=Object.fromEntries(CH.flatMap(c=>c.sections.map(s=>[s.id,s.terms]))),
  TOTAL=CH.reduce((a,c)=>a+c.sections.length,0)

const useLS=(k,d)=>{
  const [v,s]=useState(()=>{try{const r=localStorage.getItem(k);return r==null?d:JSON.parse(r)}catch{return d}})
  useEffect(()=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},[k,v])
  return [v,s]
}

export default function App(){
  const dark0=typeof matchMedia!=='undefined'&&matchMedia('(prefers-color-scheme: dark)').matches
  const [tab,setTab]=useLS('ccna-tab','doc')
  const [done,setDone]=useLS('ccna-doc',{})
  const [labProgress,setLabProgress]=useLS('ccna-lab-progress',{})
  const [quizAnswers,setQuizAnswers]=useLS('ccna-quiz-answers',{})
  const [theme,setTheme]=useLS('ccna-theme2',dark0?'dark':'light')
  const [q,setQ]=useState('')
  const [side,setSide]=useState(false)
  const sq=useRef()
  useEffect(()=>{document.documentElement.dataset.theme=theme},[theme])
  useEffect(()=>{
    const f=e=>{if(e.key==='/'&&!/INPUT|SELECT/.test(document.activeElement.tagName)){e.preventDefault();setTab('doc');sq.current?.focus()}}
    addEventListener('keydown',f);return()=>removeEventListener('keydown',f)
  },[setTab])
  const goTo=useCallback(id=>{setTab('doc');setQ('');setSide(false);setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'}),80)},[setTab])
  const toggle=(id,v)=>setDone(d=>({...d,[id]:v}))
  return <>
    <header>
      <h1>📘 CCNA</h1>
      {[['doc','Tài liệu'],['cmd','Bảng lệnh'],['lab','Lab'],['quiz','Quiz'],['map','🧠 Sơ đồ tư duy']].map(([k,l])=>
        <button key={k} className={tab===k?'on':''} onClick={()=>setTab(k)}>{l}</button>)}
      {tab==='doc'&&<>
        <input id="q" ref={sq} type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Tìm trong tài liệu…  ( / )"/>
        <button id="mn" onClick={()=>setSide(s=>!s)}>☰ Mục lục</button></>}
      <button onClick={()=>setTheme(t=>t==='dark'?'light':'dark')}>🌓</button>
    </header>
    <div hidden={tab!=='doc'}><Docs q={q} done={done} toggle={toggle} side={side} closeSide={()=>setSide(false)}/></div>
    <div hidden={tab!=='cmd'}><Commands/></div>
    <div hidden={tab!=='lab'}><Labs progress={labProgress} setProgress={setLabProgress}/></div>
    <div hidden={tab!=='quiz'}><QuizPage answers={quizAnswers} setAnswers={setQuizAnswers}/></div>
    <div hidden={tab!=='map'}><MindMap active={tab==='map'} done={done} onOpen={goTo}/></div>
  </>
}

function Labs({progress,setProgress}){
  const [chapterId,setChapterId]=useState(CH[0].id)
  const [revealed,setRevealed]=useState({})
  const lab=LABS.find(item=>item.chapterId===chapterId)
  const chapter=CH.find(item=>item.id===chapterId)
  const steps=progress[chapterId]||{}
  const complete=lab.steps.filter((_,i)=>steps[i]).length
  const toggleStep=index=>setProgress(current=>({
    ...current,
    [chapterId]:{...(current[chapterId]||{}),[index]:!current[chapterId]?.[index]}
  }))
  const toggleSolution=index=>setRevealed(current=>({...current,[`${chapterId}-${index}`]:!current[`${chapterId}-${index}`]}))
  return <main className="practice-page">
    <div className="practice-title"><div><h1>Lab hướng dẫn</h1><p className="sub">Thực hành theo từng chuyên đề. Đánh dấu từng bước để lưu tiến độ trên trình duyệt.</p></div>
      <label className="practice-picker">Chuyên đề
        <select value={chapterId} onChange={e=>setChapterId(e.target.value)}>
          {CH.map(item=><option key={item.id} value={item.id}>{item.short}</option>)}
        </select>
      </label>
    </div>
    <article className="practice-card">
      <div className="practice-card-head"><div><span className="practice-level">{lab.level}</span><h2>{lab.title}</h2></div>
        <span className="practice-count">{complete}/{lab.steps.length} bước</span></div>
      <p>{lab.objective}</p>
      <div className="topology"><strong>{chapter.title}</strong><code>{lab.topology}</code></div>
      <div className="practice-progress"><i style={{width:`${Math.round(100*complete/lab.steps.length)}%`}}/></div>
      <div className="lab-steps">{lab.steps.map((step,index)=>{
        const key=`${chapterId}-${index}`
        return <section className={`lab-step${steps[index]?' is-done':''}`} key={key}>
          <label className="lab-check"><input type="checkbox" checked={!!steps[index]} onChange={()=>toggleStep(index)}/><span>Bước {index+1}</span></label>
          <h3>{step.title}</h3><p>{step.task}</p>
          <div className="expected"><strong>Tự kiểm tra:</strong> {step.check}</div>
          <button className="solution-toggle" aria-expanded={!!revealed[key]} onClick={()=>toggleSolution(index)}>
            {revealed[key]?'Ẩn gợi ý / lời giải':'Xem gợi ý / lời giải'}
          </button>
          {revealed[key]&&<pre className="practice-code"><code>{step.solution}</code></pre>}
        </section>
      })}</div>
    </article>
  </main>
}

function QuizPage({answers,setAnswers}){
  const [chapterId,setChapterId]=useState('all')
  const questions=QUIZ.flatMap(group=>group.questions.map(question=>({...question,chapterId:group.chapterId})))
    .filter(question=>chapterId==='all'||question.chapterId===chapterId)
  const answered=questions.filter(question=>answers[question.id]!==undefined)
  const correct=answered.filter(question=>answers[question.id]===question.answer).length
  const reset=()=>{
    const ids=new Set(questions.map(question=>question.id))
    setAnswers(current=>Object.fromEntries(Object.entries(current).filter(([id])=>!ids.has(id))))
  }
  const selectAnswer=(id,index)=>setAnswers(current=>({...current,[id]:index}))
  return <main className="practice-page">
    <div className="practice-title"><div><h1>Quiz ôn thi</h1><p className="sub">Chọn đáp án để xem giải thích. Câu trả lời được lưu trên trình duyệt này.</p></div>
      <label className="practice-picker">Phạm vi
        <select value={chapterId} onChange={e=>setChapterId(e.target.value)}>
          <option value="all">Tất cả chuyên đề</option>
          {CH.map(item=><option key={item.id} value={item.id}>{item.short}</option>)}
        </select>
      </label>
    </div>
    <div className="quiz-summary"><strong>Điểm hiện tại: {correct}/{answered.length}</strong><span>Đã trả lời {answered.length}/{questions.length} câu</span>
      <button onClick={reset} disabled={!answered.length}>Làm lại phạm vi này</button></div>
    {QUIZ.filter(group=>chapterId==='all'||group.chapterId===chapterId).map(group=>{
      const currentChapter=CH.find(item=>item.id===group.chapterId)
      return <section className="quiz-group" key={group.chapterId}>
        {chapterId==='all'&&<h2>{currentChapter.title}</h2>}
        {group.questions.map((question,index)=>{
          const selected=answers[question.id]
          return <article className="quiz-question" key={question.id}>
            <h3>{index+1}. {question.question}</h3>
            <div className="quiz-options">{question.options.map((option,optionIndex)=>{
              const isSelected=selected===optionIndex
              const state=selected===undefined?'':optionIndex===question.answer?' is-correct':isSelected?' is-wrong':''
              return <button key={option} className={`quiz-option${isSelected?' is-selected':''}${state}`}
                aria-pressed={isSelected} onClick={()=>selectAnswer(question.id,optionIndex)}>
                <span>{String.fromCharCode(65+optionIndex)}.</span> {option}
              </button>
            })}</div>
            {selected!==undefined&&<p className={`quiz-feedback${selected===question.answer?' is-correct':' is-wrong'}`}>
              <strong>{selected===question.answer?'Chính xác.':'Chưa đúng.'}</strong> {question.explanation}
            </p>}
          </article>
        })}
      </section>
    })}
  </main>
}

function Docs({q,done,toggle,side,closeSide}){
  const ql=q.trim().toLowerCase()
  const [act,setAct]=useState('')
  const [cur,setCur]=useState(null)
  const nDone=Object.values(done).filter(Boolean).length
  const pct=Math.round(100*nDone/TOTAL)
  const match=s=>!ql||s.text.includes(ql)
  const found=CH.reduce((a,c)=>a+c.sections.filter(match).length,0)
  useEffect(()=>{
    const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&setAct(e.target.id)),{rootMargin:'-70px 0px -70% 0px'})
    document.querySelectorAll('.sec').forEach(s=>io.observe(s))
    return()=>io.disconnect()
  },[])
  const copy=e=>{
    const b=e.target.closest('button.cp');if(!b)return
    const t=b.parentElement.querySelector('code')?.textContent||''
    navigator.clipboard?.writeText(t).then(()=>{b.textContent='Đã chép'},()=>{b.textContent='Lỗi'})
    setTimeout(()=>{b.textContent='Sao chép'},1500)
  }
  return <div className="wrap">
    <nav id="side" className={side?'open':''}>
      <div>Tiến độ: {nDone}/{TOTAL} phần ({pct}%)</div>
      <div id="bar"><i style={{width:pct+'%'}}/></div>
      {CH.map(c=>{const ss=c.sections.filter(match);return ss.length>0&&<div key={c.id}>
        <div className="tc">{c.short}</div>
        {ss.map(s=><a key={s.id} href={'#'+s.id} onClick={closeSide} className={(act===s.id?'act ':'')+(done[s.id]?'done':'')}>{s.title}</a>)}
      </div>})}
    </nav>
    <main onClick={e=>{copy(e);const t=e.target.closest('.term');t&&setCur(t.dataset.k)}}
      onMouseOver={e=>{const t=e.target.closest?.('.term');t&&setCur(t.dataset.k)}}>
      <div className="sub">{ql&&`Tìm thấy ${found} phần chứa “${q}”`}</div>
      {CH.map(c=><section key={c.id} id={c.id} className={c.sections.some(match)?'':'hid'}>
        <h1>{c.title}</h1><p className="sub">{c.sub}</p>
        {c.sections.map(s=><div key={s.id} id={s.id} className={'sec'+(match(s)?'':' hid')}>
          <label className="dn"><input type="checkbox" checked={!!done[s.id]} onChange={e=>toggle(s.id,e.target.checked)}/>đã học</label>
          <div dangerouslySetInnerHTML={{__html:s.html}}/>
        </div>)}
      </section>)}
    </main>
    <Note cur={cur} setCur={setCur} act={act}/>
  </div>
}

/* Panel ghi chú thuật ngữ bên phải */
function Note({cur,setCur,act}){
  const [gq,setGq]=useState('')
  const res=useMemo(()=>{const k=gq.trim().toLowerCase();return k?Object.values(G).filter(t=>(t.n+' '+t.full+' '+t.a.join(' ')).toLowerCase().includes(k)).slice(0,10):[]},[gq])
  const t=cur&&G[cur]
  const chip=k=><button key={k} className={'chip'+(k===cur?' on':'')} onClick={()=>setCur(k)}>{G[k].n}</button>
  const here=SEC[act]||[]
  return <aside id="note" className={t?'show':''}>
    <input type="search" value={gq} onChange={e=>setGq(e.target.value)} placeholder="Tra thuật ngữ… (vd: stp, nat)"/>
    {res.length>0&&<div className="chips">{res.map(r=>chip(r.k))}</div>}
    {t?<div className="card"><button className="x" onClick={()=>setCur(null)}>✕</button>
      <h3>{t.n}</h3>{t.full&&<div className="sub">{t.full}</div>}<p>{t.d}</p>{t.note&&<div className="note">{t.note}</div>}</div>
     :<p className="sub">Rê chuột (hoặc chạm) vào từ có <span className="term">gạch chân chấm</span> trong bài để xem giải thích ở đây.</p>}
    {here.length>0&&<><div className="tc">Thuật ngữ trong phần đang đọc</div><div className="chips">{here.map(chip)}</div></>}
  </aside>
}

function Commands(){
  const [g,setG]=useState(''),[b,setB]=useState(''),[q,setQ]=useState(''),[hit,setHit]=useState(-1)
  const groups=useMemo(()=>[...new Set(CM.map(r=>r[0]))],[])
  const rows=useMemo(()=>{const k=q.toLowerCase();return CM.filter(x=>(!g||x[0]===g)&&(!b||x[6]===b)&&(!k||x.join(' ').toLowerCase().includes(k)))},[g,b,q])
  const copy=(t,i)=>{navigator.clipboard?.writeText(t.split('  (')[0].trim());setHit(i);setTimeout(()=>setHit(-1),1200)}
  return <div style={{padding:'12px 18px 60px'}}>
    <p className="sub">Lọc theo nhóm, blueprint hoặc từ khóa. Bấm vào lệnh để sao chép. “Cả hai” = CCNA v1.1 và v2.0; “Ngoài blueprint” = học để hiểu, ưu tiên thấp.</p>
    <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:10}}>
      <select value={g} onChange={e=>setG(e.target.value)}><option value="">Tất cả nhóm</option>{groups.map(x=><option key={x}>{x}</option>)}</select>
      <select value={b} onChange={e=>setB(e.target.value)}><option value="">Mọi blueprint</option>{['Cả hai','v1.1','v2.0','Ngoài blueprint'].map(x=><option key={x}>{x}</option>)}</select>
      <input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Tìm lệnh, ví dụ: ospf, vlan, nat…"/>
      <span className="sub">{rows.length} / {CM.length} lệnh</span>
    </div>
    <div className="tw"><table><thead><tr><th>Nhóm</th><th>Chủ đề</th><th>Lệnh</th><th>Giải thích</th><th>Lưu ý</th><th>Blueprint</th></tr></thead>
    <tbody>{rows.map((x,i)=><tr key={x[0]+x[3]+i} className="cmdrow">
      <td>{x[0]}</td><td>{x[1]}</td>
      <td onClick={()=>copy(x[3],i)} title="Bấm để sao chép">{hit===i?'✓ Đã chép':x[3]}<br/><span className="sub">{x[2]}</span></td>
      <td>{x[4]}</td><td>{x[5]}</td><td>{x[6]}</td></tr>)}</tbody></table></div>
  </div>
}

/* ---------- Sơ đồ tư duy: SVG thuần React, pan/zoom, thu gọn/mở rộng ---------- */
const XS=[0,130,420,740], WS=[90,250,280,280], ROW=30
const cut=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s
const col=h=>`hsl(${h} 55% 45%)`

function MindMap({active,done,onOpen}){
  const tree=useMemo(()=>({id:'root',label:'CCNA',children:CH.map((c,i)=>({id:c.id,label:c.short,hue:(i*47+205)%360,
    children:c.sections.map(s=>({id:s.id,label:s.title,sec:s.id,
      children:s.h3.map((h,j)=>({id:s.id+'-'+j,label:h,sec:s.id}))}))}))}),[])
  const [exp,setExp]=useState(()=>new Set(['root']))
  const [v,setV]=useState({x:20,y:200,k:1})
  const [fitN,setFitN]=useState(0)
  const ref=useRef(),drag=useRef(null)

  const {nodes,links}=useMemo(()=>{
    const nodes=[],links=[];let y=0
    const walk=(n,d,hue)=>{
      hue=n.hue??hue
      const kids=exp.has(n.id)?(n.children||[]).map(k=>walk(k,d+1,hue)):[]
      const cy=kids.length?(kids[0].y+kids[kids.length-1].y)/2:(y+=ROW)-ROW
      const o={n,d,y:cy,hue};nodes.push(o);kids.forEach(k=>links.push([o,k]));return o
    }
    walk(tree,0,200);return{nodes,links}
  },[tree,exp])

  const fit=useCallback(()=>{
    const el=ref.current;if(!el||!el.clientWidth)return
    const W=el.clientWidth,H=el.clientHeight
    const mx=Math.max(...nodes.map(o=>XS[o.d]+WS[o.d])),ys=nodes.map(o=>o.y)
    const y0=Math.min(...ys)-30,y1=Math.max(...ys)+30
    const k=Math.max(.3,Math.min(1,(W-40)/mx,(H-60)/(y1-y0)))
    setV({k,x:20,y:H/2-(y0+y1)/2*k})
  },[nodes])
  useEffect(()=>{if(active)fit()},[active,fitN]) // eslint-disable-line

  useEffect(()=>{
    const el=ref.current
    const f=e=>{e.preventDefault();const r=el.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top
      setV(o=>{const k=Math.min(2.5,Math.max(.2,o.k*(e.deltaY<0?1.1:.9)));return{k,x:px-(px-o.x)*k/o.k,y:py-(py-o.y)*k/o.k}})}
    el.addEventListener('wheel',f,{passive:false});return()=>el.removeEventListener('wheel',f)
  },[])
  const zoom=m=>setV(o=>({...o,k:Math.min(2.5,Math.max(.2,o.k*m))}))

  const preset=lvl=>{
    const s=new Set(['root'])
    if(lvl>=1)CH.forEach(c=>s.add(c.id))
    if(lvl>=2)CH.forEach(c=>c.sections.forEach(x=>s.add(x.id)))
    setExp(s);setFitN(n=>n+1)
  }
  const flip=id=>setExp(s=>{const t=new Set(s);t.has(id)?t.delete(id):t.add(id);return t})

  return <div className="mapbox">
    <div className="mtool">
      <button onClick={()=>preset(0)}>Gốc</button><button onClick={()=>preset(1)}>Chương</button>
      <button onClick={()=>preset(2)}>Bài học</button><button onClick={()=>preset(3)}>Chi tiết</button>
      <button onClick={()=>zoom(1.2)}>＋</button><button onClick={()=>zoom(1/1.2)}>－</button><button onClick={fit}>Vừa khung</button>
    </div>
    <svg ref={ref}
      onPointerDown={e=>{drag.current={sx:e.clientX,sy:e.clientY,x:v.x,y:v.y,moved:false}}}
      onPointerMove={e=>{const d=drag.current;if(!d||!e.buttons)return
        const dx=e.clientX-d.sx,dy=e.clientY-d.sy;if(Math.abs(dx)+Math.abs(dy)>4)d.moved=true
        if(d.moved)setV(o=>({...o,x:d.x+dx,y:d.y+dy}))}}>
      <g transform={`translate(${v.x} ${v.y}) scale(${v.k})`}>
        {links.map(([a,b])=>{const x1=XS[a.d]+WS[a.d],x2=XS[b.d],m=(x1+x2)/2
          return <path key={b.n.id} className="lnk" stroke={col(b.hue)} d={`M${x1} ${a.y}C${m} ${a.y} ${m} ${b.y} ${x2} ${b.y}`}/>})}
        {nodes.map(o=>{
          const {n,d}=o,w=WS[d],kids=n.children?.length,open=exp.has(n.id)
          const label=(kids?(open?'▾ ':'▸ '):'')+(done[n.sec]&&d===2?'✓ ':'')+cut(n.label,Math.floor((w-(n.sec?40:18))/6.4))
          const fill=d===0?'var(--ac)':d===1?col(o.hue):'var(--card)'
          return <g key={n.id} className="nd" transform={`translate(${XS[d]} ${o.y-12})`}
            onClick={()=>{if(drag.current?.moved)return;kids&&flip(n.id)}}>
            <title>{n.label}</title>
            <rect width={w} height="24" rx="6" fill={fill} stroke={d>1?col(o.hue):'none'} strokeWidth="1.4"/>
            <text x="8" y="12.5" dominantBaseline="central" fill={d<2?'#fff':'var(--fg)'}>{label}</text>
            {n.sec&&<text className="go" x={w-18} y="12.5" dominantBaseline="central" fill={col(o.hue)}
              onClick={e=>{e.stopPropagation();if(!drag.current?.moved)onOpen(n.sec)}}>↗</text>}
          </g>})}
      </g>
    </svg>
    <div className="mhint">Kéo để di chuyển · cuộn chuột để zoom · bấm nút để mở/thu gọn · ↗ để mở bài học</div>
  </div>
}
