import CareerAdvisor from './components/CareerAdvisor'
import SkillGapAnalyzer from './components/SkillGapAnalyzer'
import RoadmapGenerator from './components/RoadmapGenerator'
import ResumeAnalyzer from './components/ResumeAnalyzer'
import MockInterview from './components/MockInterview'
import AIChatAssistant from './components/AIChatAssistant'
import SettingsPage from './components/SettingsPage'
import { useState } from 'react'
import {
  GraduationCap,
  LayoutDashboard,
  Compass,
  BrainCircuit,
  Map,
  FileText,
  Mic,
  MessageSquare,
  Settings,
  Sparkles,
  ArrowRight,
  Target,
  BookOpen,
  Menu,
  X
} from 'lucide-react'

const features = [
  {
    title: 'AI Career Advisor',
    description: 'Discover career paths based on your skills and interests.',
    icon: Compass,
    color: 'text-violet-400'
  },
  {
    title: 'Skill Gap Analyzer',
    description: 'Identify the skills required for your dream career.',
    icon: BrainCircuit,
    color: 'text-blue-400'
  },
  {
    title: 'Roadmap Generator',
    description: 'Create a personalized step-by-step learning roadmap.',
    icon: Map,
    color: 'text-emerald-400'
  },
  {
    title: 'Resume Analyzer',
    description: 'Get intelligent feedback to improve your resume.',
    icon: FileText,
    color: 'text-orange-400'
  },
  {
    title: 'Mock Interview',
    description: 'Practice interview questions and improve your confidence.',
    icon: Mic,
    color: 'text-pink-400'
  },
  {
    title: 'AI Chat Assistant',
    description: 'Ask questions about skills, careers and opportunities.',
    icon: MessageSquare,
    color: 'text-cyan-400'
  }
]

const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  ...features.map(feature => ({
    name: feature.title,
    icon: feature.icon
  })),
  { name: 'Settings', icon: Settings }
]

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [menuOpen, setMenuOpen] = useState(false)

  const selectedFeature = features.find(
    feature => feature.title === activePage
  )

  function navigate(page: string) {
    setActivePage(page)
    setMenuOpen(false)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {menuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-40 w-64
        border-r border-slate-800 bg-slate-900 p-5
        transition-transform lg:translate-x-0
        ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>

        <div className="mb-10 flex items-center gap-3">
          <div className="rounded-xl bg-violet-600 p-3">
            <GraduationCap size={26} />
          </div>
          <div>
            <h1 className="text-xl font-bold">GradLaunch AI</h1>
            <p className="text-xs text-slate-400">
              Career Intelligence
            </p>
          </div>

          <button
            aria-label="Close menu"
            className="ml-auto lg:hidden"
            onClick={() => setMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-4 text-xs font-semibold uppercase
          tracking-widest text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map(item => (
            <button
              key={item.name}
              onClick={() => navigate(item.name)}
              className={`flex w-full items-center gap-3
                rounded-xl px-4 py-3 text-left text-sm
                transition-colors
                ${activePage === item.name
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
            >
              <item.icon size={19} />
              {item.name}
            </button>
          ))}
        </nav>

        <div className="mt-10 rounded-xl border
          border-violet-500/20 bg-violet-500/10 p-4">
          <Sparkles className="mb-3 text-violet-400" />
          <p className="font-semibold">AI Career Platform</p>
          <p className="mt-2 text-xs text-slate-400">
            UnoRouter integration planned
          </p>
        </div>

      </aside>

      <main className="lg:ml-64">

        <header className="flex items-center justify-between
          border-b border-slate-800 px-6 py-5">

          <div className="flex items-center gap-4">
            <button
              aria-label="Open menu"
              className="lg:hidden"
              onClick={() => setMenuOpen(true)}
            >
              <Menu />
            </button>

            <h2 className="text-xl font-semibold">
              {activePage}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-sm text-slate-400">
              Student Workspace
            </span>
          </div>

        </header>

        <div className="p-6 lg:p-10">

          {activePage === 'AI Career Advisor' ? (
            <CareerAdvisor />
          ) : activePage === 'Skill Gap Analyzer' ? (
            <SkillGapAnalyzer />
          ) : activePage === 'Roadmap Generator' ? (
            <RoadmapGenerator />
          ) : activePage === 'Resume Analyzer' ? (
            <ResumeAnalyzer />
          ) : activePage === 'Mock Interview' ? (
            <MockInterview />
          ) : activePage === 'AI Chat Assistant' ? (
            <AIChatAssistant />
          ) : activePage === 'Settings' ? (
            <SettingsPage />
          ) : activePage === 'Dashboard' ? (

            <>
              <section className="mb-8 rounded-3xl border
                border-violet-500/20 bg-gradient-to-br
                from-violet-950 via-slate-900 to-slate-900
                p-8 lg:p-10">

                <div className="mb-5 inline-flex items-center
                  gap-2 rounded-full bg-violet-500/15
                  px-4 py-2 text-sm text-violet-300">
                  <Sparkles size={16} />
                  AI-Powered Career Intelligence
                </div>

                <h1 className="text-4xl font-bold lg:text-5xl">
                  Launch Your Future.
                </h1>

                <p className="mt-4 max-w-xl text-lg text-slate-400">
                  Discover your potential, build valuable skills
                  and prepare for your dream career with
                  personalized AI guidance.
                </p>

                <button
                  onClick={() => navigate('AI Career Advisor')}
                  className="mt-6 flex items-center gap-3
                    rounded-xl bg-violet-600 px-6 py-3
                    font-semibold hover:bg-violet-500"
                >
                  Start Your Career Journey
                  <ArrowRight size={18} />
                </button>

              </section>

              <section className="mb-10 grid gap-4 sm:grid-cols-3">

                {[
                  {
                    label: 'Career Tools',
                    value: '6',
                    icon: BrainCircuit
                  },
                  {
                    label: 'Your Career',
                    value: 'Explore',
                    icon: Target
                  },
                  {
                    label: 'Learning Journey',
                    value: 'Start',
                    icon: BookOpen
                  }
                ].map(stat => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-slate-800
                      bg-slate-900 p-5"
                  >
                    <stat.icon className="mb-4 text-violet-400" />
                    <p className="text-sm text-slate-400">
                      {stat.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold">
                      {stat.value}
                    </p>
                  </div>
                ))}

              </section>

              <h2 className="mb-2 text-2xl font-bold">
                Explore Career Tools
              </h2>

              <p className="mb-6 text-slate-400">
                Everything you need to prepare for your future.
              </p>

              <section className="grid gap-5 md:grid-cols-2
                xl:grid-cols-3">

                {features.map(feature => (
                  <button
                    key={feature.title}
                    onClick={() => navigate(feature.title)}
                    className="group rounded-2xl border
                      border-slate-800 bg-slate-900 p-6
                      text-left transition-all
                      hover:border-violet-500/50
                      hover:bg-slate-800"
                  >

                    <div className="mb-5 inline-flex
                      rounded-xl bg-slate-800 p-3">
                      <feature.icon
                        size={28}
                        className={feature.color}
                      />
                    </div>

                    <h3 className="mb-2 text-lg font-semibold">
                      {feature.title}
                    </h3>

                    <p className="text-sm leading-relaxed
                      text-slate-400">
                      {feature.description}
                    </p>

                    <div className="mt-6 flex items-center
                      gap-2 text-sm font-semibold text-violet-400">
                      Explore Tool
                      <ArrowRight size={16} />
                    </div>

                  </button>
                ))}

              </section>
            </>
          ) : (
            <section className="rounded-3xl border
              border-slate-800 bg-slate-900 p-8">

              {selectedFeature && (
                <selectedFeature.icon
                  size={48}
                  className="mb-5 text-violet-400"
                />
              )}

              <h1 className="mb-4 text-3xl font-bold">
                {activePage}
              </h1>

              <p className="mb-6 text-slate-400">
                {selectedFeature?.description ||
                  'Manage your workspace preferences.'}
              </p>

              <div className="rounded-xl border
                border-violet-500/20 bg-violet-500/10 p-5">
                <p className="font-semibold text-violet-300">
                  Feature Under Development
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  This tool is not connected to the AI backend yet.
                </p>
              </div>

              <button
                onClick={() => navigate('Dashboard')}
                className="mt-6 rounded-xl bg-violet-600
                  px-5 py-3 font-medium hover:bg-violet-500"
              >
                Back to Dashboard
              </button>

            </section>
          )}

          <footer className="mt-12 border-t border-slate-800
            py-6 text-center text-sm text-slate-500">
            © 2026 GradLaunch AI · From Classroom to Career
          </footer>

        </div>
      </main>
    </div>
  )
}

export default App
