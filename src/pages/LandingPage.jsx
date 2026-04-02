import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { PenLine, Brain, Clock, ArrowRight, Zap } from 'lucide-react'

/* ─── hooks ─── */
function useScrollY() {
  const [y, setY] = useState(0)
  useEffect(() => {
    const fn = () => setY(window.scrollY)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])
  return y
}

function useInView(opts = {}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true) },
      { threshold: opts.threshold || 0.1 }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return [ref, visible]
}

/* ─── mesh blob background ─── */
function MeshBg({ color1, color2, color3, style = {} }) {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0, ...style }}>
      <div style={{ position: 'absolute', width: '65vw', height: '65vw', borderRadius: '50%', background: color1, filter: 'blur(100px)', opacity: 0.5, top: '-20%', left: '-10%', animation: 'blobFloat1 13s ease-in-out infinite' }} />
      <div style={{ position: 'absolute', width: '50vw', height: '50vw', borderRadius: '50%', background: color2, filter: 'blur(90px)', opacity: 0.4, bottom: '-15%', right: '-8%', animation: 'blobFloat2 11s ease-in-out infinite' }} />
      <div style={{ position: 'absolute', width: '38vw', height: '38vw', borderRadius: '50%', background: color3, filter: 'blur(80px)', opacity: 0.3, top: '45%', left: '42%', animation: 'blobFloat3 15s ease-in-out infinite' }} />
    </div>
  )
}

/* ─── marquee strip ─── */
const MARQUEE_ITEMS = [
  '✍️ Distraction-free writing', '🤖 Gemini AI built-in', '🕒 Full AI history',
  '📎 Smart note linking', '🔍 Instant search', '☁️ Synced everywhere',
  '✍️ Distraction-free writing', '🤖 Gemini AI built-in', '🕒 Full AI history',
  '📎 Smart note linking', '🔍 Instant search', '☁️ Synced everywhere',
]

function MarqueeStrip() {
  return (
    <div style={{ overflow: 'hidden', background: 'linear-gradient(135deg,#0f172a,#1e1b4b)', padding: '13px 0', borderTop: '1px solid rgba(99,102,241,0.2)', borderBottom: '1px solid rgba(99,102,241,0.2)' }}>
      <div style={{ display: 'flex', animation: 'marquee 30s linear infinite', width: 'max-content' }}>
        {MARQUEE_ITEMS.map((item, i) => (
          <span key={i} style={{ fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.65)', padding: '0 28px', whiteSpace: 'nowrap', letterSpacing: '0.02em', fontFamily: "'DM Sans', sans-serif" }}>
            {item}
            <span style={{ margin: '0 0 0 28px', color: '#6366f1', opacity: 0.5 }}>•</span>
          </span>
        ))}
      </div>
    </div>
  )
}

export default function LandingPage() {
  const navigate = useNavigate()
  const scrollY = useScrollY()
  const [heroVisible, setHeroVisible] = useState(false)

  const [featRef, featVis] = useInView({ threshold: 0.08 })
  const [previewRef, previewVis] = useInView({ threshold: 0.08 })
  const [ctaRef, ctaVis] = useInView({ threshold: 0.1 })

  const [activeNote, setActiveNote] = useState(0)
  const notes = ['Meeting Notes', 'Project Ideas', 'Daily Journal', 'Research']
  const noteLines = [
    [100, 80, 65, 0, 90, 55, 70],
    [85, 70, 100, 0, 60, 90],
    [75, 95, 50, 0, 80, 65, 45],
    [100, 75, 85, 0, 55, 95],
  ]
  const aiPrompts = [
    'Summarize key action items from this meeting...',
    'Generate a prioritized task list...',
    'Identify mood patterns this week...',
    'Extract key findings and citations...',
  ]

  useEffect(() => { setTimeout(() => setHeroVisible(true), 80) }, [])
  const navScrolled = scrollY > 40

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: '#fefefe', color: '#1e293b', overflowX: 'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,300&family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        * { margin:0; padding:0; box-sizing:border-box; }
        html { scroll-behavior:smooth; }

        @keyframes blobFloat1 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(3%,4%) scale(1.06)} }
        @keyframes blobFloat2 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-4%,-3%) scale(1.08)} }
        @keyframes blobFloat3 { 0%,100%{transform:translate(0,0)} 50%{transform:translate(2%,-5%)} }
        @keyframes blink    { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes marquee  { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        @keyframes floatUp  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes floatAlt { 0%,100%{transform:translateY(0) rotate(-1deg)} 50%{transform:translateY(-14px) rotate(1deg)} }
        @keyframes spinRing { to{transform:rotate(360deg)} }
        @keyframes shimmer  { 0%{background-position:0% center} 100%{background-position:300% center} }

        .cta-primary {
          background: linear-gradient(135deg,#6366f1 0%,#8b5cf6 100%);
          border:none; border-radius:14px; color:white;
          font-family:'DM Sans',sans-serif; font-weight:600; font-size:14px;
          padding:13px 28px; cursor:pointer;
          box-shadow:0 8px 28px rgba(99,102,241,0.35);
          transition:transform 0.2s, box-shadow 0.2s;
          display:inline-flex; align-items:center; gap:8px;
        }
        .cta-primary:hover { transform:translateY(-2px) scale(1.03); box-shadow:0 14px 40px rgba(99,102,241,0.45); }
        .cta-primary:active { transform:scale(0.97); }

        .cta-ghost {
          background:transparent; border:1.5px solid rgba(99,102,241,0.3);
          border-radius:14px; color:#6366f1;
          font-family:'DM Sans',sans-serif; font-weight:600; font-size:14px;
          padding:13px 28px; cursor:pointer; transition:all 0.2s;
        }
        .cta-ghost:hover { background:rgba(99,102,241,0.06); border-color:#6366f1; }

        .feature-card {
          background:white; border-radius:22px; padding:28px 24px;
          border:1px solid rgba(0,0,0,0.06);
          position:relative; overflow:hidden;
          transition:transform 0.35s cubic-bezier(.34,1.56,.64,1), box-shadow 0.35s;
        }
        .feature-card::before {
          content:''; position:absolute; inset:0;
          background:radial-gradient(circle at 20% 20%,rgba(99,102,241,0.04) 0%,transparent 60%);
          pointer-events:none;
        }
        .feature-card:hover { transform:translateY(-7px) rotate(-0.4deg); box-shadow:0 24px 60px rgba(0,0,0,0.1); }

        .nav-link { color:#64748b; text-decoration:none; font-size:14px; font-weight:500; transition:color 0.2s; }
        .nav-link:hover { color:#6366f1; }

        .note-tab { transition:all 0.2s; cursor:pointer; }
        .note-tab:hover { background:rgba(99,102,241,0.05) !important; }
      `}</style>

      {/* ── NAV ── */}
      <nav style={{
        position: 'fixed', top: 14, left: '50%', transform: 'translateX(-50%)',
        zIndex: 1000,
        width: navScrolled ? 'min(700px,92vw)' : 'min(860px,95vw)',
        background: navScrolled ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.7)',
        backdropFilter: 'blur(20px)',
        border: navScrolled ? '1px solid rgba(99,102,241,0.2)' : '1px solid rgba(255,255,255,0.9)',
        borderRadius: 18, padding: '10px 22px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: navScrolled ? '0 8px 40px rgba(99,102,241,0.1),0 2px 8px rgba(0,0,0,0.06)' : '0 2px 12px rgba(0,0,0,0.04)',
        transition: 'all 0.35s cubic-bezier(.4,0,.2,1)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 9, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <PenLine size={13} color="white" />
          </div>
          <span style={{ fontWeight: 700, fontSize: 17, color: '#1e293b', fontFamily: "'Playfair Display',serif", letterSpacing: '-0.3px' }}>Notiq</span>
        </div>

        <div style={{ display: 'flex', gap: 26 }}>
          {['Features', 'How it works', 'Pricing'].map(l => (
            <a key={l} href="#" className="nav-link">{l}</a>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button onClick={() => navigate('/auth')} className="cta-ghost" style={{ padding: '8px 18px', fontSize: 13, borderRadius: 11 }}>Log in</button>
          <button onClick={() => navigate('/auth')} className="cta-primary" style={{ padding: '8px 18px', fontSize: 13, borderRadius: 11 }}>Get started</button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', overflow: 'hidden', padding: '120px 40px 80px' }}>
        <MeshBg color1="#ddd6fe" color2="#bfdbfe" color3="#fce7f3" />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E\")", opacity: 0.5, pointerEvents: 'none', zIndex: 1 }} />

        <div style={{ maxWidth: 1160, margin: '0 auto', width: '100%', position: 'relative', zIndex: 2, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 70, alignItems: 'center' }}>

          {/* left */}
          <div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 7,
              background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
              borderRadius: 100, padding: '6px 14px', fontSize: 12, color: '#6366f1',
              marginBottom: 28, fontWeight: 600, letterSpacing: 0.3,
              opacity: heroVisible ? 1 : 0,
              transform: heroVisible ? 'none' : 'translateY(16px)',
              transition: 'all 0.6s ease',
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#6366f1', display: 'inline-block', animation: 'blink 1.4s step-end infinite' }} />
              AI-powered note taking
            </div>

            <h1 style={{
              fontSize: 'clamp(40px,5vw,68px)', fontWeight: 700,
              lineHeight: 1.06, letterSpacing: '-2px', marginBottom: 22,
              fontFamily: "'Playfair Display',serif",
              opacity: heroVisible ? 1 : 0,
              transform: heroVisible ? 'none' : 'translateY(28px)',
              transition: 'all 0.7s cubic-bezier(.4,2,.3,1) 0.1s',
            }}>
              Your second brain,{' '}
              <span style={{
                display: 'inline-block',
                background: 'linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899,#6366f1)',
                backgroundSize: '300% auto',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                animation: 'shimmer 4s linear infinite',
                fontStyle: 'italic',
              }}>supercharged.</span>
            </h1>

            <p style={{
              fontSize: 17, color: '#64748b', lineHeight: 1.75, marginBottom: 38, maxWidth: 440, fontWeight: 300,
              opacity: heroVisible ? 1 : 0,
              transform: heroVisible ? 'none' : 'translateY(20px)',
              transition: 'all 0.7s ease 0.2s',
            }}>
              Write, organise, and think with AI by your side — a workspace that moves as fast as your mind does.
            </p>

            <div style={{
              display: 'flex', gap: 12, flexWrap: 'wrap',
              opacity: heroVisible ? 1 : 0,
              transform: heroVisible ? 'none' : 'translateY(20px)',
              transition: 'all 0.7s ease 0.3s',
            }}>
              <button className="cta-primary" onClick={() => navigate('/auth')}>
                Start writing free <ArrowRight size={15} />
              </button>
              <button className="cta-ghost" onClick={() => navigate('/auth')}>Sign in</button>
            </div>

            <div style={{
              display: 'flex', gap: 32, marginTop: 44,
              opacity: heroVisible ? 1 : 0,
              transition: 'all 0.7s ease 0.45s',
            }}>
              {[['10K+', 'Writers'], ['500K+', 'Notes made'], ['4.8 ★', 'Rating']].map(([n, l]) => (
                <div key={l}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', letterSpacing: '-1px', fontFamily: "'Playfair Display',serif" }}>{n}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* right — floating preview */}
          <div style={{
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? 'none' : 'translateX(50px)',
            transition: 'all 0.9s cubic-bezier(.4,2,.3,1) 0.2s',
            position: 'relative',
          }}>
            {/* spinning deco ring */}
            <div style={{ position: 'absolute', top: -20, right: -20, width: 110, height: 110, borderRadius: '50%', border: '2px dashed rgba(99,102,241,0.25)', animation: 'spinRing 18s linear infinite', pointerEvents: 'none' }} />

            {/* floating badge */}
            <div style={{
              position: 'absolute', top: -18, left: 20, zIndex: 10,
              background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
              borderRadius: 12, padding: '8px 14px',
              color: 'white', fontSize: 12, fontWeight: 700,
              boxShadow: '0 8px 24px rgba(99,102,241,0.4)',
              animation: 'floatAlt 4s ease-in-out infinite',
            }}>✨ Gemini AI inside</div>

            {/* floating streak pill */}
            <div style={{
              position: 'absolute', bottom: -18, right: 20, zIndex: 10,
              background: 'white', borderRadius: 100, padding: '8px 14px 8px 10px',
              display: 'flex', alignItems: 'center', gap: 8,
              boxShadow: '0 8px 24px rgba(0,0,0,0.1)', border: '1px solid rgba(0,0,0,0.06)',
              animation: 'floatUp 3.5s ease-in-out infinite',
            }}>
              <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'linear-gradient(135deg,#f59e0b,#ef4444)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>🔥</div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b', lineHeight: 1 }}>7-day streak</div>
                <div style={{ fontSize: 10, color: '#94a3b8' }}>Keep writing!</div>
              </div>
            </div>

            <div style={{ animation: 'floatUp 6s ease-in-out infinite', marginTop: 10 }}>
              <div style={{ background: 'white', borderRadius: 20, border: '1px solid rgba(0,0,0,0.07)', boxShadow: '0 32px 80px rgba(99,102,241,0.14),0 4px 20px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                {/* title bar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc' }}>
                  {['#ff6b6b', '#ffd93d', '#6bcb77'].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
                  <span style={{ fontSize: 11, color: '#94a3b8', marginLeft: 8, fontFamily: 'monospace' }}>notiq.app/dashboard</span>
                </div>
                <div style={{ display: 'flex', height: 230 }}>
                  {/* sidebar */}
                  <div style={{ width: 156, borderRight: '1px solid #f1f5f9', padding: '10px 8px', background: '#fafbfc' }}>
                    <div style={{ fontSize: 10, color: '#cbd5e1', letterSpacing: '0.08em', textTransform: 'uppercase', padding: '0 8px 8px', fontWeight: 600 }}>Notes</div>
                    {notes.map((t, i) => (
                      <div key={t} style={{
                        display: 'flex', alignItems: 'center', gap: 7, fontSize: 12,
                        padding: '6px 8px', borderRadius: 7, marginBottom: 2,
                        background: i === 0 ? 'white' : 'transparent',
                        color: i === 0 ? '#1e293b' : '#94a3b8', fontWeight: i === 0 ? 600 : 400,
                        border: i === 0 ? '1px solid #e2e8f0' : '1px solid transparent',
                      }}>
                        <PenLine size={9} color={i === 0 ? '#6366f1' : '#cbd5e1'} />
                        {t}
                      </div>
                    ))}
                  </div>
                  {/* editor */}
                  <div style={{ flex: 1, padding: '20px 24px' }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', marginBottom: 14, fontFamily: "'Playfair Display',serif" }}>Meeting Notes</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      {[100, 80, 65, 0, 90, 55].map((w, i) => (
                        w === 0 ? <div key={i} style={{ height: 8 }} /> :
                        <div key={i} style={{ height: 7, background: '#f1f5f9', borderRadius: 4, width: `${w}%` }} />
                      ))}
                    </div>
                    <div style={{ marginTop: 14, padding: '8px 12px', background: 'linear-gradient(135deg,#f5f3ff,#eff6ff)', border: '1px solid rgba(99,102,241,0.18)', borderRadius: 9, display: 'flex', alignItems: 'center', gap: 7 }}>
                      <div style={{ width: 18, height: 18, borderRadius: 5, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Zap size={9} color="white" />
                      </div>
                      <span style={{ fontSize: 10, color: '#6366f1', fontStyle: 'italic' }}>Summarize key action items...</span>
                      <div style={{ width: 1.5, height: 10, background: '#6366f1', borderRadius: 1, animation: 'blink 0.9s step-end infinite', marginLeft: 2 }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <MarqueeStrip />

      {/* ── FEATURES ── */}
      <section ref={featRef} style={{ padding: '100px 40px', position: 'relative', overflow: 'hidden' }}>
        <MeshBg color1="#ede9fe" color2="#dbeafe" color3="#fce7f3" style={{ opacity: 0.6 }} />
        <div style={{ maxWidth: 1100, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <div style={{ fontSize: 11, color: '#6366f1', fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 14, opacity: featVis ? 1 : 0, transform: featVis ? 'none' : 'translateY(16px)', transition: 'all 0.5s ease' }}>Features</div>
            <h2 style={{ fontSize: 'clamp(28px,4vw,50px)', fontWeight: 700, letterSpacing: '-1.5px', fontFamily: "'Playfair Display',serif", lineHeight: 1.1, opacity: featVis ? 1 : 0, transform: featVis ? 'none' : 'translateY(20px)', transition: 'all 0.6s ease 0.08s' }}>
              A workspace built for<br />
              <em style={{ fontStyle: 'italic', color: '#6366f1' }}>how you actually think</em>
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 20 }}>
            {[
              { icon: PenLine, title: 'Distraction-free writing', desc: 'A clean editor that disappears around your words. Pure focus, zero noise.', color: '#6366f1', bg: '#f5f3ff', num: '01' },
              { icon: Brain, title: 'Gemini AI built-in', desc: 'Ask questions about your notes. Get smart, contextual answers in seconds.', color: '#8b5cf6', bg: '#ede9fe', num: '02' },
              { icon: Clock, title: 'AI response history', desc: 'Every conversation timestamped and searchable. Never lose an insight again.', color: '#ec4899', bg: '#fdf2f8', num: '03' },
            ].map(({ icon: Icon, title, desc, color, bg, num }, i) => (
              <div key={title} className="feature-card" style={{
                opacity: featVis ? 1 : 0,
                transform: featVis ? 'none' : `translateY(50px) rotate(${i % 2 === 0 ? '-' : ''}3deg)`,
                transition: `all 0.75s cubic-bezier(.34,1.56,.64,1) ${i * 0.1}s`,
                boxShadow: `0 4px 24px ${color}0d`,
              }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg,${color},${color}55)`, borderRadius: '22px 22px 0 0' }} />
                <div style={{ position: 'absolute', bottom: -30, right: -20, width: 120, height: 120, borderRadius: '50%', background: bg, filter: 'blur(30px)', pointerEvents: 'none', opacity: 0.8 }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22, position: 'relative' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 14, background: bg, border: `1.5px solid ${color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={18} color={color} />
                  </div>
                  <span style={{ fontSize: 11, color: '#cbd5e1', fontWeight: 600, letterSpacing: '0.05em' }}>{num}</span>
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, color: '#1e293b', marginBottom: 10, letterSpacing: '-0.3px', fontFamily: "'Playfair Display',serif", position: 'relative' }}>{title}</h3>
                <p style={{ fontSize: 13.5, color: '#64748b', lineHeight: 1.65, fontWeight: 300, position: 'relative' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── INTERACTIVE APP PREVIEW ── */}
      <section ref={previewRef} style={{ padding: '80px 40px 100px', position: 'relative', background: 'linear-gradient(160deg,#f8fafc 0%,#f5f3ff 50%,#eff6ff 100%)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: 48, opacity: previewVis ? 1 : 0, transform: previewVis ? 'none' : 'translateY(24px)', transition: 'all 0.6s ease' }}>
            <div style={{ fontSize: 11, color: '#8b5cf6', fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>Live preview</div>
            <h2 style={{ fontSize: 'clamp(26px,3.5vw,44px)', fontWeight: 700, letterSpacing: '-1.2px', fontFamily: "'Playfair Display',serif" }}>
              Click a note to explore
            </h2>
          </div>

          {/* interactive preview */}
          <div style={{
            background: 'white', borderRadius: 20, border: '1px solid rgba(0,0,0,0.08)',
            boxShadow: '0 40px 100px rgba(99,102,241,0.15),0 8px 30px rgba(0,0,0,0.08)',
            overflow: 'hidden',
            opacity: previewVis ? 1 : 0,
            transform: previewVis ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.97)',
            transition: 'all 0.9s cubic-bezier(.34,1.3,.64,1)',
          }}>
            {/* title bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '11px 16px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc' }}>
              {['#ff6b6b', '#ffd93d', '#6bcb77'].map(c => <div key={c} style={{ width: 11, height: 11, borderRadius: '50%', background: c }} />)}
              <span style={{ fontSize: 11, color: '#94a3b8', marginLeft: 10, fontFamily: 'monospace' }}>notiq.app/dashboard</span>
            </div>

            <div style={{ display: 'flex', height: 300 }}>
              {/* sidebar */}
              <div style={{ width: 180, borderRight: '1px solid #f1f5f9', padding: '12px 8px', background: '#fafbfc' }}>
                <div style={{ fontSize: 10, color: '#cbd5e1', letterSpacing: '0.08em', textTransform: 'uppercase', padding: '0 10px 10px', fontWeight: 600 }}>Notes</div>
                {notes.map((t, i) => (
                  <div key={t} className="note-tab" onClick={() => setActiveNote(i)} style={{
                    display: 'flex', alignItems: 'center', gap: 8, fontSize: 12,
                    padding: '8px 10px', borderRadius: 8, cursor: 'pointer', marginBottom: 2,
                    background: i === activeNote ? 'white' : 'transparent',
                    color: i === activeNote ? '#1e293b' : '#94a3b8',
                    fontWeight: i === activeNote ? 600 : 400,
                    boxShadow: i === activeNote ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                    border: i === activeNote ? '1px solid #e2e8f0' : '1px solid transparent',
                    transition: 'all 0.2s',
                  }}>
                    <PenLine size={10} color={i === activeNote ? '#6366f1' : '#cbd5e1'} />
                    {t}
                  </div>
                ))}
              </div>

              {/* editor */}
              <div style={{ flex: 1, padding: '24px 30px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#1e293b', marginBottom: 18, fontFamily: "'Playfair Display',serif", letterSpacing: '-0.3px', transition: 'all 0.3s' }}>
                  {notes[activeNote]}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
                  {noteLines[activeNote].map((w, i) => (
                    w === 0 ? <div key={i} style={{ height: 12 }} /> :
                    <div key={i} style={{ height: 8, background: '#f1f5f9', borderRadius: 4, width: `${w}%`, transition: 'width 0.4s ease' }} />
                  ))}
                </div>
                {/* AI bar */}
                <div style={{ marginTop: 16, padding: '11px 14px', background: 'linear-gradient(135deg,#f5f3ff,#eff6ff)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 11, display: 'flex', alignItems: 'center', gap: 9 }}>
                  <div style={{ width: 22, height: 22, borderRadius: 7, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Zap size={11} color="white" />
                  </div>
                  <span style={{ fontSize: 12, color: '#6366f1', fontStyle: 'italic', flex: 1, transition: 'all 0.3s' }}>{aiPrompts[activeNote]}</span>
                  <div style={{ width: 2, height: 13, background: '#6366f1', borderRadius: 1, animation: 'blink 0.9s step-end infinite' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section ref={ctaRef} style={{ padding: '80px 40px 100px', position: 'relative', overflow: 'hidden' }}>
        <MeshBg color1="#ddd6fe" color2="#bfdbfe" color3="#fce7f3" />
        <div style={{
          maxWidth: 620, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1,
          opacity: ctaVis ? 1 : 0,
          transform: ctaVis ? 'none' : 'scale(0.93) translateY(30px)',
          transition: 'all 0.8s cubic-bezier(.34,1.56,.64,1)',
        }}>
          <div style={{ background: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(24px)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 32, padding: '56px 44px', boxShadow: '0 24px 80px rgba(99,102,241,0.1)' }}>
            <div style={{ fontSize: 48, marginBottom: 16, display: 'inline-block', animation: ctaVis ? 'floatAlt 3s ease-in-out infinite' : 'none' }}>✍️</div>
            <h2 style={{ fontSize: 'clamp(26px,4vw,46px)', fontWeight: 700, letterSpacing: '-1.5px', marginBottom: 14, fontFamily: "'Playfair Display',serif", lineHeight: 1.1 }}>
              Ready to think<br />
              <em style={{ fontStyle: 'italic', color: '#6366f1' }}>better?</em>
            </h2>
            <p style={{ color: '#64748b', fontSize: 15, marginBottom: 36, lineHeight: 1.7, fontWeight: 300 }}>
              Free forever for the basics. No credit card needed.<br />Just you and your best ideas.
            </p>
            <button className="cta-primary" onClick={() => navigate('/auth')} style={{ fontSize: 15, padding: '15px 44px', borderRadius: 16 }}>
              Start writing free <ArrowRight size={15} />
            </button>
            <div style={{ marginTop: 18, fontSize: 12, color: '#94a3b8' }}>Trusted by 10,000+ writers worldwide</div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: '#0f172a', color: 'white', padding: '52px 40px 32px', position: 'relative', overflow: 'hidden' }}>
        {[
          { top: '15%', left: '6%', color: '#6366f1', size: 7 },
          { top: '50%', left: '3%', color: '#8b5cf6', size: 5 },
          { top: '20%', right: '8%', color: '#ec4899', size: 8 },
          { top: '65%', right: '5%', color: '#6366f1', size: 6 },
        ].map((d, i) => (
          <div key={i} style={{ position: 'absolute', top: d.top, left: d.left, right: d.right, width: d.size, height: d.size, borderRadius: '50%', background: d.color, opacity: 0.5, animation: `blobFloat${(i % 3) + 1} ${6 + i}s ease-in-out infinite` }} />
        ))}

        <div style={{ maxWidth: 1100, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PenLine size={15} color="white" />
            </div>
            <span style={{ fontSize: 20, fontWeight: 700, fontFamily: "'Playfair Display',serif", letterSpacing: '-0.5px' }}>Notiq</span>
          </div>
          <p style={{ color: '#475569', fontSize: 14, maxWidth: 340, lineHeight: 1.7, marginBottom: 40 }}>
            Making writers sharper, thinkers clearer, and ideas last longer.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 28, marginBottom: 44 }}>
            {[
              { head: 'Product', links: ['Features', 'Changelog', 'Roadmap', 'Pricing'] },
              { head: 'Company', links: ['About', 'Blog', 'Careers', 'Press'] },
              { head: 'Legal', links: ['Privacy', 'Terms', 'Cookies', 'GDPR'] },
            ].map(col => (
              <div key={col.head}>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, color: '#334155', textTransform: 'uppercase', marginBottom: 14 }}>{col.head}</div>
                {col.links.map(l => (
                  <div key={l} style={{ marginBottom: 8 }}>
                    <a href="#" style={{ color: '#475569', textDecoration: 'none', fontSize: 13, transition: 'color 0.2s' }}
                      onMouseEnter={e => e.target.style.color = 'white'}
                      onMouseLeave={e => e.target.style.color = '#475569'}
                    >{l}</a>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
            <div style={{ fontSize: 13, color: '#334155' }}>
              ©️ 2025 Notiq · Made with ♥️ using <span style={{ color: '#8b5cf6' }}>Gemini</span> & Supabase
            </div>
            <div style={{ display: 'flex', gap: 10, fontSize: 20 }}>
              {['✍️', '🧠', '⚡', '💡'].map((e, i) => (
                <span key={i} style={{ cursor: 'pointer', display: 'inline-block', transition: 'transform 0.2s' }}
                  onMouseEnter={ev => ev.target.style.transform = 'scale(1.4) rotate(-10deg)'}
                  onMouseLeave={ev => ev.target.style.transform = 'none'}
                >{e}</span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {[['𝕏', '#1DA1F2'], ['in', '#0A66C2'], ['gh', 'white']].map(([l, c]) => (
                <a key={l} href="#" style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: c, textDecoration: 'none', transition: 'all 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                >{l}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}