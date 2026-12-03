import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BookOpenCheck,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Flame,
  Lightbulb,
  MoreHorizontal,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react'
import { routeForLink, getRoleById } from '../../config/roles'
import { useAppStore } from '../../store/useAppStore'

const subjects = [
  { name: 'Mathematics', chapter: 'Fractions & decimals', progress: 72, mastery: 84, color: 'mint', icon: '∑', next: 'Equivalent fractions' },
  { name: 'Science', chapter: 'Living systems', progress: 48, mastery: 67, color: 'blue', icon: '✳', next: 'How plants make food' },
  { name: 'English', chapter: 'Stories & storytelling', progress: 86, mastery: 91, color: 'peach', icon: 'Aa', next: 'Point of view' },
]

const activities = [
  { time: '9:41 AM', title: 'Equivalent fractions', meta: 'Mathematics · Mastery verified', icon: Check, color: 'activity-green' },
  { time: 'Yesterday', title: 'The living world', meta: 'Science · Lesson completed', icon: BookOpen, color: 'activity-blue' },
  { time: 'Mon, 14 Oct', title: 'Story elements', meta: 'English · 8/10 questions', icon: Target, color: 'activity-orange' },
]

export function StudentDashboard() {
  const navigate = useNavigate()
  const role = getRoleById('student')
  const quests = useAppStore((s) => s.studentQuests)
  const toggleQuest = useAppStore((s) => s.toggleStudentQuest)
  const setAssistantOpen = useAppStore((s) => s.setAssistantOpen)
  const notify = useAppStore((s) => s.notify)

  const goItem = (label: string) => navigate(routeForLink(role, label))

  return (
    <div className="dashboard-content">
      <section className="welcome-row">
        <div>
          <div className="today-label">
            <span className="sun-mark">✳</span> STUDENT PAL FLOW · SIMULATED PREVIEW
          </div>
          <h2>
            Good morning, Alex <span className="wave-emoji">✦</span>
          </h2>
          <p>Little by little, a little becomes a lot. Ready for today's discoveries?</p>
        </div>
        <button className="streak-pill" onClick={() => goItem('Achievements')}>
          <span className="streak-flame">
            <Flame size={18} fill="currentColor" />
          </span>
          <span>
            <b>7 day streak</b>
            <small>You're on a roll!</small>
          </span>
          <ChevronRight size={15} />
        </button>
      </section>

      <section className="hero-learning">
        <div className="hero-copy">
          <div className="hero-label">
            <span className="live-pulse" /> YOUR NEXT LITTLE WIN
          </div>
          <h2>
            Make fractions
            <br />
            feel like <em>second nature.</em>
          </h2>
          <p>You're closer than you think. Pick up right where you left off.</p>
          <button className="button-white" onClick={() => goItem('My Learning')}>
            Continue learning <ArrowRight size={16} />
          </button>
          <div className="hero-progress">
            <span>Lesson 3 of 5</span>
            <span>62% complete</span>
            <div className="hero-progress-track">
              <i />
            </div>
          </div>
        </div>
        <div className="hero-art">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="hero-orb">
            <span>½</span>
            <i>¼</i>
            <b>¾</b>
          </div>
          <div className="float-note note-one">
            <span>✳</span>
            <b>Great progress!</b>
          </div>
          <div className="float-note note-two">
            <div className="mini-mastery">
              <span>84</span>
            </div>
            <div>
              <b>Mastery</b>
              <small>Looking good</small>
            </div>
          </div>
          <div className="sparkle-dot sp-one">✧</div>
          <div className="sparkle-dot sp-two">·</div>
        </div>
        <div className="hero-decoration">◌</div>
      </section>

      <section className="quest-strip">
        <div className="quest-icon">
          <Target size={19} />
        </div>
        <div className="quest-copy">
          <b>Today's learning quests</b>
          <span>Click any quest to toggle progress</span>
        </div>
        {quests.map((q) => (
          <button
            type="button"
            className="quest-task"
            key={q.id}
            onClick={() => {
              toggleQuest(q.id)
              notify(`${q.label} marked ${q.done ? 'incomplete' : 'complete'}`)
            }}
          >
            <span className={`quest-check ${q.done ? 'done' : ''}`}>{q.done && <Check size={12} />}</span>
            <span>{q.label}</span>
          </button>
        ))}
        <button className="quest-more" onClick={() => goItem('Learning Path')}>
          See quests <ArrowRight size={14} />
        </button>
      </section>

      <section className="section-heading">
        <div>
          <span className="section-kicker">PICK UP THE THREAD</span>
          <h3>Your learning spaces</h3>
        </div>
        <button className="text-link" onClick={() => goItem('Subjects')}>
          All subjects <ArrowRight size={15} />
        </button>
      </section>

      <section className="subject-grid">
        {subjects.map((s, i) => (
          <article className={`subject-card ${s.color}`} key={s.name}>
            <div className="subject-top">
              <div className="subject-icon">{s.icon}</div>
              <button
                className="more-button"
                onClick={() => notify(`${s.name} options opened`)}
                aria-label={`${s.name} options`}
              >
                <MoreHorizontal size={18} />
              </button>
            </div>
            <h3>{s.name}</h3>
            <p>{s.chapter}</p>
            <div className="subject-progress-label">
              <span>Course progress</span>
              <b>{s.progress}%</b>
            </div>
            <div className="progress-track">
              <i style={{ width: `${s.progress}%` }} />
            </div>
            <div className="subject-bottom">
              <div className="mastery-ring" style={{ '--ring': `${s.mastery}%` } as React.CSSProperties}>
                <span>{s.mastery}</span>
              </div>
              <div className="mastery-copy">
                <small>MASTERY</small>
                <b>{s.mastery >= 85 ? 'Doing great' : 'Growing strong'}</b>
              </div>
              <button className="circle-arrow" aria-label={`Open ${s.name}`} onClick={() => goItem('Subjects')}>
                <ArrowRight size={16} />
              </button>
            </div>
            <div className="next-up">
              <span>UP NEXT</span>
              <b>{s.next}</b>
              <ArrowRight size={13} />
            </div>
            {i === 0 && <span className="card-wave">〰</span>}
          </article>
        ))}
      </section>

      <section className="lower-grid">
        <article className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">YOUR MOMENTUM</span>
              <h3>Learning activity</h3>
            </div>
            <button className="select-small" onClick={() => notify('Showing your activity for this week')}>
              This week <ChevronDown size={13} />
            </button>
          </div>
          <div className="activity-chart">
            <div className="chart-y-labels">
              <span>2h</span>
              <span>1h</span>
              <span>0</span>
            </div>
            <div className="chart-plot">
              <div className="chart-gridline one" />
              <div className="chart-gridline two" />
              <div className="chart-gridline three" />
              <div className="bars">
                {[35, 58, 45, 84, 54, 72, 29].map((n, i) => (
                  <div className="bar-wrap" key={i}>
                    <div className={`chart-bar ${i === 3 ? 'today' : ''}`} style={{ height: `${n}%` }}>
                      <span>{i === 3 ? '1h 42m' : ''}</span>
                    </div>
                    <small>{['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}</small>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="chart-footer">
            <span>
              <i className="legend-dot" /> Learning time
            </span>
            <b>
              6h 24m <small>this week</small>
            </b>
          </div>
        </article>

        <article className="panel plan-panel">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">A GENTLE NUDGE</span>
              <h3>Made for your next step</h3>
            </div>
            <span className="ai-chip">
              <Sparkles size={12} /> SIMULATED INSIGHT
            </span>
          </div>
          <div className="recommend-card">
            <div className="recommend-icon">
              <Lightbulb size={19} />
            </div>
            <div>
              <span className="rec-subject">MATHEMATICS · 8 MIN</span>
              <h4>Try a quick fraction mix</h4>
              <p>A little practice now will help today's lesson click.</p>
            </div>
            <button
              className="recommend-arrow"
              onClick={() => goItem('Practice Zone')}
              aria-label="Start recommendation"
            >
              <ArrowRight size={17} />
            </button>
          </div>
          <div className="plan-divider" />
          <div className="up-next-row">
            <span className="up-next-icon">
              <CalendarDays size={16} />
            </span>
            <span>
              <b>Science check-in</b>
              <small>Tomorrow · 10 questions · 15 min</small>
            </span>
            <button onClick={() => goItem('Assessments')}>View</button>
          </div>
          <div className="plan-note">
            <Sparkles size={12} /> Suggested from recent simulated practice{' '}
            <button title="About this suggestion" onClick={() => notify('Simulated adaptive recommendation.')}>
              ⓘ
            </button>
          </div>
        </article>
      </section>

      <section className="lower-grid lower-grid-bottom">
        <article className="panel journey-panel">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">LOOK HOW FAR YOU'VE COME</span>
              <h3>Your learning journey</h3>
            </div>
            <button className="text-link" onClick={() => goItem('Progress Reports')}>
              View report <ArrowRight size={14} />
            </button>
          </div>
          <div className="journey-stats">
            {[
              { v: '24', l: 'lessons explored', t: '4 this week', I: BookOpenCheck },
              { v: '18', l: 'skills growing', t: '3 this week', I: Target },
              { v: '6.4h', l: 'learning this week', t: '+12% this week', I: Zap },
            ].map(({ v, l, t, I }) => (
              <div key={l}>
                <span className="stat-icon stat-mint">
                  <I size={16} />
                </span>
                <b>{v}</b>
                <small>{l}</small>
                <span className="stat-trend">
                  <ArrowUpRight size={12} /> {t}
                </span>
              </div>
            ))}
          </div>
          <div className="journey-foot">
            <span>
              <i className="status-dot" /> You're right on track with your learning plan.
            </span>
            <button onClick={() => goItem('Learning Path')}>
              Explore path <ArrowRight size={14} />
            </button>
          </div>
        </article>

        <article className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">A LITTLE LOOK BACK</span>
              <h3>Recently explored</h3>
            </div>
            <button className="icon-button mini-more" onClick={() => goItem('My Learning')}>
              <MoreHorizontal size={18} />
            </button>
          </div>
          <div className="recent-list">
            {activities.map((a) => (
              <div className="recent-row" key={a.title}>
                <span className={`recent-icon ${a.color}`}>
                  <a.icon size={15} />
                </span>
                <span className="recent-copy">
                  <b>{a.title}</b>
                  <small>{a.meta}</small>
                </span>
                <span className="recent-time">{a.time}</span>
              </div>
            ))}
          </div>
          <button className="recent-all" onClick={() => goItem('My Learning')}>
            See all activity <ArrowRight size={14} />
          </button>
        </article>
      </section>

      <section className="ai-nudge">
        <span className="ai-nudge-orb">
          <Sparkles size={18} />
        </span>
        <span>
          <b>Wondering about something?</b>
          <small>Your simulated AI learning companion is here to help you think it through.</small>
        </span>
        <button onClick={() => setAssistantOpen(true)}>
          Ask your learning companion <ArrowRight size={15} />
        </button>
        <span className="nudge-decoration">✧</span>
      </section>
    </div>
  )
}
