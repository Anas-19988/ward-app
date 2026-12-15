import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

const initialGoal = Number(localStorage.getItem('ward-goal') || 4)
const initialDone = Number(localStorage.getItem('ward-done') || 0)

function App() {
  const [goal, setGoal] = useState(initialGoal)
  const [done, setDone] = useState(initialDone)
  const [showGoal, setShowGoal] = useState(false)
  const [active, setActive] = useState('الرئيسية')

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
    }
  }, [])

  const progress = Math.min(100, Math.round((done / Math.max(goal, 1)) * 100))
  const saveGoal = (value) => {
    const next = Math.max(1, Math.min(30, Number(value) || 1))
    setGoal(next)
    localStorage.setItem('ward-goal', String(next))
    setShowGoal(false)
  }
  const addPage = () => {
    const next = Math.min(done + 1, goal)
    setDone(next)
    localStorage.setItem('ward-done', String(next))
  }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#home" onClick={() => setActive('الرئيسية')} aria-label="وِرد - الرئيسية">
        <span className="brand-mark">و</span><span><b>وِرد</b><small>رفيقك اليومي مع القرآن الكريم</small></span>
      </a>
      <button className="icon-button" aria-label="الإعدادات" onClick={() => setActive('الإعدادات')}>⚙</button>
    </header>

    <main>
      <section className="welcome">
        <div className="welcome-pattern" aria-hidden="true">۞</div>
        <div className="eyebrow">السَّلَامُ عَلَيْكُمْ</div>
        <h1>اجعل للقرآن<br/><em>نصيباً من يومك</em></h1>
        <p>خطوات صغيرة، وصحبة دائمة مع كتاب الله.</p>
        <a className="primary-button" href="#daily" onClick={() => setActive('وردي')}>ابدأ وردك <span>←</span></a>
      </section>

      <section className="section-heading" id="daily">
        <div><span className="eyebrow dark">وِردك اليومي</span><h2>على قدر استطاعتك</h2></div>
        <button className="text-button" onClick={() => setShowGoal(true)}>تعديل الهدف</button>
      </section>

      <section className="progress-card">
        <div className="progress-copy"><div><strong>{done}</strong><span>من {goal} صفحات</span></div><span className="progress-percent">{progress}%</span></div>
        <div className="progress-track"><span style={{width: `${progress}%`}} /></div>
        <div className="progress-footer"><span>واصل، ولو بصفحة واحدة 🌿</span><button onClick={addPage} disabled={done >= goal}>+ أنجزت صفحة</button></div>
      </section>

      <section className="section-heading compact"><div><span className="eyebrow dark">اكتشف وِرد</span><h2>مساحتك مع القرآن</h2></div></section>
      <section className="feature-grid">
        <button className="feature-card featured" onClick={() => setActive('المصحف')}><span className="feature-icon">۞</span><b>المصحف الشريف</b><small>اقرأ بتدبّر وطمأنينة</small><span className="card-arrow">←</span></button>
        <button className="feature-card" onClick={() => setActive('الاستماع')}><span className="feature-icon">♫</span><b>استمع للقرآن</b><small>اختر القارئ الذي تحب</small><span className="card-arrow">←</span></button>
        <button className="feature-card" onClick={() => setActive('التفسير')}><span className="feature-icon">◈</span><b>التفسير</b><small>تدبّر معاني الآيات</small><span className="card-arrow">←</span></button>
        <button className="feature-card" onClick={() => setActive('علاماتي')}><span className="feature-icon">▱</span><b>علاماتي</b><small>عُد إلى موضع قراءتك</small><span className="card-arrow">←</span></button>
      </section>

      <section className="trust-note"><span>✧</span><p><b>الأمانة أولاً</b><br/>لن نعرض نصاً قرآنياً قبل التحقق من مطابقته لمصدر موثوق.</p></section>
      {active !== 'الرئيسية' && <div className="notice"><b>{active}</b><span>هذا القسم ضمن مراحل التطوير القادمة.</span><button onClick={() => setActive('الرئيسية')}>العودة للرئيسية</button></div>}
    </main>

    <nav className="bottom-nav" aria-label="التنقل الرئيسي">
      {['الرئيسية', 'المصحف', 'الاستماع', 'علاماتي'].map((item, i) => <button key={item} className={active === item ? 'selected' : ''} onClick={() => setActive(item)}><span>{['⌂','۞','♫','▱'][i]}</span>{item}</button>)}
    </nav>

    {showGoal && <div className="modal-backdrop" onClick={() => setShowGoal(false)}><div className="modal" onClick={e => e.stopPropagation()}><button className="close" onClick={() => setShowGoal(false)}>×</button><span className="eyebrow dark">وِردك اليومي</span><h2>كم صفحة تحب تقرأ يومياً؟</h2><div className="goal-options">{[1,2,4,6,10].map(n => <button className={goal === n ? 'chosen' : ''} key={n} onClick={() => saveGoal(n)}>{n} {n === 1 ? 'صفحة' : 'صفحات'}</button>)}</div><label>أو أدخل عدداً مخصصاً<input type="number" min="1" max="30" defaultValue={goal} id="custom-goal"/></label><button className="primary-button full" onClick={() => saveGoal(document.getElementById('custom-goal').value)}>حفظ الهدف</button></div></div>}
  </div>
}

createRoot(document.getElementById('root')).render(<App />)
