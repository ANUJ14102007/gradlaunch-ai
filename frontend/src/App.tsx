import { lazy, Suspense, useState } from 'react'
import type { CSSProperties, PointerEvent, ReactNode, SVGProps } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import ToolErrorBoundary from './components/ToolErrorBoundary'

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string }

function createIcon(name: string) {
  function Icon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
    return (
      <svg
        aria-hidden="true"
        data-icon={name}
        fill="none"
        height={size}
        viewBox="0 0 24 24"
        width={size}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
        {...props}
      >
        <circle cx="12" cy="12" r="8" />
        <path d="M8 12h8M12 8v8" />
      </svg>
    )
  }

  Icon.displayName = name
  return Icon
}

const ArrowDownRight = createIcon('ArrowDownRight')
const ArrowRight = createIcon('ArrowRight')
const ArrowUpRight = createIcon('ArrowUpRight')
const BrainCircuit = createIcon('BrainCircuit')
const BriefcaseBusiness = createIcon('BriefcaseBusiness')
const Check = createIcon('Check')
const ChevronRight = createIcon('ChevronRight')
const Compass = createIcon('Compass')
const FileText = createIcon('FileText')
const GraduationCap = createIcon('GraduationCap')
const LayoutDashboard = createIcon('LayoutDashboard')
const LoaderCircle = createIcon('LoaderCircle')
const Map = createIcon('Map')
const Menu = createIcon('Menu')
const MessageSquare = createIcon('MessageSquare')
const Mic = createIcon('Mic')
const Rocket = createIcon('Rocket')
const Settings = createIcon('Settings')
const Sparkles = createIcon('Sparkles')
const Target = createIcon('Target')

const CareerAdvisor = lazy(() => import('./components/CareerAdvisor'))
const SkillGapAnalyzer = lazy(() => import('./components/SkillGapAnalyzer'))
const RoadmapGenerator = lazy(() => import('./components/RoadmapGenerator'))
const ResumeAnalyzer = lazy(() => import('./components/ResumeAnalyzer'))
const MockInterview = lazy(() => import('./components/MockInterview'))
const AIChatAssistant = lazy(() => import('./components/AIChatAssistant'))
const SettingsPage = lazy(() => import('./components/SettingsPage'))
const CareerOrb = lazy(() => import('./components/CareerOrb'))
const DevVisualizationGraph = lazy(() => import('./components/AIVisualizationGraph'))

const features = [
  {
    title: 'AI Career Advisor',
    description: 'Find the career paths that fit your strengths and ambitions.',
    icon: Compass,
    tag: 'DISCOVER',
    color: 'violet'
  },
  {
    title: 'Skill Gap Analyzer',
    description: 'See what to learn next to get closer to your target role.',
    icon: BrainCircuit,
    tag: 'UPSKILL',
    color: 'cyan'
  },
  {
    title: 'Roadmap Generator',
    description: 'Turn your career goal into a clear, actionable plan.',
    icon: Map,
    tag: 'PLAN',
    color: 'blue'
  },
  {
    title: 'Resume Analyzer',
    description: 'Get focused feedback to make your experience stand out.',
    icon: FileText,
    tag: 'REFINE',
    color: 'pink'
  },
  {
    title: 'Mock Interview',
    description: 'Practice with role-specific questions before the real thing.',
    icon: Mic,
    tag: 'PRACTICE',
    color: 'amber'
  },
  {
    title: 'AI Chat Assistant',
    description: 'Get a thoughtful answer whenever you need a career nudge.',
    icon: MessageSquare,
    tag: 'ASK AI',
    color: 'teal'
  }
]

const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  ...features.map(({ title, icon }) => ({ name: title, icon })),
  { name: 'Settings', icon: Settings }
]

const roadmapStages = [
  { name: 'Explore', detail: 'Find your direction', number: '01' },
  { name: 'Build', detail: 'Grow in-demand skills', number: '02' },
  { name: 'Launch', detail: 'Get career-ready', number: '03' }
]

function ParticleField({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className={`particle-field${reducedMotion ? ' is-static' : ''}`} aria-hidden="true">
      {Array.from({ length: 16 }, (_, index) => (
        <span key={index} className="particle" />
      ))}
    </div>
  )
}

function ToolLoading() {
  return (
    <div className="tool-loading" role="status" aria-label="Loading career tool">
      <LoaderCircle size={21} />
      <span>Preparing your workspace…</span>
    </div>
  )
}

function TiltCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'touch') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientY - bounds.top) / bounds.height
    const y = (event.clientX - bounds.left) / bounds.width
    event.currentTarget.style.setProperty('--tilt-x', `${(0.5 - x) * 5}deg`)
    event.currentTarget.style.setProperty('--tilt-y', `${(y - 0.5) * 6}deg`)
  }

  function resetTilt(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.setProperty('--tilt-x', '0deg')
    event.currentTarget.style.setProperty('--tilt-y', '0deg')
  }

  return (
    <div className={`tilt-card ${className}`} onPointerMove={tilt} onPointerLeave={resetTilt}>
      {children}
    </div>
  )
}

function Dashboard({
  navigate,
  reducedMotion
}: {
  navigate: (page: string) => void
  reducedMotion: boolean
}) {
  const [selectedStage, setSelectedStage] = useState(0)
  const roles = [
    { title: 'AI / ML Engineer', icon: BrainCircuit, tone: 'violet' },
    { title: 'Product Designer', icon: Sparkles, tone: 'cyan' },
    { title: 'Cloud Architect', icon: BriefcaseBusiness, tone: 'blue' }
  ]

  return (
    <div className="dashboard-content">
      <section className="hero-panel">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} /> YOUR NEXT CHAPTER STARTS HERE</div>
          <h1>Make your ambition<br /><span>your advantage.</span></h1>
          <p>One place to discover your direction, build the right skills, and make your next move with confidence.</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => navigate('AI Career Advisor')}>
              Explore my career <ArrowRight size={17} />
            </button>
            <span className="hero-note"><span className="status-dot" /> Your AI career copilot is ready</span>
          </div>
          <div className="hero-proof">
            <div className="proof-avatars"><span>J</span><span>A</span><span>M</span><span>+</span></div>
            <p>Built for your <strong>next big move</strong></p>
          </div>
        </div>
        <Suspense fallback={<div className="career-orb"><div className="orb-fallback"><Sparkles size={54} /></div></div>}>
          <CareerOrb reducedMotion={reducedMotion} />
        </Suspense>
        <div className="hero-index">GL<span> / </span>01</div>
      </section>

      <section className="dashboard-stats" aria-label="Platform overview">
        <div className="stat-tile"><div className="stat-icon violet"><BrainCircuit size={18} /></div><div><span>AI-powered tools</span><strong>06 <small>ready for you</small></strong></div><ArrowUpRight size={16} className="stat-arrow" /></div>
        <div className="stat-tile"><div className="stat-icon cyan"><Target size={18} /></div><div><span>Your next step</span><strong>Discover <small>your direction</small></strong></div><ArrowUpRight size={16} className="stat-arrow" /></div>
        <div className="stat-tile"><div className="stat-icon blue"><Rocket size={18} /></div><div><span>Career momentum</span><strong>Building <small>starts now</small></strong></div><ArrowUpRight size={16} className="stat-arrow" /></div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div><div className="eyebrow muted">A CLEARER WAY FORWARD</div><h2>Your career, in focus.</h2><p>Personalized signals to help you take the next right step.</p></div>
          <span className="live-label"><Sparkles size={12} /> CAREER STARTER</span>
        </div>
        <div className="insights-grid">
          <TiltCard className="insight-card roles-card">
            <div className="card-topline"><span>PATHS TO EXPLORE</span><ArrowUpRight size={16} /></div>
            <h3>Ideas for your next chapter</h3>
            <p className="card-subtitle">Examples to get your exploration started</p>
            <div className="role-list">
              {roles.map(role => (
                <button className="role-row" key={role.title} onClick={() => navigate('AI Career Advisor')}>
                  <span className={`role-icon ${role.tone}`}><role.icon size={16} /></span>
                  <span className="role-name">{role.title}<small>Career match</small></span>
                  <strong>Explore</strong>
                  <ChevronRight size={15} />
                </button>
              ))}
            </div>
            <button className="text-link" onClick={() => navigate('AI Career Advisor')}>Find your career fit <ArrowRight size={14} /></button>
          </TiltCard>

          <TiltCard className="insight-card skills-card">
            <div className="card-topline"><span>SKILL EXPLORER · SAMPLE</span><ArrowUpRight size={16} /></div>
            <h3>Build your edge</h3>
            <p className="card-subtitle">Illustrative profile · personalize with a skill analysis</p>
            <div className="skill-bars">
              {[['Problem solving', 82], ['Communication', 68], ['Technical skills', 54]].map(([label, amount], index) => (
                <div className="skill-bar-row" key={label}>
                  <div className="skill-bar-label"><span>{label}</span><strong>{amount}%</strong></div>
                  <div className="skill-track"><span className={`skill-fill fill-${index}`} style={{ '--bar-width': `${amount}%` } as CSSProperties & { '--bar-width': string }} /></div>
                </div>
              ))}
            </div>
            <button className="text-link" onClick={() => navigate('Skill Gap Analyzer')}>Map your skill gaps <ArrowRight size={14} /></button>
          </TiltCard>

          <TiltCard className="insight-card roadmap-card">
            <div className="card-topline"><span>YOUR ROADMAP</span><span className="roadmap-count">0{selectedStage + 1} / 03</span></div>
            <h3>Small steps. Big momentum.</h3>
            <p className="card-subtitle">{roadmapStages[selectedStage].detail} — at your own pace.</p>
            <div className="roadmap-timeline" role="tablist" aria-label="Roadmap stages">
              {roadmapStages.map((stage, index) => (
                <button
                  aria-selected={selectedStage === index}
                  className={`roadmap-stage${selectedStage === index ? ' selected' : ''}${selectedStage > index ? ' complete' : ''}`}
                  key={stage.name}
                  onClick={() => setSelectedStage(index)}
                  role="tab"
                >
                  <span className="stage-marker">{selectedStage > index ? <Check size={12} /> : stage.number}</span>
                  <span className="stage-copy"><strong>{stage.name}</strong><small>{stage.detail}</small></span>
                </button>
              ))}
            </div>
            <button className="text-link" onClick={() => navigate('Roadmap Generator')}>Create my roadmap <ArrowRight size={14} /></button>
          </TiltCard>
        </div>
      </section>

      <section className="section-block tools-section">
        <div className="section-heading">
          <div><div className="eyebrow muted">YOUR PERSONAL CAREER TOOLKIT</div><h2>Make your next move.</h2><p>Six focused tools. One stronger future.</p></div>
          <span className="tool-count">06 TOOLS <ArrowDownRight size={14} /></span>
        </div>
        <div className="tool-grid">
          {features.map((feature, index) => (
            <TiltCard className={`tool-card tone-${feature.color}`} key={feature.title}>
              <button className="tool-card-button" onClick={() => navigate(feature.title)} aria-label={`Open ${feature.title}`}>
                <div className="tool-card-head"><span className="tool-icon"><feature.icon size={19} /></span><span className="tool-tag">{feature.tag}</span></div>
                <span className="tool-number">0{index + 1}</span>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <span className="tool-card-link">Open tool <ArrowRight size={15} /></span>
              </button>
            </TiltCard>
          ))}
        </div>
      </section>

      <section className="closing-panel">
        <div className="closing-mark"><Sparkles size={22} /></div>
        <div><h2>Not sure where to start?</h2><p>Tell your AI Career Advisor what you’re aiming for. We’ll take it from there.</p></div>
        <button className="secondary-button" onClick={() => navigate('AI Career Advisor')}>Talk to your advisor <ArrowRight size={16} /></button>
      </section>
    </div>
  )
}

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [menuOpen, setMenuOpen] = useState(false)
  const reducedMotion = useReducedMotion() ?? false
  const selectedFeature = features.find(feature => feature.title === activePage)

  function navigate(page: string) {
    setActivePage(page)
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' })
  }

  function renderPage() {
    if (
      import.meta.env.DEV &&
      new URLSearchParams(window.location.search).get('sampleGraph') === '1'
    ) {
      return (
        <Suspense fallback={<ToolLoading />}>
          <DevVisualizationGraph sections={[]} mode="flow" />
        </Suspense>
      )
    }
    switch (activePage) {
      case 'AI Career Advisor': return <CareerAdvisor />
      case 'Skill Gap Analyzer': return <SkillGapAnalyzer />
      case 'Roadmap Generator': return <RoadmapGenerator />
      case 'Resume Analyzer': return <ResumeAnalyzer />
      case 'Mock Interview': return <MockInterview />
      case 'AI Chat Assistant': return <AIChatAssistant />
      case 'Settings': return <SettingsPage />
      default: return <Dashboard navigate={navigate} reducedMotion={reducedMotion} />
    }
  }

  return (
    <div className={`app-shell${reducedMotion ? ' reduce-motion' : ''}`}>
      <ParticleField reducedMotion={reducedMotion} />
      <AnimatePresence>
        {menuOpen && <motion.button aria-label="Close navigation" className="mobile-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenuOpen(false)} />}
      </AnimatePresence>

      <motion.aside className={`sidebar${menuOpen ? ' sidebar-open' : ''}`} initial={false}>
        <button className="brand-lockup" onClick={() => navigate('Dashboard')} aria-label="GradLaunch AI dashboard">
          <span className="brand-mark"><GraduationCap size={22} /></span>
          <span className="brand-copy"><strong>gradlaunch<span>.ai</span></strong><small>CAREER INTELLIGENCE</small></span>
          <span className="brand-pulse" />
        </button>

        <div className="sidebar-label">YOUR WORKSPACE <span>01 — 08</span></div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navigation.map(item => (
            <button
              aria-current={activePage === item.name ? 'page' : undefined}
              className={`nav-item${activePage === item.name ? ' active' : ''}${item.name === 'Settings' ? ' settings-link' : ''}`}
              key={item.name}
              onClick={() => navigate(item.name)}
            >
              <item.icon size={17} strokeWidth={1.8} /><span>{item.name}</span>
              {item.name === activePage && <span className="nav-active-mark" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-ai-card">
            <div className="mini-orb"><span /></div>
            <div><strong>Your AI copilot</strong><small>Here for your next move</small></div>
            <span className="status-dot" />
          </div>
          <div className="sidebar-user">
            <div className="user-avatar">GL</div>
            <div><strong>Student Workspace</strong><small>Personal account</small></div>
            <span className="user-menu-dots">···</span>
          </div>
          <span className="sidebar-version">DESIGNED FOR WHAT’S NEXT <span>© 2026</span></span>
        </div>
      </motion.aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
            <span className="breadcrumb">Workspace <ChevronRight size={14} /> <strong>{activePage}</strong></span>
          </div>
          <div className="topbar-right">
            <span className="topbar-date">YOUR FUTURE, IN MOTION</span>
            <span className="topbar-divider" />
            <span className="topbar-status"><span className="status-dot" /> SYSTEMS READY</span>
            <button className="topbar-avatar" onClick={() => navigate('Settings')} aria-label="Open settings">G</button>
          </div>
        </header>

        <div className={`page-content${activePage === 'Dashboard' ? ' dashboard-page' : ' tool-view'}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              className="page-transition"
              key={activePage}
              initial={reducedMotion ? false : { opacity: 0, y: 10, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -7, filter: 'blur(3px)' }}
              transition={{ duration: reducedMotion ? 0 : 0.28, ease: 'easeOut' }}
            >
              {activePage === 'Dashboard' ? renderPage() : (
                <>
                  {activePage === 'Mock Interview' && <div className="interview-intro"><div className="interviewer-avatar" aria-hidden="true"><span className="avatar-halo" /><span className="avatar-face"><i /><b /></span><span className="avatar-orbit" /></div><div><span className="eyebrow">YOUR PERSONAL PRACTICE ROOM</span><h2>Show up as your best self.</h2><p>Take a breath. Your AI interviewer is ready when you are.</p></div><span className="interview-live"><span className="status-dot" /> READY</span></div>}
                  <ToolErrorBoundary key={activePage}>
                    <Suspense fallback={<ToolLoading />}>{renderPage()}</Suspense>
                  </ToolErrorBoundary>
                </>
              )}
            </motion.div>
          </AnimatePresence>
          <footer className="app-footer"><span>GRADLAUNCH AI</span><span>From classroom to career, thoughtfully.</span><span>© 2026</span></footer>
        </div>
      </main>

      {activePage !== 'AI Chat Assistant' && (
        <button className="assistant-fab" onClick={() => navigate('AI Chat Assistant')} aria-label="Chat with your AI career assistant">
          <span className="fab-orb"><span /><i /></span><span className="fab-label">ASK YOUR AI</span>
        </button>
      )}
      {selectedFeature && <span className="sr-only" aria-live="polite">{selectedFeature.description}</span>}
    </div>
  )
}

export default App
