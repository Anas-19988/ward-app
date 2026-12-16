import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

const surahNames = [
  'الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام',
  'الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد',
  'إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه',
  'الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء',
  'النمل','القصص','العنكبوت','الروم','لقمان','السجدة',
  'الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر',
  'غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية',
  'الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات',
  'الطور','النجم','القمر','الرحمن','الواقعة','الحديد',
  'المجادلة','الحشر','الممتحنة','الصف','الجمعة',
  'المنافقون','التغابن','الطلاق','التحريم','الملك',
  'القلم','الحاقة','المعارج','نوح','الجن','المزمل',
  'المدثر','القيامة','الإنسان','المرسلات','النبأ',
  'النازعات','عبس','التكوير','الانفطار','المطففين',
  'الانشقاق','البروج','الطارق','الأعلى','الغاشية',
  'الفجر','البلد','الشمس','الليل','الضحى','الشرح',
  'التين','العلق','القدر','البينة','الزلزلة','العاديات',
  'القارعة','التكاثر','العصر','الهمزة','الفيل','قريش',
  'الماعون','الكوثر','الكافرون','النصر','المسد',
  'الإخلاص','الفلق','الناس'
]

const initialGoal = Number(localStorage.getItem('ward-goal') || 4)
const initialDone = Number(localStorage.getItem('ward-done') || 0)

function App() {
  const [goal, setGoal] = useState(initialGoal)
  const [done, setDone] = useState(initialDone)
  const [showGoal, setShowGoal] = useState(false)
  const [active, setActive] = useState('الرئيسية')
  const [verses, setVerses] = useState({})
  const [selectedSurah, setSelectedSurah] = useState(null)
  const [loading, setLoading] = useState(false)
  const [quranError, setQuranError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {})
      })
    }
  }, [])

  useEffect(() => {
    if (active !== 'المصحف' || Object.keys(verses).length > 0) return

    let cancelled = false

    async function loadQuran() {
      setLoading(true)
      setQuranError('')

      try {
        const response = await fetch('/quran-uthmani.txt')

        if (!response.ok) {
          throw new Error('Quran file could not be loaded')
        }

        const text = await response.text()
        const result = {}

        text.split(/\r?\n/).forEach(line => {
          if (!/^\d+\|\d+\|/.test(line)) return

          const first = line.indexOf('|')
          const second = line.indexOf('|', first + 1)

          const surah = Number(line.slice(0, first))
          const ayah = Number(line.slice(first + 1, second))
          const verseText = line.slice(second + 1)

          if (
            surah >= 1 &&
            surah <= 114 &&
            ayah > 0 &&
            verseText
          ) {
            if (!result[surah]) result[surah] = []

            result[surah].push({
              number: ayah,
              text: verseText
            })
          }
        })

        const valid =
          Object.keys(result).length === 114 &&
          result[1]?.length === 7 &&
          result[2]?.length === 286 &&
          result[114]?.length === 6

        if (!valid) {
          throw new Error('Quran data validation failed')
        }

        if (!cancelled) {
          setVerses(result)
          setLoading(false)
        }
      } catch (error) {
        if (!cancelled) {
          setQuranError(
            'تعذر تحميل ملف القرآن أو التحقق من بياناته. حاول مرة أخرى.'
          )
          setLoading(false)
        }
      }
    }

    loadQuran()

    return () => {
      cancelled = true
    }
  }, [active, retry, verses])

  const progress = Math.min(
    100,
    Math.round((done / Math.max(goal, 1)) * 100)
  )

  const saveGoal = value => {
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

  const openMushaf = () => {
    setSelectedSurah(null)
    setActive('المصحف')
  }

  // فصل البسملة من بداية الآية الأولى للعرض فقط.
  // النص الأصلي في ملف Tanzil لا يتغير.
  const getSurahDisplay = surahNumber => {
    const surahVerses = verses[surahNumber] || []

    if (
      surahNumber === 1 ||
      surahNumber === 9 ||
      !surahVerses.length
    ) {
      return {
        basmala: null,
        verses: surahVerses
      }
    }

    const firstVerse = surahVerses[0]
    const words = firstVerse.text.trim().split(/\s+/)

    const looksLikeBasmala =
      words.length >= 5 &&
      words[0].startsWith('ب') &&
      words[1].startsWith('ٱللَّه') &&
      words[2].startsWith('ٱلرَّحْمَـٰن') &&
      words[3].startsWith('ٱلرَّحِيم')

    if (!looksLikeBasmala) {
      return {
        basmala: null,
        verses: surahVerses
      }
    }

    const basmala = words.slice(0, 4).join(' ')
    const firstAyahRemainder = words.slice(4).join(' ')

    const displayedVerses = surahVerses.map((verse, index) => {
      if (index !== 0) return verse

      return {
        ...verse,
        text: firstAyahRemainder
      }
    })

    return {
      basmala,
      verses: displayedVerses
    }
  }

  const goHome = () => {
    setActive('الرئيسية')
    setSelectedSurah(null)
  }

  return (
    <div className="app-shell">

      <header className="topbar">
        <a
          className="brand"
          href="#home"
          onClick={goHome}
          aria-label="وِرد - الرئيسية"
        >
          <span className="brand-mark">و</span>
          <span>
            <b>وِرد</b>
            <small>رفيقك اليومي مع القرآن الكريم</small>
          </span>
        </a>

        <button
          className="icon-button"
          aria-label="الإعدادات"
          onClick={() => setActive('الإعدادات')}
        >
          ⚙
        </button>
      </header>

      {active === 'المصحف' ? (

        <main className="quran-section">

          <div className="quran-header">
            <div className="eyebrow">كِتَابُ اللَّهِ</div>
            <h2>المصحف الشريف</h2>
            <p>اقرأ بتدبّر وطمأنينة</p>
          </div>

          {selectedSurah === null ? (

            <>
              <h2>سور القرآن الكريم</h2>

              {loading && (
                <div className="quran-loading">
                  جارٍ تحميل القرآن الكريم...
                </div>
              )}

              {quranError && (
                <div className="notice">
                  <span>{quranError}</span>
                  <button onClick={() => setRetry(value => value + 1)}>
                    إعادة المحاولة
                  </button>
                </div>
              )}

              {!loading && !quranError && (
                <div className="surah-list">
                  {surahNames.map((name, index) => {
                    const number = index + 1
                    const count = verses[number]?.length || 0

                    return (
                      <button
                        className="surah-item"
                        key={number}
                        onClick={() => setSelectedSurah(number)}
                      >
                        <b>{number}. {name}</b>
                        <small>{count} آية</small>
                      </button>
                    )
                  })}
                </div>
              )}
            </>

          ) : (

            <>
              <button
                className="quran-back"
                onClick={() => setSelectedSurah(null)}
              >
                ← العودة إلى السور
              </button>

              <div className="quran-header">
                <h2>{surahNames[selectedSurah - 1]}</h2>
                <p>
                  سورة رقم {selectedSurah} ·
                  {verses[selectedSurah]?.length || 0} آية
                </p>
              </div>

              {(() => {
                const display = getSurahDisplay(selectedSurah)

                return (
                  <>
                    {display.basmala && (
                      <div className="quran-verses">
                        <div style={{ textAlign: 'center' }}>
                          {display.basmala}
                        </div>
                      </div>
                    )}

                    <div className="quran-verses">
                      {display.verses.map(ayah => (
                        <React.Fragment key={ayah.number}>
                          {ayah.text}{' '}
                          <span className="quran-verse-number">
                            ﴿{ayah.number}﴾
                          </span>{' '}
                        </React.Fragment>
                      ))}
                    </div>
                  </>
                )
              })()}
            </>
          )}

          <div className="trust-note">
            <span>✧</span>
            <p>
              <b>مصدر النص القرآني</b><br />
              نص Tanzil بالرسم العثماني. يُعرض من الملف الأصلي دون تعديله.
            </p>
          </div>

        </main>

      ) : (

        <main>

          <section className="welcome">
            <div className="welcome-pattern" aria-hidden="true">۞</div>
            <div className="eyebrow">السَّلَامُ عَلَيْكُمْ</div>

            <h1>
              اجعل للقرآن<br />
              <em>نصيباً من يومك</em>
            </h1>

            <p>خطوات صغيرة، وصحبة دائمة مع كتاب الله.</p>

            <a
              className="primary-button"
              href="#daily"
              onClick={() => setActive('وردي')}
            >
              ابدأ وردك <span>←</span>
            </a>
          </section>

          <section className="section-heading" id="daily">
            <div>
              <span className="eyebrow dark">وِردك اليومي</span>
              <h2>على قدر استطاعتك</h2>
            </div>

            <button
              className="text-button"
              onClick={() => setShowGoal(true)}
            >
              تعديل الهدف
            </button>
          </section>

          <section className="progress-card">
            <div className="progress-copy">
              <div>
                <strong>{done}</strong>
                <span>من {goal} صفحات</span>
              </div>
              <span className="progress-percent">{progress}%</span>
            </div>

            <div className="progress-track">
              <span style={{ width: `${progress}%` }} />
            </div>

            <div className="progress-footer">
              <span>واصل، ولو بصفحة واحدة 🌿</span>
              <button onClick={addPage} disabled={done >= goal}>
                + أنجزت صفحة
              </button>
            </div>
          </section>

          <section className="section-heading compact">
            <div>
              <span className="eyebrow dark">اكتشف وِرد</span>
              <h2>مساحتك مع القرآن</h2>
            </div>
          </section>

          <section className="feature-grid">

            <button
              className="feature-card featured"
              onClick={openMushaf}
            >
              <span className="feature-icon">۞</span>
              <b>المصحف الشريف</b>
              <small>اقرأ بتدبّر وطمأنينة</small>
              <span className="card-arrow">←</span>
            </button>

            <button
              className="feature-card"
              onClick={() => setActive('الاستماع')}
            >
              <span className="feature-icon">♫</span>
              <b>استمع للقرآن</b>
              <small>اختر القارئ الذي تحب</small>
              <span className="card-arrow">←</span>
            </button>

            <button
              className="feature-card"
              onClick={() => setActive('التفسير')}
            >
              <span className="feature-icon">◈</span>
              <b>التفسير</b>
              <small>تدبّر معاني الآيات</small>
              <span className="card-arrow">←</span>
            </button>

            <button
              className="feature-card"
              onClick={() => setActive('علاماتي')}
            >
              <span className="feature-icon">▱</span>
              <b>علاماتي</b>
              <small>عُد إلى موضع قراءتك</small>
              <span className="card-arrow">←</span>
            </button>

          </section>

          <section className="trust-note">
            <span>✧</span>
            <p>
              <b>الأمانة أولاً</b><br />
              لن نعرض نصاً قرآنياً قبل التحقق من مطابقته لمصدر موثوق.
            </p>
          </section>

          {active !== 'الرئيسية' && (
            <div className="notice">
              <b>{active}</b>
              <span>هذا القسم ضمن مراحل التطوير القادمة.</span>
              <button onClick={goHome}>العودة للرئيسية</button>
            </div>
          )}

        </main>
      )}

      <nav className="bottom-nav" aria-label="التنقل الرئيسي">
        {['الرئيسية', 'المصحف', 'الاستماع', 'علاماتي'].map((item, i) => (
          <button
            key={item}
            className={active === item ? 'selected' : ''}
            onClick={() => {
              setActive(item)
              setSelectedSurah(null)
            }}
          >
            <span>{['⌂', '۞', '♫', '▱'][i]}</span>
            {item}
          </button>
        ))}
      </nav>

      {showGoal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowGoal(false)}
        >
          <div
            className="modal"
            onClick={event => event.stopPropagation()}
          >
            <button
              className="close"
              onClick={() => setShowGoal(false)}
            >
              ×
            </button>

            <span className="eyebrow dark">وِردك اليومي</span>
            <h2>كم صفحة تحب تقرأ يومياً؟</h2>

            <div className="goal-options">
              {[1, 2, 4, 6, 10].map(number => (
                <button
                  className={goal === number ? 'chosen' : ''}
                  key={number}
                  onClick={() => saveGoal(number)}
                >
                  {number} {number === 1 ? 'صفحة' : 'صفحات'}
                </button>
              ))}
            </div>

            <label>
              أو أدخل عدداً مخصصاً
              <input
                type="number"
                min="1"
                max="30"
                defaultValue={goal}
                id="custom-goal"
              />
            </label>

            <button
              className="primary-button full"
              onClick={() => {
                const input = document.getElementById('custom-goal')
                saveGoal(input.value)
              }}
            >
              حفظ الهدف
            </button>
          </div>
        </div>
      )}

    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
