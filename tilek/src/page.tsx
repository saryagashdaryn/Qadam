'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

type Role = 'teacher' | 'student' | 'parent' | 'alumni';
type Wish = {id: string; name: string; role: Role; message: string; created_at: string};
const roles: Record<Role, string> = {teacher:'Мұғалім',student:'Оқушы',parent:'Ата-ана',alumni:'Түлек'};
const icons: Record<Role,string> = {teacher:'✦',student:'✧',parent:'♡',alumni:'◇'};

const months = ['қаңтар','ақпан','наурыз','сәуір','мамыр','маусым','шілде','тамыз','қыркүйек','қазан','қараша','желтоқсан'];
function formatDate(value: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {day:'numeric',month:'numeric',year:'numeric',timeZone:'Asia/Qyzylorda'}).formatToParts(new Date(value));
  const get = (type: string) => parts.find(p=>p.type===type)?.value || '';
  return `${get('day')} ${months[Number(get('month'))-1]} ${get('year')}`;
}

export default function Home() {
  const [wishes,setWishes] = useState<Wish[]>([]);
  const [loaded,setLoaded] = useState(false);
  const [loadError,setLoadError] = useState('');
  const [filter,setFilter] = useState<Role | 'all'>('all');
  const [name,setName] = useState('');
  const [role,setRole] = useState<Role | ''>('');
  const [message,setMessage] = useState('');
  const [consent,setConsent] = useState(false);
  const [sending,setSending] = useState(false);
  const [feedback,setFeedback] = useState('');
  const [success,setSuccess] = useState(false);
  const [copied,setCopied] = useState(false);
  const submissionId = useRef('');
  const load = useCallback(async () => {
    try {
      const r=await fetch('./wishes.json',{cache:'no-store'}); const d=await r.json() as {wishes: Wish[]; error?: string};
      if (!r.ok) throw new Error(d.error);
      setWishes(d.wishes);setLoaded(true);setLoadError('');
    } catch {setLoadError('Тілектерді жүктеу мүмкін болмады. Қайта жүктеп көріңіз.');}
  },[]);
  useEffect(()=>{load();const t=setInterval(load,30000);return ()=>clearInterval(t);},[load]);
  const full = loaded && wishes.length >= 35;
  async function copyLink() {
    try {await navigator.clipboard.writeText(window.location.href.split('#')[0]);setCopied(true);setTimeout(()=>setCopied(false),2500);}
    catch {setFeedback('Сілтемені браузердің мекенжай жолағынан көшіре аласыз.');setSuccess(false);}
  }
  const filtered=filter==='all'?wishes:wishes.filter(w=>w.role===filter);
  return <>
    <header className="topbar"><a href="#" className="brand"><span className="brand-icon">4<span>МІ</span></span><span>Сарыағаш ауданының<br/><strong>№4 мамандандырылған мектеп-интернаты</strong></span></a><span className="header-note">ОРТАҚ МЕРЕКЕ · ОРТАҚ ТІЛЕК</span></header>
    <main>
      <section className="hero">
        <div className="hero-art" aria-hidden="true"><svg className="sun" viewBox="0 0 440 440"><circle cx="220" cy="220" r="170" fill="none" stroke="currentColor" strokeWidth="1"/>{Array.from({length:32},(_,i)=><path key={i} d="M220 25 Q206 50 220 75 Q234 50 220 25" transform={`rotate(${i*11.25} 220 220)`} fill="currentColor" opacity=".62"/>)}<circle cx="220" cy="220" r="138" fill="none" stroke="currentColor" strokeDasharray="2 10"/><circle cx="220" cy="220" r="118" fill="none" stroke="currentColor" opacity=".25"/></svg><div className="anniversary"><span>35</span><small>ЖЫЛ ТӘУЕЛСІЗДІК</small></div><span className="art-caption">1991 — 2026</span></div>
        <div className="hero-copy"><div className="eyebrow"><span/>16 ЖЕЛТОҚСАН · ТӘУЕЛСІЗДІК КҮНІ</div><h1>Тәуелсіздікке —<br/><em>35 тілек</em></h1><p className="hero-lead">Бір ел. Бір жүрек. Мың арман.</p><p className="hero-text">Ұстаздың ұлағаты, оқушының арманы, ата-ананың ақ батасы мен түлектің ізгі ниеті — елдігімізге арналсын.</p><a className="primary hero-button" href="#wish-form">Өз тілегімді қалдыру <span>✦</span></a><div className="hero-bottom">35 жыл — 35 жүрекжарды тілек</div></div>
      </section>
      <section className="campaign-strip" aria-label="Тілектер есебі"><div className="strip-intro"><span className="little-sun">✺</span><div><strong>Тәуелсіздік — ортақ қазынамыз</strong><p>Мектебіміздің үлкен отбасынан туған елге ақ тілек.</p></div></div><div className="count-box"><div><strong>{loaded?wishes.length:'—'}<small> / 35</small></strong><span>жарияланған тілек</span></div><div><strong>{loaded?Math.max(0,35-wishes.length):'—'}</strong><span>жарияланатын орын</span></div></div><div className="progress" aria-hidden="true"><span style={{width:`${wishes.length/35*100}%`}}/></div></section>
      <div className="content-grid">
        <section className="form-panel" id="wish-form"><div className="section-kicker">ЕЛГЕ ДЕГЕН ІЗГІ НИЕТ</div><h2>Жүректен шыққан<br/>сөзіңізді арнаңыз</h2><p className="section-text">Мұғалімдер, оқушылар, ата-аналар мен түлектерді мерекелік тілек қалдыруға шақырамыз.</p>
          <div className="form-intro"><div className="role-options">{(Object.keys(roles) as Role[]).map(r=><div key={r} className="role"><span aria-hidden="true">{icons[r]}</span>{roles[r]}</div>)}</div><div className="form-note"><span aria-hidden="true">✦</span><h3>Ақ тілегіңізді жолдаңыз</h3><p>Атыңызды, қатысушы санатыңызды және туған елге деген тілегіңізді жазыңыз.</p></div><a className="primary submit" href="https://docs.google.com/forms/d/e/1FAIpQLSd_yihVM3MQn-Ph3MR6aWvGgHu0MFPTXMsnIqewa0lm0TQBkA/viewform" target="_blank" rel="noopener noreferrer">Тілек қалдыру<span aria-hidden="true">✦</span></a><p className="form-explanation">Форма жаңа бетте ашылады. ChatGPT аккаунты қажет емес. Тілектер ұйымдастырушының тексеруінен кейін осы бетке жарияланады.</p></div>
          {feedback&&<div className={success?'feedback success':'feedback error'} role={success?'status':'alert'}>{feedback}</div>}
        </section>
        <section className="wishes-panel" aria-labelledby="wishes-title"><div className="wishes-heading"><div><div className="section-kicker">ІЗГІ НИЕТТЕР ТОҒЫСЫ</div><h2 id="wishes-title">Елім деп соққан жүректер</h2></div><span className="wish-count">{loaded?wishes.length:'…'}</span></div><p className="section-text">Әр тілек — ел болашағына деген сенім.</p><div className="filters" aria-label="Қатысушы санаты бойынша сүзу"><button aria-pressed={filter==='all'} className={filter==='all'?'active':''} onClick={()=>setFilter('all')}>Барлығы</button>{(Object.keys(roles) as Role[]).map(r=><button key={r} aria-pressed={filter===r} className={filter===r?'active':''} onClick={()=>setFilter(r)}>{roles[r]}</button>)}</div>
          {loadError&&<div className="load-error" role="alert"><p>{loadError}</p><button onClick={load}>Қайта жүктеу</button></div>}
          {!loaded&&!loadError&&<div className="empty"><span className="loading-spinner"/><p>Ізгі тілектер жүктелуде…</p></div>}
          {loaded&&filtered.length===0&&<div className="empty"><div className="empty-emblem">✧</div><h3>{wishes.length===0?'Ақ тілектер қабылданып жатыр':'Бұл санатта әзірге тілек жоқ'}</h3><p>{wishes.length===0?'Ақ тілектер қабылданып жатыр. Ұйымдастырушы тексергеннен кейін таңдалған 35 тілек осы жерге жарияланады.':'Өз тілегіңізді қосыңыз немесе басқа санатты таңдаңыз.'}</p><a href="#wish-form">Тілек қалдыру</a></div>}
          <div className="wish-list">{filtered.map(w=><article key={w.id} className="wish-card"><div className="card-top"><div className={`avatar ${w.role}`} aria-hidden="true">{w.name.charAt(0).toLocaleUpperCase('kk')}</div><div><h3>{w.name}</h3><span className="role-caption">{roles[w.role]}</span></div><span className="card-star" aria-hidden="true">✦</span></div><p className="wish-message">{w.message}</p><time dateTime={w.created_at}>{formatDate(w.created_at)}</time></article>)}</div>
          <div className="share-panel"><div><strong>Ақ тілектер көбейе берсін</strong><p>Мектеп қауымдастығын бірге қатысуға шақырыңыз.</p></div><button onClick={copyLink}>{copied?'Көшірілді ✓':'Сілтемені көшіру'}</button></div>
        </section>
      </div>
      <section className="closing"><span>✦</span><p>Бірлігіміз бекем, тәуелсіздігіміз мәңгі,<br/><em>болашағымыз жарқын болсын!</em></p><span>✦</span></section>
    </main>
    <footer><strong>Сарыағаш ауданының №4 мамандандырылған мектеп-интернаты</strong><span>ТӘУЕЛСІЗДІККЕ — 35 ТІЛЕК · 2026</span></footer>
  </>;
}
