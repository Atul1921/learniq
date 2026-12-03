import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, ChevronLeft, Compass, Sparkles } from 'lucide-react'
import { ROLES, getRoleById } from '../../config/roles'
import { useAppStore } from '../../store/useAppStore'
import { useGovStore } from '../../store/useGovStore'

export function AuthPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const pathname = location.pathname

  const isOnboarding = pathname.startsWith('/onboarding')
  const isForgot = pathname.includes('forgot-password')
  const [signup, setSignup] = useState(pathname.includes('signup'))
  const [show, setShow] = useState(false)
  const [done, setDone] = useState(false)

  const setRoleId = useAppStore((s) => s.setRoleId)
  const setScope = useAppStore((s) => s.setScope)
  const setWorkspaceName = useAppStore((s) => s.setWorkspaceName)
  const notify = useAppStore((s) => s.notify)

  const nodes = useGovStore((s) => s.hierarchyNodes)
  const [selectedRole, setSelectedRole] = useState('department')
  const [selectedDistrict, setSelectedDistrict] = useState('')

  const districts = nodes.filter((n) => n.level === 'district')

  const go = (to: string) => {
    navigate(to)
    window.scrollTo(0, 0)
  }

  const completeOnboarding = () => {
    const role = getRoleById(selectedRole)
    setRoleId(role.id)
    setWorkspaceName('Coastal Pradesh Education Dept.')
    setScope({
      level: selectedDistrict ? 'district' : 'state',
      districtId: selectedDistrict,
      blockId: '',
      clusterId: '',
      schoolId: '',
    })
    notify(`Entered ${role.label} workspace`)
    go(`${role.base}/dashboard`)
  }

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
        <div className="public-actions">
          <button className="login-link" onClick={() => go('/demo')}>
            Quick Demo
          </button>
          <button className="button-primary" onClick={() => completeOnboarding()}>
            Enter Gov Workspace <ArrowRight size={15} />
          </button>
        </div>
      </header>

      <div className="auth-shell">
        <div className="auth-visual">
          <div className="auth-glow" />
          <div className="auth-brand">
            <span className="brand-mark">
              <span className="brand-wave">⌁</span>
            </span>
            learn<span>iq</span>
          </div>
          <div className="auth-visual-content">
            <div className="auth-orb">
              <Sparkles size={26} />
            </div>
            <span className="section-kicker">A MORE HUMAN WAY TO LEARN</span>
            <h2>
              Make room for
              <br />
              <em>what's possible.</em>
            </h2>
            <p>
              A thoughtful learning and education governance space, built around clarity from classroom to
              state department.
            </p>
            <div className="auth-visual-bottom">
              <span>
                <Check size={13} /> Personalized PAL learning journeys
              </span>
              <span>
                <Check size={13} /> State → District → Block → School governance
              </span>
              <span>
                <Check size={13} /> Zero real PII · Simulated preview
              </span>
            </div>
          </div>
          <span className="auth-art-ring ar-one" />
          <span className="auth-art-ring ar-two" />
        </div>

        <div className="auth-form-side">
          <button className="auth-back" onClick={() => go('/')}>
            <ChevronLeft size={16} /> Back to LearnIQ
          </button>

          <div className="auth-form-wrap" style={isOnboarding ? { width: 'min(100%, 460px)' } : undefined}>
            {isOnboarding ? (
              <div>
                <span className="section-kicker">STEP 2 OF 2 · WORKSPACE SETUP</span>
                <h1>Configure your role & scope.</h1>
                <p className="auth-intro">
                  Choose the role and administrative jurisdiction you want to explore in this simulated session.
                </p>

                <div className="mt-4 space-y-4">
                  <label className="block text-xs font-bold text-[#3f5f63]">
                    Select Role
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#dce8e4] bg-white px-3 text-sm text-[#173f4a]"
                    >
                      {ROLES.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label} ({r.category === 'government' ? 'Government Role' : r.category})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block text-xs font-bold text-[#3f5f63]">
                    Geographic Scope (Optional District Filter)
                    <select
                      value={selectedDistrict}
                      onChange={(e) => setSelectedDistrict(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#dce8e4] bg-white px-3 text-sm text-[#173f4a]"
                    >
                      <option value="">All Districts — Coastal Pradesh (Statewide)</option>
                      {districts.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.code})
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="rounded-xl border border-[#e3efec] bg-[#f6fbf9] p-3 text-xs text-[#547376]">
                    <div className="flex items-center gap-1.5 font-semibold text-[#087ea4]">
                      <Compass size={14} /> {getRoleById(selectedRole).label}
                    </div>
                    <p className="mt-1 text-[11px]">{getRoleById(selectedRole).description}</p>
                  </div>

                  <button
                    type="button"
                    onClick={completeOnboarding}
                    className="button-primary auth-submit"
                  >
                    Enter Workspace <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : done ? (
              <div className="auth-success">
                <span>
                  <Check size={24} />
                </span>
                <span className="section-kicker">YOU'RE ALL SET</span>
                <h1>{isForgot ? 'Reset link sent.' : 'Check your inbox.'}</h1>
                <p>
                  {isForgot
                    ? 'A simulated password reset link has been prepared. You can return to sign in or continue to setup.'
                    : 'A verification link is on its way in this simulated demo flow.'}
                </p>
                <button className="button-primary" onClick={() => go('/onboarding/setup')}>
                  Continue to setup <ArrowRight size={15} />
                </button>
              </div>
            ) : (
              <>
                <span className="section-kicker">
                  {isForgot ? 'ACCOUNT RECOVERY' : signup ? 'START YOUR LEARNING JOURNEY' : 'WELCOME BACK'}
                </span>
                <h1>
                  {isForgot
                    ? 'Reset your password.'
                    : signup
                      ? 'A little curiosity goes a long way.'
                      : 'Good to see you again.'}
                </h1>
                <p className="auth-intro">
                  {isForgot
                    ? 'Enter your email address for a simulated reset confirmation.'
                    : signup
                      ? 'Create your LearnIQ account to explore this interactive product preview.'
                      : 'Sign in with any email and 8+ character password, or use quick role entry below.'}
                </p>

                <form
                  className="auth-form"
                  onSubmit={(e) => {
                    e.preventDefault()
                    setDone(true)
                  }}
                >
                  {signup && !isForgot && (
                    <div className="name-fields">
                      <label>
                        First name
                        <input required placeholder="Alex" />
                      </label>
                      <label>
                        Last name
                        <input required placeholder="Morgan" />
                      </label>
                    </div>
                  )}
                  <label>
                    Email address
                    <input type="email" required placeholder="officer@coastalpradesh.edu.demo" />
                  </label>
                  {!isForgot && (
                    <label>
                      Password
                      <span className="password-wrap">
                        <input
                          type={show ? 'text' : 'password'}
                          required
                          minLength={8}
                          placeholder={signup ? 'At least 8 characters' : 'Enter any 8+ char password'}
                        />
                        <button type="button" onClick={() => setShow(!show)}>
                          {show ? 'Hide' : 'Show'}
                        </button>
                      </span>
                    </label>
                  )}
                  {signup && !isForgot && (
                    <label className="terms-check">
                      <input type="checkbox" required />{' '}
                      <span>
                        I agree to the{' '}
                        <button type="button" onClick={() => go('/terms')}>
                          Terms
                        </button>{' '}
                        and{' '}
                        <button type="button" onClick={() => go('/privacy')}>
                          Privacy Policy
                        </button>
                        .
                      </span>
                    </label>
                  )}
                  <button className="button-primary auth-submit" type="submit">
                    {isForgot ? 'Send reset link' : signup ? 'Create account' : 'Sign in'}{' '}
                    <ArrowRight size={15} />
                  </button>
                </form>

                {!signup && !isForgot && (
                  <button className="forgot-link" onClick={() => go('/auth/forgot-password')}>
                    Forgot password?
                  </button>
                )}

                <div className="auth-switch">
                  {isForgot ? (
                    <>
                      Remembered your password?{' '}
                      <button onClick={() => go('/auth/login')}>Back to Sign in</button>
                    </>
                  ) : (
                    <>
                      {signup ? 'Already have an account?' : 'New to LearnIQ?'}{' '}
                      <button
                        onClick={() => {
                          setSignup(!signup)
                          navigate(signup ? '/auth/login' : '/auth/signup')
                        }}
                      >
                        {signup ? 'Sign in' : 'Create an account'}
                      </button>
                    </>
                  )}
                </div>

                <div className="mt-5 border-t border-[#ebf1ee] pt-4">
                  <div className="mb-2 text-[10px] font-bold tracking-wider text-[#6e8a8d] uppercase">
                    Instant Demo Entry (No Password Needed)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'state-nodal', label: 'State Nodal' },
                      { id: 'district-nodal', label: 'District Nodal' },
                      { id: 'mis-officer', label: 'MIS Officer' },
                      { id: 'school', label: 'School Admin' },
                      { id: 'teacher', label: 'Teacher' },
                      { id: 'student', label: 'Student' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          const role = getRoleById(item.id)
                          setRoleId(role.id)
                          go(`${role.base}/dashboard`)
                        }}
                        className="rounded-lg border border-[#dcebe6] bg-[#f6fbf9] px-2.5 py-1 text-[11px] font-semibold text-[#087ea4] hover:bg-[#e7f6f1]"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="demo-disclaimer">
                  <Sparkles size={13} /> Interactive preview · No real authentication or account data
                </div>
              </>
            )}
          </div>

          <div className="auth-legal">
            <span>© 2026 LearnIQ</span>
            <span>
              <button onClick={() => go('/privacy')}>Privacy</button>
              <button onClick={() => go('/terms')}>Terms</button>
              <button onClick={() => go('/demo')}>Help</button>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
