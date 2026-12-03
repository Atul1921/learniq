import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  Compass,
  Database,
  GraduationCap,
  Layers3,
  LockKeyhole,
  Menu,
  Play,
  School,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  X,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'

const NAV_LINKS = [
  { label: 'Product', path: '/product' },
  { label: 'Features', path: '/features' },
  { label: 'Solutions', path: '/solutions' },
  { label: 'How it works', path: '/how-it-works' },
  { label: 'Pricing', path: '/pricing' },
  { label: 'Resources', path: '/resources' },
  { label: 'About', path: '/about' },
]

export function PublicSite() {
  const [menu, setMenu] = useState(false)
  const [faq, setFaq] = useState<number | null>(null)
  const [demoSubmitted, setDemoSubmitted] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const setRoleId = useAppStore((s) => s.setRoleId)
  const notify = useAppStore((s) => s.notify)

  const go = (to: string) => {
    setMenu(false)
    navigate(to)
    window.scrollTo(0, 0)
  }

  const launchRole = (roleId: string, path: string) => {
    setRoleId(roleId)
    go(path)
  }

  const pathname = location.pathname

  return (
    <div className="public-site">
      <header className="public-nav">
        <button className="brand-lockup" onClick={() => go('/')}>
          <span className="brand-mark">
            <span className="brand-wave">⌁</span>
          </span>
          learn<span>iq</span>
          <sup>®</sup>
        </button>
        <nav aria-label="Public navigation">
          {NAV_LINKS.map((l) => (
            <button
              key={l.path}
              onClick={() => go(l.path)}
              style={pathname === l.path ? { color: '#087ea4', fontWeight: 700 } : undefined}
            >
              {l.label}
            </button>
          ))}
        </nav>
        <div className="public-actions">
          <button className="login-link" onClick={() => go('/auth/login')}>
            Log in
          </button>
          <button className="button-primary" onClick={() => go('/auth/signup')}>
            Get started <ArrowRight size={15} />
          </button>
          <button
            className="icon-button public-mobile-menu"
            aria-label="Toggle public menu"
            onClick={() => setMenu(!menu)}
          >
            <Menu size={20} />
          </button>
        </div>
        {menu && (
          <div className="mobile-public-links">
            {NAV_LINKS.map((l) => (
              <button key={l.path} onClick={() => go(l.path)}>
                {l.label}
              </button>
            ))}
            <button onClick={() => go('/demo')}>Interactive Demo</button>
            <button onClick={() => go('/auth/login')}>Log in</button>
          </div>
        )}
      </header>

      {pathname === '/' && <PublicHome go={go} launchRole={launchRole} faq={faq} setFaq={setFaq} />}

      {pathname !== '/' && (
        <PublicSubpage
          pathname={pathname}
          go={go}
          launchRole={launchRole}
          demoSubmitted={demoSubmitted}
          onSubmitDemo={() => {
            setDemoSubmitted(true)
            notify('Demo request recorded for this simulated preview')
          }}
        />
      )}

      <footer className="public-footer">
        <div className="footer-top">
          <div>
            <button className="brand-lockup" onClick={() => go('/')}>
              <span className="brand-mark">
                <span className="brand-wave">⌁</span>
              </span>
              learn<span>iq</span>
              <sup>®</sup>
            </button>
            <p>
              Intelligence that adapts.
              <br />
              Learning that lasts.
            </p>
          </div>
          <div className="footer-links">
            <div>
              <b>EXPLORE</b>
              {['Product', 'Features', 'Solutions', 'How it works'].map((l) => (
                <button key={l} onClick={() => go(`/${l.toLowerCase().replace(/\s+/g, '-')}`)}>
                  {l}
                </button>
              ))}
            </div>
            <div>
              <b>LEARNIQ</b>
              <button onClick={() => go('/about')}>About</button>
              <button onClick={() => go('/resources')}>Resources</button>
              <button onClick={() => go('/pricing')}>Pricing</button>
              <button onClick={() => go('/contact')}>Contact</button>
            </div>
            <div>
              <b>GET IN TOUCH</b>
              <button onClick={() => go('/demo')}>Request a demo</button>
              <button onClick={() => go('/auth/login')}>Log in</button>
              <button onClick={() => go('/auth/signup')}>Get started</button>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 LearnIQ · Ocean Intelligence · Phase 2 Gov Education Foundation</span>
          <span>
            <button onClick={() => go('/privacy')}>Privacy</button>
            <button onClick={() => go('/terms')}>Terms</button>
            <i>Ocean Intelligence 〰</i>
          </span>
        </div>
      </footer>
    </div>
  )
}

function PublicHome({
  go,
  launchRole,
  faq,
  setFaq,
}: {
  go: (s: string) => void
  launchRole: (roleId: string, path: string) => void
  faq: number | null
  setFaq: (n: number | null) => void
}) {
  return (
    <main>
      <section className="public-hero">
        <div className="hero-wash" />
        <div className="public-hero-inner">
          <div className="public-copy">
            <div className="public-eyebrow">
              <span className="tiny-orb">
                <Sparkles size={12} />
              </span>{' '}
              A MORE HUMAN WAY TO LEARN <i className="eyebrow-line" />
            </div>
            <h1>
              Intelligence that
              <br />
              adapts. <span>Learning</span>
              <br />
              <span>that lasts.</span>
            </h1>
            <p>
              Personalized learning, thoughtful AI, and government-grade administrative intelligence across
              every school, block, and district — all working together.
            </p>
            <div className="public-ctas">
              <button className="button-primary" onClick={() => go('/auth/signup')}>
                Get started <ArrowRight size={16} />
              </button>
              <button className="button-outline" onClick={() => go('/demo')}>
                Explore Gov & School Demo <Play size={15} />
              </button>
            </div>
            <div className="hero-trust">
              <span className="avatar-pile">
                <i>A</i>
                <i>M</i>
                <i>S</i>
              </span>
              <span>Built for government education departments, teachers, and learners.</span>
            </div>
          </div>
          <div className="public-visual">
            <div className="visual-halo halo-a" />
            <div className="visual-halo halo-b" />
            <div className="main-orb">
              <div className="orb-inner">
                <span>∑</span>
                <i />
                <b>✳</b>
              </div>
            </div>
            <div className="visual-card mastery-card">
              <span className="visual-card-icon">
                <Target size={15} />
              </span>
              <span>
                <b>Mathematics</b>
                <small>Mastery growing</small>
              </span>
              <strong>84%</strong>
            </div>
            <div className="visual-card insight-card">
              <span className="visual-ai-icon">
                <Sparkles size={14} />
              </span>
              <span>
                <b>Statewide FLN</b>
                <small>10 govt schools ready</small>
              </span>
            </div>
            <div className="visual-card learning-card">
              <span className="learning-thumb">½</span>
              <span>
                <small>YOUR NEXT LESSON</small>
                <b>Fractions, made visual</b>
              </span>
              <Play size={16} />
            </div>
            <span className="visual-sparkle sparkle-a">✧</span>
            <span className="visual-sparkle sparkle-b">✳</span>
            <div className="visual-dots" />
          </div>
        </div>
        <div className="hero-bottom">
          <span>
            <i className="status-dot" /> Designed around learning, not just managing it
          </span>
          <span>
            SCROLL TO EXPLORE <ChevronDown size={14} />
          </span>
        </div>
      </section>

      <section className="public-proof">
        <span>ONE CONNECTED LEARNING EXPERIENCE</span>
        <div>
          <span>
            <GraduationCap size={17} /> For every learner
          </span>
          <i />
          <span>
            <Users size={17} /> For every teacher
          </span>
          <i />
          <span>
            <Compass size={17} /> For state & district missions
          </span>
        </div>
      </section>

      <section className="pillars-section" id="product">
        <div className="public-section-head">
          <span className="section-kicker">A BETTER WAY FORWARD</span>
          <h2>
            Learning is a journey.
            <br />
            <em>Your tools should be, too.</em>
          </h2>
          <p>
            Everything learners, teachers, and government education departments need — brought together around
            meaningful, verified progress.
          </p>
        </div>
        <div className="pillar-grid">
          <article className="pillar-card pillar-wide">
            <span className="pillar-number">01 / PERSONALIZED LEARNING</span>
            <div className="pillar-content">
              <div>
                <h3>
                  A path that meets
                  <br />
                  you where you are.
                </h3>
                <p>Learning journeys that make room for foundational skills and today's classroom goals.</p>
                <button className="text-link" onClick={() => go('/features')}>
                  Explore adaptive learning <ArrowRight size={14} />
                </button>
              </div>
              <div className="path-preview">
                <span className="path-node completed">
                  <Check size={13} />
                </span>
                <i />
                <span className="path-node current">½</span>
                <i />
                <span className="path-node">⅔</span>
                <i />
                <span className="path-node">★</span>
                <small>Your learning path</small>
              </div>
            </div>
          </article>
          <article className="pillar-card pillar-ai">
            <span className="pillar-number">02 / THOUGHTFUL AI</span>
            <div className="pillar-orb-small">
              <Sparkles size={22} />
            </div>
            <h3>
              A helpful guide.
              <br />
              Never a shortcut.
            </h3>
            <p>Age-aware, source-grounded AI that nudges curiosity and keeps teachers in the loop.</p>
            <button className="text-link" onClick={() => go('/features')}>
              Meet your AI companion <ArrowRight size={14} />
            </button>
          </article>
          <article className="pillar-card pillar-evidence">
            <span className="pillar-number">03 / VISIBLE GROWTH</span>
            <div className="mini-chart">
              {[35, 50, 45, 72, 64, 88].map((h, i) => (
                <i key={i} style={{ height: `${h}%` }} />
              ))}
            </div>
            <h3>
              Progress you
              <br />
              can actually see.
            </h3>
            <p>Evidence of learning, from baseline surveys to independently verified retention.</p>
            <button className="text-link" onClick={() => go('/features')}>
              See learning intelligence <ArrowRight size={14} />
            </button>
          </article>
          <article className="pillar-card pillar-connected">
            <span className="pillar-number">04 / EVERYONE, CONNECTED</span>
            <div className="connected-avatars">
              <i>ST</i>
              <i>TE</i>
              <i>BL</i>
              <i>DT</i>
            </div>
            <h3>
              One learning community.
              <br />
              State to school.
            </h3>
            <p>Students, teachers, schools, blocks, districts, and state departments aligned on outcomes.</p>
            <button className="text-link" onClick={() => go('/solutions')}>
              Find your place <ArrowRight size={14} />
            </button>
          </article>
        </div>
      </section>

      <section className="public-journey" id="how-it-works">
        <div className="journey-glow" />
        <div className="journey-text">
          <span className="section-kicker">A FULL CIRCLE OF LEARNING</span>
          <h2>
            Not just a next step.
            <br />
            <em>A way forward.</em>
          </h2>
          <p>
            From school readiness and baseline checks to building competencies that last, each part of the
            system connects cleanly.
          </p>
          <button className="button-white" onClick={() => go('/how-it-works')}>
            See how it works <ArrowRight size={15} />
          </button>
        </div>
        <div className="journey-steps">
          <i className="journey-line" />
          {[
            {
              title: 'Understand the starting point',
              desc: 'Verify school readiness and baseline diagnostic coverage.',
              I: Compass,
            },
            {
              title: 'Find a path that fits',
              desc: 'Connect foundational skills and grade-level competencies.',
              I: Layers3,
            },
            {
              title: 'Learn, practice, and support',
              desc: 'Equip teachers, clusters, and learners with clear next steps.',
              I: Sparkles,
            },
            {
              title: 'Verify what truly lasts',
              desc: 'Track independent retention and district-level MIS impact.',
              I: ShieldCheck,
            },
          ].map(({ title, desc, I }, i) => (
            <div className="journey-item" key={title}>
              <span className="journey-icon">
                <I size={17} />
              </span>
              <span>
                <b>{title}</b>
                <small>{desc}</small>
              </span>
              <span className="journey-step-no">0{i + 1}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="solutions-section" id="solutions">
        <div className="public-section-head centered">
          <span className="section-kicker">MADE FOR YOUR PART OF THE JOURNEY</span>
          <h2>
            Different roles. <em>One shared purpose.</em>
          </h2>
          <p>Jump straight into any interactive workspace below.</p>
        </div>
        <div className="solution-grid">
          {[
            {
              name: 'For students',
              icon: GraduationCap,
              desc: 'A learning space that feels like yours, with helpful next steps and room to grow.',
              roleId: 'student',
              path: '/app/student/dashboard',
            },
            {
              name: 'For teachers',
              icon: Users,
              desc: 'Clear classroom insights and practical tools, so you can focus on teaching.',
              roleId: 'teacher',
              path: '/app/teacher/dashboard',
            },
            {
              name: 'For schools & principals',
              icon: School,
              desc: 'UDISE+ school dossier, readiness tracking, devices, and cohort outcomes.',
              roleId: 'school',
              path: '/app/school/dashboard',
            },
            {
              name: 'For education departments',
              icon: Building2,
              desc: 'State → District → Block → Cluster → School command center, masters & MIS.',
              roleId: 'department',
              path: '/app/department/dashboard',
            },
          ].map((s, i) => (
            <button
              className="solution-card"
              key={s.name}
              onClick={() => launchRole(s.roleId, s.path)}
            >
              <span className={`solution-icon si-${i}`}>
                <s.icon size={18} />
              </span>
              <h3>{s.name}</h3>
              <p>{s.desc}</p>
              <span className="solution-link">
                Explore workspace <ArrowRight size={14} />
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="responsible-section">
        <div className="responsible-art">
          <div className="responsible-orbit r-orbit-1" />
          <div className="responsible-orbit r-orbit-2" />
          <span className="responsible-shield">
            <ShieldCheck size={30} />
          </span>
          <span className="responsible-tag tag-one">
            <Check size={13} /> Teacher in the loop
          </span>
          <span className="responsible-tag tag-two">
            <LockKeyhole size={13} /> Zero-PII prototype
          </span>
          <span className="responsible-tag tag-three">
            <Compass size={13} /> Learning-first AI
          </span>
        </div>
        <div className="responsible-copy">
          <span className="section-kicker">BUILT WITH CARE</span>
          <h2>
            Intelligence with
            <br />
            <em>the human still in it.</em>
          </h2>
          <p>
            Technology can support learning and governance. It never replaces the care, context, and judgment
            of teachers and education officers.
          </p>
          <div className="principle-list">
            {[
              ['Evidence over assumptions', 'Learning signals and readiness scores stay transparent.'],
              ['People stay in the loop', 'Teachers and nodal officers review approvals and interventions.'],
              ['Private by design', 'Zero real student PII is collected in this Phase 2 foundation.'],
            ].map(([a, b]) => (
              <div key={a}>
                <span>
                  <Check size={13} />
                </span>
                <b>{a}</b>
                <small>{b}</small>
              </div>
            ))}
          </div>
          <button className="text-link" onClick={() => go('/privacy')}>
            Read our privacy-by-design approach <ArrowRight size={14} />
          </button>
        </div>
      </section>

      <section className="faq-section">
        <div className="faq-head">
          <span className="section-kicker">GOOD QUESTIONS</span>
          <h2>
            A few things
            <br />
            <em>you might be wondering.</em>
          </h2>
          <p>Explore our government education foundation and interactive workspaces.</p>
          <button className="text-link" onClick={() => go('/demo')}>
            Launch interactive demo <ArrowRight size={14} />
          </button>
        </div>
        <div className="faq-list">
          {[
            'What is LearnIQ Phase 2?',
            'Is live AI or real government integration active yet?',
            'Which government roles are supported?',
            'How does LearnIQ protect student privacy?',
          ].map((q, i) => (
            <button
              key={q}
              className={`faq-item ${faq === i ? 'open' : ''}`}
              onClick={() => setFaq(faq === i ? null : i)}
            >
              <span>
                <b>{q}</b>
                {faq === i && (
                  <small>
                    {
                      [
                        'Phase 2 builds the complete government administrative and academic foundation: configurable State→Section hierarchy, 9 centralized masters, 10 government roles, UDISE+ school registry, programme lifecycle, 11 operational modules, and 12 MIS reports.',
                        'No. All AI hints, MIS metrics, and integrations are clearly labeled simulated preview data while service contracts are prepared for Node.js, Express.js, Prisma ORM, and PostgreSQL.',
                        'State Nodal Officer, District Nodal Officer, Block Nodal Officer, Cluster Coordinator, MIS Officer, Academic Expert, Field Monitoring Officer, Teacher Trainer, Department Auditor, and Helpdesk Officer — alongside Student, Teacher, School, Principal, Parent, and Admin roles.',
                        'No actual student personal data is collected or stored. School dossiers and analytics use aggregated, anonymized cohort counts.',
                      ][i]
                    }
                  </small>
                )}
              </span>
              <span className="faq-toggle">{faq === i ? <X size={15} /> : <PlusIcon />}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="public-final-cta">
        <div className="final-orb">
          <Sparkles size={20} />
        </div>
        <span className="section-kicker">A MORE THOUGHTFUL LEARNING EXPERIENCE</span>
        <h2>
          Ready to explore the
          <br />
          <em>government & school foundation?</em>
        </h2>
        <p>Launch the interactive department command center or sign in to configure your scope.</p>
        <div>
          <button className="button-white" onClick={() => launchRole('department', '/app/department/dashboard')}>
            Open Gov Command Center <ArrowRight size={15} />
          </button>
          <button className="final-demo" onClick={() => go('/demo')}>
            All Role Demos
          </button>
        </div>
        <small>Interactive product preview · All AI and MIS records are simulated</small>
      </section>
    </main>
  )
}

function PlusIcon() {
  return <span style={{ fontSize: 16, lineHeight: 1 }}>+</span>
}

function PublicSubpage({
  pathname,
  go,
  launchRole,
  demoSubmitted,
  onSubmitDemo,
}: {
  pathname: string
  go: (s: string) => void
  launchRole: (roleId: string, path: string) => void
  demoSubmitted: boolean
  onSubmitDemo: () => void
}) {
  const quickRoles = [
    { label: 'State Nodal Officer', roleId: 'state-nodal', path: '/app/state-nodal/dashboard', tag: 'Statewide' },
    { label: 'District Nodal Officer', roleId: 'district-nodal', path: '/app/district-nodal/dashboard', tag: 'District' },
    { label: 'Block Nodal Officer', roleId: 'block-nodal', path: '/app/block-nodal/dashboard', tag: 'Block' },
    { label: 'Cluster Coordinator', roleId: 'cluster-coordinator', path: '/app/cluster-coordinator/dashboard', tag: 'Cluster' },
    { label: 'MIS Officer', roleId: 'mis-officer', path: '/app/mis-officer/dashboard', tag: 'Data & Masters' },
    { label: 'School Admin', roleId: 'school', path: '/app/school/dashboard', tag: 'UDISE+ School' },
    { label: 'Teacher', roleId: 'teacher', path: '/app/teacher/dashboard', tag: 'Classroom' },
    { label: 'Student', roleId: 'student', path: '/app/student/dashboard', tag: 'PAL Flow' },
  ]

  const meta: Record<string, { kicker: string; title: string; subtitle: string }> = {
    '/product': {
      kicker: 'PLATFORM ARCHITECTURE',
      title: 'One unified foundation for PAL and Public Education MIS.',
      subtitle: 'Connect classroom learning evidence with State, District, Block, and School operations.',
    },
    '/features': {
      kicker: 'CORE CAPABILITIES',
      title: 'Thoughtful workflows from baseline to verified retention.',
      subtitle: 'Configurable masters, UDISE+ school dossiers, readiness checks, and 12 printable MIS reports.',
    },
    '/solutions': {
      kicker: 'ROLE-TAILORED WORKSPACES',
      title: 'Purpose-built views for every education stakeholder.',
      subtitle: 'Scoped access across geographic, institutional, academic, and module boundaries.',
    },
    '/how-it-works': {
      kicker: 'IMPLEMENTATION FLOW',
      title: 'From hierarchy setup to measurable learning impact.',
      subtitle: 'Configure your state structure, register schools, verify readiness, and track programmes.',
    },
    '/pricing': {
      kicker: 'PUBLIC SECTOR DEPLOYMENT',
      title: 'Transparent deployment models for states & institutions.',
      subtitle: 'Designed for low-bandwidth schools and sovereign state PostgreSQL deployments.',
    },
    '/resources': {
      kicker: 'IMPLEMENTATION GUIDES',
      title: 'Guides, UDISE+ templates, and Phase 2 documentation.',
      subtitle: 'Review the route inventory, master data templates, and low-bandwidth sync playbooks.',
    },
    '/about': {
      kicker: 'OCEAN INTELLIGENCE',
      title: 'Calm, human-centered technology for public education.',
      subtitle: 'Built to keep teachers, administrators, and learners in control.',
    },
    '/contact': {
      kicker: 'CONNECT WITH US',
      title: 'Partner with LearnIQ on your state or district pilot.',
      subtitle: 'This preview uses simulated contact workflows with zero external transmissions.',
    },
    '/demo': {
      kicker: 'INTERACTIVE DEMO LAUNCHER',
      title: 'Explore any Government or School workspace immediately.',
      subtitle: 'Pick a role below to launch directly into its scoped dashboard, or submit a simulated pilot request.',
    },
    '/privacy': {
      kicker: 'PRIVACY BY DESIGN',
      title: 'Zero student PII collected in this Phase 2 prototype.',
      subtitle: 'All student metrics are aggregated, simulated cohort values with strict scope controls.',
    },
    '/terms': {
      kicker: 'PREVIEW TERMS',
      title: 'Interactive product preview terms.',
      subtitle: 'All workflows, AI suggestions, and government MIS records shown are simulated.',
    },
  }

  const info = meta[pathname] ?? meta['/demo']

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="rounded-2xl border border-[#e3efec] bg-gradient-to-br from-[#f3fbf8] to-white p-8">
        <div className="text-[11px] font-bold tracking-widest text-[#087ea4] uppercase">{info.kicker}</div>
        <h1 className="mt-2 font-[Manrope] text-3xl font-extrabold tracking-tight text-[#123f4a] sm:text-4xl">
          {info.title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5c787b]">{info.subtitle}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            className="button-primary"
            onClick={() => launchRole('department', '/app/department/dashboard')}
          >
            Launch Department Command Center <ArrowRight size={15} />
          </button>
          <button className="button-outline" onClick={() => go('/onboarding/setup')}>
            Guided Role & Scope Setup
          </button>
        </div>
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-[Manrope] text-lg font-bold text-[#173f4a]">
            Quick Workspace Launcher (No Login Required)
          </h2>
          <span className="text-xs text-[#6d8588]">Select a role to preview</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickRoles.map((r) => (
            <button
              key={r.roleId}
              onClick={() => launchRole(r.roleId, r.path)}
              className="flex flex-col items-start rounded-xl border border-[#e6efec] bg-white p-4 text-left transition hover:border-[#78cbb9] hover:shadow-sm"
            >
              <span className="rounded-full bg-[#eaf7f3] px-2 py-0.5 text-[10px] font-bold text-[#087e85]">
                {r.tag}
              </span>
              <strong className="mt-2 font-[Manrope] text-sm text-[#173f4a]">{r.label}</strong>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#087ea4]">
                Open workspace <ArrowRight size={13} />
              </span>
            </button>
          ))}
        </div>
      </section>

      {(pathname === '/demo' || pathname === '/contact') && (
        <section className="mt-8 rounded-2xl border border-[#e6efec] bg-white p-6">
          <h3 className="font-[Manrope] text-base font-bold text-[#173f4a]">
            Simulated Department Pilot Request
          </h3>
          {demoSubmitted ? (
            <div className="mt-3 rounded-xl border border-[#cdebd9] bg-[#eef9f2] p-4 text-sm text-[#1f6e50]">
              Thank you! Your simulated pilot inquiry has been logged in this demo session.
            </div>
          ) : (
            <form
              className="mt-4 grid gap-3 sm:grid-cols-3"
              onSubmit={(e) => {
                e.preventDefault()
                onSubmitDemo()
              }}
            >
              <input
                required
                placeholder="Department / State Name"
                className="h-10 rounded-lg border border-[#dce8e4] px-3 text-sm"
              />
              <input
                required
                type="email"
                placeholder="Official Email (Simulated)"
                className="h-10 rounded-lg border border-[#dce8e4] px-3 text-sm"
              />
              <button type="submit" className="button-primary h-10">
                Submit Demo Request <ArrowRight size={14} />
              </button>
            </form>
          )}
        </section>
      )}

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: Layers3,
            title: 'Configurable 7-Level Hierarchy',
            desc: 'State → District → Block → Cluster → School → Grade → Section with optional level controls.',
          },
          {
            icon: Database,
            title: '9 Centralized Masters',
            desc: 'Dependency-validated geographic, institutional, academic, competency, and programme masters.',
          },
          {
            icon: ShieldCheck,
            title: 'A4 Printable MIS Reports',
            desc: '12 live scope-filtered government reports with A4 print layout and CSV/PDF previews.',
          },
        ].map((card) => (
          <div key={card.title} className="rounded-xl border border-[#e6efec] bg-white p-4">
            <div className="inline-grid h-9 w-9 place-items-center rounded-lg bg-[#eaf7f3] text-[#087ea4]">
              <card.icon size={18} />
            </div>
            <h3 className="mt-3 font-[Manrope] text-sm font-bold text-[#173f4a]">{card.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#6b8386]">{card.desc}</p>
          </div>
        ))}
      </section>
    </main>
  )
}
