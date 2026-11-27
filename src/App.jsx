import { useEffect, useState } from 'react'
import { topics } from './data/questions'

const STORE_KEY = 'decrypt-progress-v1'
const letters = ['A', 'B', 'C', 'D']

function Icon({ name, size = 20, strokeWidth = 1.8 }) {
  const shared = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  const shapes = {
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6" /></>,
    back: <><path d="M19 12H5m6 6-6-6 6-6" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
    close: <><path d="M18 6 6 18M6 6l12 12" /></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    book: <><path d="M12 7C9 5 6 5 3 6v13c3-1 6-1 9 1 3-2 6-2 9-1V6c-3-1-6-1-9 1Zm0 0v13" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    spark: <><path d="m12 2 1.9 7.1L21 11l-7.1 1.9L12 20l-1.9-7.1L3 11l7.1-1.9L12 2Z" /><path d="m19 18 .5 1.5L21 20l-1.5.5L19 22l-.5-1.5L17 20l1.5-.5L19 18Z" /></>,
    trophy: <><path d="M7 4h10v7a5 5 0 0 1-10 0V4ZM7 6H4v3a4 4 0 0 0 4 4m9-7h3v3a4 4 0 0 1-4 4m-4 3v4m-4 0h8" /></>,
    rotate: <><path d="M3 11a9 9 0 1 1 2.5 6.2M3 17v-6h6" /></>,
    bolt: <><path d="m13 2-9 11h7l-1 9 10-12h-7V2Z" /></>,
    target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
    bookmark: <><path d="M5 4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v18l-7-5-7 5V4Z" /></>,
  }
  return <svg {...shared}>{shapes[name]}</svg>
}

function readProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORE_KEY) || '{}')
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {}
  } catch {
    return {}
  }
}

function Brand({ onClick }) {
  return <button className="brand" onClick={onClick} aria-label="Decrypt home"><span className="brand-mark">d<span>.</span></span><span>decrypt<span className="brand-dot">.</span></span></button>
}

function TopicCard({ topic, result, onStart, index }) {
  return (
    <article className={`topic-card ${topic.color}`} style={{ '--card-index': index }}>
      <div className="topic-top"><span className="topic-number">TRACK {topic.number}</span><span className="topic-glyph" aria-hidden="true">{topic.symbol}</span></div>
      <div className="topic-content">
        <div className="topic-tags"><span>{topic.level}</span><span className="tag-dot" /><span>{topic.minutes} min</span><span className="tag-dot" /><span>{topic.questions.length} questions</span></div>
        <h3>{topic.title}</h3>
        <p>{topic.short}</p>
      </div>
      <div className="topic-footer"><button onClick={() => onStart(topic.id)} className="topic-link">{result ? 'Practice again' : 'Start learning'} <Icon name="arrow" size={17} /></button>{result && <span className="completed-tag"><Icon name="check" size={13} /> {result.score}/{topic.questions.length}</span>}</div>
    </article>
  )
}

function App() {
  const [page, setPage] = useState('home')
  const [progress, setProgress] = useState(readProgress)
  const [topicId, setTopicId] = useState(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answers, setAnswers] = useState([])
  const [resultAnswers, setResultAnswers] = useState([])
  const topic = topics.find((item) => item.id === topicId)
  const completed = topics.filter((item) => progress[item.id]).length
  const totalAnswered = topics.reduce((sum, item) => sum + (progress[item.id]?.answers?.length || 0), 0)
  const average = completed ? Math.round(topics.reduce((sum, item) => sum + (progress[item.id] ? progress[item.id].score / item.questions.length : 0), 0) / completed * 100) : 0

  useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)) } catch { /* storage may be unavailable */ }
  }, [progress])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [page, questionIndex])

  function startQuiz(id) {
    setTopicId(id)
    setQuestionIndex(0)
    setSelected(null)
    setAnswers([])
    setResultAnswers([])
    setPage('quiz')
  }

  function nextQuestion() {
    if (selected === null || !topic) return
    const nextAnswers = [...answers, selected]
    if (questionIndex < topic.questions.length - 1) {
      setAnswers(nextAnswers)
      setSelected(null)
      setQuestionIndex((current) => current + 1)
      return
    }
    const score = nextAnswers.filter((answer, index) => answer === topic.questions[index].correct).length
    setResultAnswers(nextAnswers)
    setProgress((current) => ({
      ...current,
      [topic.id]: {
        score,
        answers: nextAnswers,
        completedAt: new Date().toISOString(),
      },
    }))
    setPage('results')
  }

  function showSavedResult(id) {
    const saved = progress[id]
    if (!saved) return
    setTopicId(id)
    setResultAnswers(saved.answers || [])
    setPage('results')
  }

  const currentQuestion = topic?.questions[questionIndex]
  const score = topic && resultAnswers.length ? resultAnswers.filter((answer, index) => answer === topic.questions[index].correct).length : 0
  const nextTopic = topic && topics.find((item) => !progress[item.id] && item.id !== topic.id)

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Brand onClick={() => setPage('home')} />
          <nav aria-label="Main navigation">
            <button className={page === 'home' ? 'active' : ''} onClick={() => setPage('home')}>Explore</button>
            <button className={page === 'dashboard' ? 'active' : ''} onClick={() => setPage('dashboard')}>My progress</button>
          </nav>
          <button className="header-cta" onClick={() => setPage('dashboard')}><Icon name="grid" size={17} /><span>Dashboard</span></button>
        </div>
      </header>

      <main>
        {page === 'home' && <>
          <section className="hero content-width">
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-pulse" /> THE LEARNING LAB FOR BUILDERS</div>
              <h1>AI concepts,<br /><em>decoded.</em></h1>
              <p className="hero-description">Stop collecting buzzwords. Start building intuition. Bite-sized quizzes turn the AI ideas you’ve heard of into skills you can actually use.</p>
              <div className="hero-actions"><button className="primary-button" onClick={() => document.getElementById('tracks')?.scrollIntoView({ behavior: 'smooth' })}>Explore the tracks <Icon name="arrow" size={19} /></button><span className="hero-action-note">Free to explore. No sign-up needed.</span></div>
              <div className="hero-proof"><div className="proof-avatars"><span>✳</span><span>◈</span><span>⌁</span></div><span>Made for software engineers<br /><strong>curious about AI</strong></span></div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="art-orbit art-orbit-one" /><div className="art-orbit art-orbit-two" />
              <div className="art-spark art-spark-one">✳</div><div className="art-spark art-spark-two">✦</div>
              <div className="floating-label label-top"><span className="floating-icon"><Icon name="bolt" size={17} /></span> Learn by doing</div>
              <div className="mock-quiz">
                <div className="mock-top"><span>DECRYPT / QUICK CHECK</span><span>01 / 03</span></div>
                <div className="mock-progress"><span /></div>
                <div className="mock-question-icon">✳</div>
                <div className="mock-title">What makes an AI answer trustworthy?</div>
                <div className="mock-option"><span>A</span> A confident tone</div>
                <div className="mock-option correct"><span><Icon name="check" size={15} /></span> Evidence from a real source <strong>✓</strong></div>
                <div className="mock-option"><span>C</span> A longer response</div>
                <div className="mock-feedback"><Icon name="spark" size={17} /> You got it! Evidence beats confidence.</div>
              </div>
              <div className="floating-label label-bottom"><span className="floating-icon orange"><Icon name="target" size={17} /></span> Aha moments included</div>
            </div>
          </section>

          <div className="ticker"><div className="content-width ticker-inner"><span>THE WAY YOU LEARN MATTERS</span><span>✳</span><span>LESS SCROLLING, MORE UNDERSTANDING</span><span>✳</span><span>BUILT FOR THE CURIOUS</span></div></div>

          <section className="tracks-section content-width" id="tracks">
            <div className="section-heading"><div><div className="section-kicker">YOUR LEARNING PATH</div><h2>Pick a starting point<span className="heading-dot">.</span></h2><p>Three practical tracks. One clearer path into AI engineering.</p></div><span className="section-count">01 — 03 / TRACKS</span></div>
            <div className="topic-grid">{topics.map((item, index) => <TopicCard key={item.id} topic={item} result={progress[item.id]} onStart={startQuiz} index={index} />)}</div>
          </section>

          <section className="how-section content-width"><div className="how-heading"><span className="section-kicker">THE DECRYPT METHOD</span><h2>Get it wrong.<br /><em>Get it for good.</em></h2><p>Each answer is a chance to understand the concept, not just memorize it.</p></div><div className="how-steps"><div><span className="step-icon"><Icon name="target" /></span><span className="step-number">01 / TRY</span><h3>Think it through</h3><p>Answer a short question based on a real engineering situation.</p></div><div><span className="step-icon"><Icon name="spark" /></span><span className="step-number">02 / CONNECT</span><h3>See why it works</h3><p>Get instant feedback, a visual breakdown, and a practical example.</p></div><div><span className="step-icon"><Icon name="trophy" /></span><span className="step-number">03 / GROW</span><h3>Track your progress</h3><p>See what you’ve learned and revisit the ideas that need another pass.</p></div></div></section>
        </>}

        {page === 'dashboard' && <section className="dashboard-page content-width">
          <div className="page-heading"><span className="section-kicker">YOUR SPACE</span><h1>Every little win <em>adds up.</em></h1><p>Track what you’ve learned. Pick up wherever your curiosity takes you next.</p></div>
          <div className="stats-grid"><div className="stat-card dark-stat"><span className="stat-label"><Icon name="book" size={18} /> TRACKS COMPLETED</span><strong>{completed}<span> / {topics.length}</span></strong><div className="stat-meter"><span style={{ width: `${completed / topics.length * 100}%` }} /></div></div><div className="stat-card"><span className="stat-label"><Icon name="target" size={18} /> QUESTIONS ANSWERED</span><strong>{totalAnswered}<span> / 15</span></strong><p>Every answer moves you forward.</p></div><div className="stat-card"><span className="stat-label"><Icon name="bolt" size={18} /> AVERAGE SCORE</span><strong>{average}<span>%</span></strong><p>{completed ? 'Keep learning at your own pace.' : 'Your first quiz starts here.'}</p></div></div>
          <div className="dashboard-lower"><div className="dashboard-main"><div className="dashboard-section-head"><h2>Your tracks</h2><span>{completed} OF 3 COMPLETE</span></div><div className="progress-list">{topics.map((item) => { const result = progress[item.id]; return <div className="progress-row" key={item.id}><div className={`progress-icon ${item.color}`}>{item.symbol}</div><div className="progress-details"><h3>{item.title}</h3><span>{result ? `Completed · ${result.score} of ${item.questions.length} correct` : `${item.questions.length} questions · ${item.minutes} min`}</span></div><div className="progress-actions">{result && <button className="text-action" onClick={() => showSavedResult(item.id)}>Review</button>}<button className="circle-action" onClick={() => startQuiz(item.id)} aria-label={result ? `Practice ${item.title} again` : `Start ${item.title}`}><Icon name={result ? 'rotate' : 'arrow'} size={18} /></button></div></div> })}</div></div><aside className="dashboard-aside"><span className="aside-spark">✳</span><span className="section-kicker">A NOTE FOR YOU</span><h3>Curiosity looks good on you.</h3><p>You don’t have to know everything to get started. Just pick one question and see where it leads.</p><button className="aside-button" onClick={() => { setPage('home'); setTimeout(() => document.getElementById('tracks')?.scrollIntoView({ behavior: 'smooth' }), 50) }}>Explore tracks <Icon name="arrow" size={17} /></button></aside></div>
        </section>}

        {page === 'quiz' && topic && currentQuestion && <section className="quiz-page content-width">
          <div className="quiz-topline"><button className="back-link" onClick={() => setPage('home')}><Icon name="back" size={17} /> All tracks</button><span>TRACK {topic.number} / {topic.title.toUpperCase()}</span></div>
          <div className="quiz-layout"><div className="quiz-main"><div className="quiz-progress-head"><span>QUESTION {String(questionIndex + 1).padStart(2, '0')} <span className="muted">/ {String(topic.questions.length).padStart(2, '0')}</span></span><span>{Math.round((questionIndex + (selected === null ? 0 : 1)) / topic.questions.length * 100)}% COMPLETE</span></div><div className="quiz-progress-track"><span style={{ width: `${(questionIndex + (selected === null ? 0 : 1)) / topic.questions.length * 100}%` }} /></div><div className="question-card"><div className={`question-emblem ${topic.color}`}>{topic.symbol}</div><div className="question-kicker">LET’S THINK THIS THROUGH</div><h1>{currentQuestion.question}</h1><p className="answer-prompt">Choose the answer that makes the most sense.</p><div className="answers">{currentQuestion.options.map((option, index) => { const isCorrect = index === currentQuestion.correct; const isSelected = selected === index; const state = selected !== null ? isCorrect ? 'answer-correct' : isSelected ? 'answer-wrong' : 'answer-dim' : ''; return <button key={option} className={`answer-option ${state}`} onClick={() => selected === null && setSelected(index)} disabled={selected !== null} aria-label={`Option ${letters[index]}: ${option}`}><span className="answer-letter">{letters[index]}</span><span>{option}</span>{selected !== null && isCorrect && <Icon name="check" size={19} />}{selected !== null && isSelected && !isCorrect && <Icon name="close" size={19} />}</button> })}</div></div>{selected !== null && <div className={`feedback-panel ${selected === currentQuestion.correct ? 'feedback-correct' : 'feedback-wrong'}`} role="status"><div className="feedback-heading"><span className="feedback-symbol"><Icon name={selected === currentQuestion.correct ? 'check' : 'spark'} size={18} /></span><div><span className="feedback-kicker">INSTANT DECRYPT</span><h2>{selected === currentQuestion.correct ? 'Exactly right.' : 'Good try. Here’s the idea.'}</h2></div></div><p>{currentQuestion.why}</p><div className="visual-card"><span className="visual-label">{currentQuestion.visual.label}</span><div className="visual-flow">{currentQuestion.visual.steps.map((step, index) => <div className="visual-step-wrap" key={step}><span className={`visual-step step-${index}`}>{step}</span>{index < currentQuestion.visual.steps.length - 1 && <Icon name="arrow" size={18} />}</div>)}</div></div><div className="real-world"><span className="real-world-icon"><Icon name="bookmark" size={17} /></span><div><strong>In the real world</strong><p>{currentQuestion.realWorld}</p></div></div><button className="primary-button feedback-next" onClick={nextQuestion}>{questionIndex === topic.questions.length - 1 ? 'See my results' : 'Next question'} <Icon name="arrow" size={19} /></button></div>}</div><aside className="quiz-aside"><div className="aside-heading"><span className="aside-overline">IN THIS TRACK</span><h2>{topic.title}</h2><p>{topic.description}</p></div><div className="question-dots">{topic.questions.map((_, index) => <span key={index} className={`question-dot ${index < questionIndex ? 'done' : ''} ${index === questionIndex ? 'current' : ''}`}>{index < questionIndex ? <Icon name="check" size={13} /> : String(index + 1).padStart(2, '0')}</span>)}</div><div className="aside-tip"><Icon name="spark" size={20} /><p>Take your time. The explanation after each answer is where things click.</p></div></aside></div>
        </section>}

        {page === 'results' && topic && <section className="results-page content-width"><button className="back-link" onClick={() => setPage('dashboard')}><Icon name="back" size={17} /> My progress</button><div className="results-hero"><div className="results-copy"><div className="eyebrow"><span className="eyebrow-pulse" /> TRACK {topic.number} COMPLETE</div><h1>Look at you,<br /><em>leveling up.</em></h1><p>You finished {topic.title}. Each answer taught you something you can take into the real world.</p><div className="result-buttons"><button className="primary-button" onClick={() => nextTopic ? startQuiz(nextTopic.id) : setPage('dashboard')}>{nextTopic ? 'Try another track' : 'View dashboard'} <Icon name="arrow" size={18} /></button><button className="secondary-button" onClick={() => startQuiz(topic.id)}><Icon name="rotate" size={17} /> Practice again</button></div></div><div className="score-art"><div className="score-ring" style={{ '--score': `${score / topic.questions.length * 100}%` }}><div><span>YOUR SCORE</span><strong>{score}<small>/{topic.questions.length}</small></strong><span>{Math.round(score / topic.questions.length * 100)}% CORRECT</span></div></div><span className="score-star one">✳</span><span className="score-star two">✦</span></div></div><div className="recap-head"><div><span className="section-kicker">YOUR RECAP</span><h2>What you learned</h2></div><span>{score} RIGHT · {topic.questions.length - score} TO REVISIT</span></div><div className="recap-list">{topic.questions.map((item, index) => { const correct = resultAnswers[index] === item.correct; return <details className="recap-item" key={index}><summary><span className={`recap-status ${correct ? 'right' : 'missed'}`}><Icon name={correct ? 'check' : 'close'} size={17} /></span><span className="recap-text"><small>QUESTION {String(index + 1).padStart(2, '0')}</small><strong>{item.question}</strong></span><span className="recap-chevron">⌄</span></summary><div className="recap-body"><p><strong>Correct answer:</strong> {item.options[item.correct]}</p><p>{item.why}</p><p><strong>Real-world example:</strong> {item.realWorld}</p></div></details> })}</div></section>}
      </main>
      <footer className="site-footer"><div className="content-width footer-inner"><Brand onClick={() => setPage('home')} /><span>Learn the concepts. Build the future.</span><span>MADE FOR CURIOUS MINDS ✳</span></div></footer>
    </div>
  )
}

export default App
