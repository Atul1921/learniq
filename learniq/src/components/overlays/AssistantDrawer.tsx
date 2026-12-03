import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, ChevronDown, Plus, Send, Sparkles, X } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'

export function AssistantDrawer({
  close,
  contextLabel,
}: {
  close: () => void
  contextLabel: string
}) {
  const [message, setMessage] = useState('')
  const [exchanges, setExchanges] = useState<{ q: string; a: string }[]>([])
  const [typing, setTyping] = useState(false)
  const roleId = useAppStore((s) => s.roleId)
  const notify = useAppStore((s) => s.notify)

  const isGov = !['student', 'parent'].includes(roleId)

  const suggested = isGov
    ? [
        'Which schools need readiness support right now?',
        'Summarize our baseline vs retention verification gap',
        'What actions help blocks below 70% readiness?',
        'How is zero-PII privacy enforced in Phase 2?',
      ]
    : [
        'Can you explain fractions a different way?',
        'Give me a hint, not the answer',
        'Show me a real-world example',
        'Quiz me on what I just learned',
      ]

  const generateSimulatedReply = (prompt: string) => {
    const p = prompt.toLowerCase()
    if (p.includes('readiness') || p.includes('school')) {
      return 'In the current simulated dataset, 2 schools are flagged "Needs Attention" (Tamia Forest Primary at 58% and Lighthouse South High at 66%) due to intermittent power/connectivity and pending tablet charger swaps. Prioritizing solar backup and offline cache sync in Satpura Block is recommended.'
    }
    if (p.includes('baseline') || p.includes('retention')) {
      return 'Baseline diagnostic coverage averages ~86% across the 10 registered schools, while 4-week retention verification sits around ~74%. Scheduling cluster-level delayed check-ins helps verify whether remediated competencies hold over time.'
    }
    if (p.includes('pii') || p.includes('privacy')) {
      return 'Phase 2 enforces a Zero-PII prototype guard: School Dossiers, Dashboards, and MIS Reports aggregate anonymized cohort counts and UDISE+ institutional metrics without collecting or storing actual student names or personal identifiers.'
    }
    return "Let's think it through together. Imagine splitting a whole tray into equal parts—if you divide the same tray into 4 equal slices instead of 2, each piece becomes smaller even though the denominator grows. What pattern do you notice between equivalent fractions like 1/2 and 2/4?"
  }

  const send = (v = message) => {
    if (!v.trim()) return
    const q = v.trim()
    setMessage('')
    setTyping(true)
    setTimeout(() => {
      setExchanges((prev) => [...prev, { q, a: generateSimulatedReply(q) }])
      setTyping(false)
    }, 650)
  }

  return (
    <motion.div
      className="drawer-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={close}
    >
      <motion.aside
        className="assistant-drawer"
        initial={{ x: 420 }}
        animate={{ x: 0 }}
        exit={{ x: 420 }}
        transition={{ type: 'spring', damping: 28 }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="drawer-head">
          <div className="assistant-title">
            <span className="assistant-mini-orb">
              <Sparkles size={17} />
            </span>
            <span>
              <b>Your learning companion</b>
              <small>
                <i className="status-dot" /> Simulated Phase 2 assistant
              </small>
            </span>
          </div>
          <button className="icon-button" onClick={close} aria-label="Close assistant">
            <X size={19} />
          </button>
        </div>
        <div className="context-pill">
          <BookOpen size={13} /> CONTEXT <b>{contextLabel}</b>
          <ChevronDown size={13} />
        </div>
        <div className="chat-content">
          <div className="chat-welcome">
            <span className="chat-orb">
              <Sparkles size={21} />
            </span>
            <h3>Curiosity looks good on you.</h3>
            <p>Ask a question or pick a simulated prompt below. Live AI integration is deferred to Phase 3+.</p>
          </div>
          <div className="suggested-prompts">
            <small>TRY ASKING</small>
            {suggested.map((p, i) => (
              <button key={p} onClick={() => send(p)}>
                <span>{['◌', '↗', '✳', '?'][i]}</span>
                {p}
                <ArrowRight size={13} />
              </button>
            ))}
          </div>
          {exchanges.map((ex, i) => (
            <div className="chat-exchange" key={`${ex.q}-${i}`}>
              <div className="user-bubble">{ex.q}</div>
              <div className="ai-response">
                <span className="response-orb">
                  <Sparkles size={13} />
                </span>
                <span>{ex.a}</span>
                <small>
                  <BookOpen size={11} /> Context · {contextLabel}
                </small>
                <button onClick={() => notify('Thanks for your feedback')}>
                  Helpful <i>·</i> Not quite
                </button>
              </div>
            </div>
          ))}
          {typing && (
            <div className="typing-indicator">
              <i />
              <i />
              <i /> Thinking through a helpful hint...
            </div>
          )}
        </div>
        <div className="simulated-banner">
          <Sparkles size={12} /> Simulated AI response · Actual LLM integration begins after foundation phase
        </div>
        <form
          className="chat-input"
          onSubmit={(e) => {
            e.preventDefault()
            send()
          }}
        >
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask a question about learning or MIS workflows..."
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send()
              }
            }}
          />
          <div className="chat-input-actions">
            <button
              type="button"
              className="icon-button"
              onClick={() => notify('Attachment picker is simulated in this preview')}
            >
              <Plus size={17} />
            </button>
            <span>Simulated AI · Review before acting</span>
            <button type="submit" className="send-button" aria-label="Send message">
              <Send size={15} />
            </button>
          </div>
        </form>
      </motion.aside>
    </motion.div>
  )
}
