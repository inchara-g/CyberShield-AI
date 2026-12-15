
import { useState, useEffect, useCallback } from 'react'
import './App.css'
import Auth from './Auth'

function App() {
  const [theme, setTheme] = useState('purple')
  const [authToken, setAuthToken] = useState(
  () => localStorage.getItem('cybershieldToken') || ''
)
const [currentUser, setCurrentUser] = useState(null)
const userId = currentUser?.id || currentUser?._id

const [loadedProgressUserId, setLoadedProgressUserId] = useState('')
const [authChecking, setAuthChecking] = useState(true)
  const [activePage, setActivePage] = useState('Dashboard')

  const [message, setMessage] = useState('')
  const [screenshot, setScreenshot] = useState(null)
  const [screenshotPreview, setScreenshotPreview] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [scans, setScans] = useState([])
  const [showHistory, setShowHistory] = useState(false)
  const [historyError, setHistoryError] = useState('')
  const [selectedScan, setSelectedScan] = useState(null)
  const [scanLoading, setScanLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [riskFilter, setRiskFilter] = useState('All')
  const [selectedLesson, setSelectedLesson] = useState(null)
  const [answers, setAnswers] = useState({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [quizQuestions, setQuizQuestions] = useState([])
  const [usedQuestionIndices, setUsedQuestionIndices] = useState([])
  
  // Learning progress is stored separately for each logged-in user.
  const [completedLessons, setCompletedLessons] = useState([])
  const [quizScores, setQuizScores] = useState([])

  // Load the current user's saved learning progress.
  useEffect(() => {
    if (!userId) {
      setCompletedLessons([])
      setQuizScores([])
      setLoadedProgressUserId('')
      return
    }

    try {
      const savedLessons = JSON.parse(
        localStorage.getItem(`completedLessons_${userId}`) || '[]'
      )
      const savedScores = JSON.parse(
        localStorage.getItem(`quizScores_${userId}`) || '[]'
      )

      setCompletedLessons(Array.isArray(savedLessons) ? savedLessons : [])
      setQuizScores(Array.isArray(savedScores) ? savedScores : [])
      setLoadedProgressUserId(userId)
    } catch (error) {
      console.error('Could not load user progress:', error)
      setCompletedLessons([])
      setQuizScores([])
      setLoadedProgressUserId(userId)
    }
  }, [userId])

  // Save completed lessons only after this user's progress has loaded.
  useEffect(() => {
    if (!userId || loadedProgressUserId !== userId) return

    try {
      localStorage.setItem(
        `completedLessons_${userId}`,
        JSON.stringify(completedLessons)
      )
    } catch (error) {
      console.error('Could not save completed lessons:', error)
    }
  }, [completedLessons, userId, loadedProgressUserId])

  // Save quiz scores only after this user's progress has loaded.
  useEffect(() => {
    if (!userId || loadedProgressUserId !== userId) return

    try {
      localStorage.setItem(
        `quizScores_${userId}`,
        JSON.stringify(quizScores)
      )
    } catch (error) {
      console.error('Could not save quiz scores:', error)
    }
  }, [quizScores, userId, loadedProgressUserId])

// Check whether the saved login token is valid
useEffect(() => {
  const checkLogin = async () => {
    if (!authToken) {
      setAuthChecking(false)
      return
    }

    try {
     const response = await fetch('https://cybershield-ai-a1qx.onrender.com/api/auth/me', {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      })

      if (!response.ok) {
        throw new Error('Login session expired.')
      }

      const data = await response.json()
      setCurrentUser(data.user || data)
    } catch (error) {
      localStorage.removeItem('cybershieldToken')
      setAuthToken('')
      setCurrentUser(null)
    } finally {
      setAuthChecking(false)
    }
  }

  checkLogin()
}, [authToken])

// Called after successful login or registration
const handleAuthSuccess = (token, user) => {
  localStorage.setItem('cybershieldToken', token)
  setAuthToken(token)
  setCurrentUser(user)
  setAnswers({})
setQuizSubmitted(false)
}

// Logout
const handleLogout = () => {
  localStorage.removeItem('cybershieldToken')
  setAuthToken('')
  setCurrentUser(null)
  setScans([])
  setResult(null)
  setSelectedScan(null)
  setMessage('')
  setScreenshot(null)
  setScreenshotPreview('')
  setCompletedLessons([])
  setQuizScores([])
  setLoadedProgressUserId('')
  setAnswers({})
  setQuizSubmitted(false)
  setActivePage('Dashboard')
}
  const themes = {
    purple: {
      accent: '#a78bfa',
      background: '#080b14',
    },
    blue: {
      accent: '#2563eb',
      background: '#f1f5f9',
    },
  }

  const currentTheme = themes[theme]
  const lightMode = theme === 'blue'

  // Learning Center lessons
  const lessons = [
    {
      title: 'Phishing Awareness',
      icon: '🎣',
      description: 'Identify fake emails, messages and websites.',
      points: [
        'Check the sender before trusting a message.',
        'Look for spelling mistakes and unusual requests.',
        'Avoid clicking unknown links.',
        'Verify information through official websites.',
      ],
    },
    {
      title: 'UPI and Payment Safety',
      icon: '💳',
      description: 'Protect yourself from online payment fraud.',
      points: [
        'Never share your UPI PIN.',
        'You do not need a PIN to receive money.',
        'Verify the receiver before making payments.',
        'Do not approve unknown payment requests.',
      ],
    },
    {
      title: 'OTP and Password Safety',
      icon: '🔐',
      description: 'Keep your accounts and personal information secure.',
      points: [
        'Never share your OTP with anyone.',
        'Use strong and unique passwords.',
        'Enable two-factor authentication.',
        'Avoid logging in on public devices.',
      ],
    },
    {
      title: 'Fake Job Offers',
      icon: '💼',
      description: 'Recognize fraudulent job offers.',
      points: [
        'Be careful with jobs promising easy money.',
        'Be suspicious of registration fees.',
        'Verify the company and recruiter.',
        'Check job openings on official websites.',
      ],
    },
    {
      title: 'Suspicious Links',
      icon: '🔗',
      description: 'Understand the risks of unknown links.',
      points: [
        'Check website addresses carefully.',
        'Be cautious with shortened links.',
        'Avoid unknown attachments.',
        'Never enter personal details on unverified websites.',
      ],
    },
    {
      title: 'Social Media Safety',
      icon: '📱',
      description: 'Stay safe while using social media.',
      points: [
        'Avoid sharing sensitive information publicly.',
        'Be careful with messages from unknown accounts.',
        'Review your privacy settings.',
        'Report fake profiles and suspicious activity.',
      ],
    },
  ]

  // Cyber Quiz questions
  
const questions = [
  {
    question: 'Should you share your OTP with someone claiming to be from a bank?',
    options: ['Yes', 'No', 'Only with bank employees', 'Sometimes'],
    answer: 'No',
  },
  {
    question: 'What should you do when you receive a suspicious link?',
    options: ['Click immediately', 'Forward it to everyone', 'Verify it before opening', 'Enter your password'],
    answer: 'Verify it before opening',
  },
  {
    question: 'Do you need a UPI PIN to receive money?',
    options: ['Yes', 'No', 'Only for large amounts', 'Sometimes'],
    answer: 'No',
  },
  {
    question: 'Which is a warning sign of a fake job offer?',
    options: ['Official company email', 'Request for registration fees', 'Verified company website', 'Proper interview process'],
    answer: 'Request for registration fees',
  },
  {
    question: 'What makes a password stronger?',
    options: ['Your name', '123456', 'Your birth date', 'A unique combination of characters'],
    answer: 'A unique combination of characters',
  },
  {
    question: 'What should you do if someone asks for your bank details over a call?',
    options: ['Share them', 'Verify the caller first', 'Send them by SMS', 'Ignore bank security'],
    answer: 'Verify the caller first',
  },
  {
    question: 'What is phishing?',
    options: ['A computer game', 'A type of online fraud', 'A security update', 'A banking service'],
    answer: 'A type of online fraud',
  },
  {
    question: 'Which password is the strongest?',
    options: ['password123', '12345678', 'Inchara2005', 'T9#kL2@pQ7!'],
    answer: 'T9#kL2@pQ7!',
  },
  {
    question: 'What should you do after receiving an unexpected payment request?',
    options: ['Pay immediately', 'Verify with the person', 'Share your PIN', 'Click the payment link'],
    answer: 'Verify with the person',
  },
  {
    question: 'Why should you enable two-factor authentication?',
    options: ['To increase security', 'To share passwords', 'To remove passwords', 'To speed up downloads'],
    answer: 'To increase security',
  },
  {
    question: 'What should you do if you lose your phone containing banking apps?',
    options: ['Do nothing', 'Block access and contact your bank', 'Share your PIN publicly', 'Wait for someone to return it'],
    answer: 'Block access and contact your bank',
  },
  {
    question: 'Which website address is generally safer?',
    options: ['A random shortened link', 'A misspelled bank URL', 'The official bank website', 'An unknown pop-up link'],
    answer: 'The official bank website',
  },
  {
    question: 'What is identity theft?',
    options: ['Using someone’s personal information without permission', 'Creating a new email', 'Changing a password', 'Installing an update'],
    answer: 'Using someone’s personal information without permission',
  },
  {
    question: 'What should you do with an unknown email attachment?',
    options: ['Open it immediately', 'Download everything', 'Check the sender before opening', 'Forward it to friends'],
    answer: 'Check the sender before opening',
  },
  {
    question: 'Why are software updates important?',
    options: ['They remove all passwords', 'They can fix security weaknesses', 'They expose personal data', 'They disable antivirus'],
    answer: 'They can fix security weaknesses',
  },
  {
    question: 'What should you do if you suspect an online payment scam in India?',
    options: ['Ignore it', 'Report it through 1930 or cybercrime.gov.in', 'Pay the scammer again', 'Delete all evidence'],
    answer: 'Report it through 1930 or cybercrime.gov.in',
  },
  {
    question: 'Which is a safe practice when using public Wi-Fi?',
    options: ['Access sensitive accounts without protection', 'Share banking details', 'Avoid sensitive transactions on unsecured networks', 'Disable all security'],
    answer: 'Avoid sensitive transactions on unsecured networks',
  },
  {
    question: 'What is the purpose of antivirus software?',
    options: ['To create passwords', 'To detect and help remove malicious software', 'To increase screen brightness', 'To send emails'],
    answer: 'To detect and help remove malicious software',
  },
  {
    question: 'What should you do if a stranger offers a prize but asks for a payment first?',
    options: ['Pay immediately', 'Share your bank details', 'Treat it as suspicious and verify it', 'Send your OTP'],
    answer: 'Treat it as suspicious and verify it',
  },
  {
    question: 'Why should you avoid using the same password on every website?',
    options: ['It is difficult to remember', 'One compromised account could put others at risk', 'It slows down the internet', 'It blocks software updates'],
    answer: 'One compromised account could put others at risk',
  },
]


  
 // Fetch scan history for the logged-in user
const fetchScanHistory = useCallback(async () => {
  if (!authToken) return

  try {
    const response = await fetch('https://cybershield-ai-a1qx.onrender.com/api/scans', {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    })

    if (!response.ok) {
      throw new Error('Unable to fetch scan history.')
    }

    const data = await response.json()
    setScans(data.scans || [])
    setHistoryError('')
  } catch (err) {
    console.error(err.message)
    setHistoryError(err.message)
  }
}, [authToken])

useEffect(() => {
  if (currentUser && authToken) {
    fetchScanHistory()
  }
}, [currentUser, authToken, fetchScanHistory])

  // Screenshot upload
  const handleScreenshot = (e) => {
    const file = e.target.files[0]

    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please upload a JPG, PNG, or WEBP image.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB.')
      return
    }

    const reader = new FileReader()

    reader.onloadend = () => {
      setScreenshot(reader.result)
      setScreenshotPreview(reader.result)
      setResult(null)
      setError('')
    }

    reader.readAsDataURL(file)
  }

  // Analyze message or screenshot
  const analyzeMessage = async () => {
    if (!message.trim() && !screenshot) return

    setLoading(true)
    setResult(null)
    setError('')
    setSelectedScan(null)

    try {
      const response = await fetch('https://cybershield-ai-a1qx.onrender.com/api/analyze', {
        method: 'POST',
        headers: {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${authToken}`,
},
        body: JSON.stringify({ message, screenshot }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Unable to analyze the message.')
      }

      setResult(data)
      await fetchScanHistory()
    } catch (err) {
      setError(err.message || 'Unable to connect to the backend.')
    } finally {
      setLoading(false)
    }
  }

  // Fetch individual scan
  const fetchScanDetails = async (scanId) => {
    setScanLoading(true)
    setSelectedScan(null)
    setHistoryError('')

   try {
  const response = await fetch(
    `https://cybershield-ai-a1qx.onrender.com/api/scans/${scanId}`,
    {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    }
  )

  if (!response.ok) {
    throw new Error('Unable to fetch scan details.')
  }

  const data = await response.json()
  setSelectedScan(data)
} catch (err) {
      setHistoryError(err.message)
    } finally {
      setScanLoading(false)
    }
  }

  // Delete scan
  const deleteScan = async (scanId) => {
    if (!window.confirm('Are you sure you want to delete this scan?')) {
      return
    }

    try {
      const response = await fetch(
 `https://cybershield-ai-a1qx.onrender.com/api/scans/${scanId}`,
  {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  }
)

      if (!response.ok) {
        throw new Error('Unable to delete scan.')
      }

      setSelectedScan(null)
      await fetchScanHistory()
      alert('Scan deleted successfully!')
    } catch (err) {
      setHistoryError(err.message)
    }
  }

  const getRiskClass = (riskLevel) => {
    if (riskLevel?.toLowerCase() === 'high') return 'high'
    if (riskLevel?.toLowerCase() === 'medium') return 'medium'
    return 'low'
  }

  const formatDate = (date) => new Date(date).toLocaleString()

  const threatsDetected = scans.filter(
    (scan) => scan.riskLevel?.toLowerCase() === 'high'
  ).length

  const filteredScans = scans.filter((scan) => {
    const search = searchTerm.toLowerCase()

    const matchesSearch =
      scan.explanation?.toLowerCase().includes(search) ||
      scan.riskLevel?.toLowerCase().includes(search) ||
      new Date(scan.createdAt).toLocaleDateString().includes(search)

    const matchesRisk =
      riskFilter === 'All' || scan.riskLevel === riskFilter

    return matchesSearch && matchesRisk
  })

  // Quiz score
  const quizScore = quizQuestions.filter(
  (question, index) => answers[index] === question.answer
).length

  
const resetQuiz = () => {
  let availableQuestions = questions
    .map((_, index) => index)
    .filter(index => !usedQuestionIndices.includes(index))

  // Start a fresh cycle when fewer than 5 questions remain.
  if (availableQuestions.length < 5) {
    availableQuestions = questions.map((_, index) => index)
    setUsedQuestionIndices([])
  }

  const shuffled = [...availableQuestions].sort(
    () => Math.random() - 0.5
  )

  const selectedIndices = shuffled.slice(0, 5)

  setQuizQuestions(
    selectedIndices.map(index => questions[index])
  )

  setUsedQuestionIndices(prev =>
    availableQuestions.length < 5
      ? selectedIndices
      : [...prev, ...selectedIndices]
  )

  setAnswers({})
  setQuizSubmitted(false)
}
useEffect(() => {
  resetQuiz()
}, [])
  const learningProgress = Math.round(
  (completedLessons.length / lessons.length) * 100
)

const cyberSafetyScore =
  quizScores.length > 0
    ? Math.round(
        quizScores.reduce((total, score) => total + score, 0) /
(quizScores.length * 5) * 100
      )
    : 0

    if (authChecking) {
  return <div style={{ padding: '40px' }}>Checking login...</div>
}

if (!currentUser || !authToken) {
  return (
    <Auth
      onAuthSuccess={handleAuthSuccess}
      theme={theme}
    />
  )
}
  return (
    <div
      className={`app ${lightMode ? 'light-mode' : ''}`}
      style={{
        '--accent': currentTheme.accent,
        '--background': currentTheme.background,
      }}
    >
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">🛡️</div>
          <div>
            <h2>CyberShield</h2>
            <p>AI SECURITY PLATFORM</p>
          </div>
        </div>

        <p className="nav-label">MAIN MENU</p>

        <nav>
          {['Dashboard', 'Scam Analyzer', 'Learning Center', 'Cyber Quiz'].map(
            (page) => (
              <button
                key={page}
                className={`nav-item ${activePage === page ? 'active' : ''}`}
                onClick={() => {
                  setActivePage(page)
                  setSelectedLesson(null)
                  setSelectedScan(null)
                  setShowHistory(false)
                }}
              >
                {page === 'Dashboard' && '▦ '}
                {page === 'Scam Analyzer' && '⌕ '}
                {page === 'Learning Center' && '▤ '}
                {page === 'Cyber Quiz' && '✦ '}
                {page}
              </button>
            )
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <span>🛡️</span>
            <h3>Stay Protected</h3>
            <p>Stay alert. Stay safe. Stay secure.</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="welcome">WELCOME BACK 👋</p>
            <h1>
              {activePage === 'Dashboard'
                ? 'Security Dashboard'
                : activePage}
            </h1>
          </div>

          <div className="top-actions">
            <div className="theme-picker">
              <span>🎨</span>
              {Object.keys(themes).map((item) => (
                <button
                  key={item}
                  className={`theme-dot ${theme === item ? 'selected' : ''}`}
                  style={{ background: themes[item].accent }}
                  onClick={() => setTheme(item)}
                  title={item}
                />
              ))}
            </div>

           <div className="profile">
  <div className="avatar">
    {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
  </div>

  <div>
    <strong>{currentUser?.name || 'User'}</strong>
    <p>{currentUser?.email || 'Account'}</p>
  </div>

  <button onClick={handleLogout}>
    Logout
  </button>
</div>
          </div>
        </header>

        {/* DASHBOARD */}
        {activePage === 'Dashboard' && (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Cyber Safety Score</span>
                  <span>🛡️</span>
                </div>
                <h2 style={{ color: currentTheme.accent }}>
                  {cyberSafetyScore}<span>/100</span>
                </h2>
                <p className="stat-note">Your safety awareness score</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Messages Analyzed</span>
                  <span>🔍</span>
                </div>
                <h2>{scans.length}</h2>
                <p className="stat-note">Total saved scam checks</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Threats Detected</span>
                  <span>⚠️</span>
                </div>
                <h2>{threatsDetected}</h2>
                <p className="stat-note">High-risk messages detected</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Learning Progress</span>
                  <span>📚</span>
                </div>
                <h2>{learningProgress}%</h2>
                <div className="progress-bar">
                  <div style={{ width: `${learningProgress}%` }} />
                </div>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="content-card">
                <div className="card-heading">
                  <h2>Recent Activity</h2>
                  <button
                    onClick={() => {
                      setActivePage('Scam Analyzer')
                      setShowHistory(true)
                    }}
                  >
                    View All →
                  </button>
                </div>

                {scans.length === 0 ? (
                  <p>{historyError || 'No recent scans available.'}</p>
                ) : (
                  scans.slice(0, 3).map((scan) => (
                    <div
                      className="activity-item"
                      key={scan._id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        setActivePage('Scam Analyzer')
                        setShowHistory(true)
                        fetchScanDetails(scan._id)
                      }}
                    >
                      <div
                        className={`activity-icon ${
                          scan.riskLevel?.toLowerCase() === 'high'
                            ? 'danger'
                            : 'safe'
                        }`}
                      >
                        {scan.riskLevel?.toLowerCase() === 'high' ? '⚠' : '✓'}
                      </div>
                      <div>
                        <strong>{scan.riskLevel} Risk Scan</strong>
                        <p>{formatDate(scan.createdAt)}</p>
                      </div>
                      <span className={`risk ${getRiskClass(scan.riskLevel)}`}>
                        {scan.riskLevel} Risk
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="content-card">
                <div className="card-heading">
                  <h2>Daily Cyber Tip</h2>
                  <span>💡</span>
                </div>
                <div className="tip-content">
                  <div className="tip-icon">🔐</div>
                  <h3>Think Before You Click!</h3>
                  <p>
                    Never click unknown links received through SMS,
                    WhatsApp, or email. Verify the sender before
                    sharing personal information.
                  </p>
                  <button
                    className="learn-btn"
                    onClick={() => setActivePage('Learning Center')}
                  >
                    Learn More →
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {/* SCAM ANALYZER */}
        {activePage === 'Scam Analyzer' && (
          <>
            {!showHistory && (
              <section className="analyzer-section">
                <div className="section-heading">
                  <div>
                    <p className="section-tag">AI POWERED SECURITY</p>
                    <h2>AI Scam Analyzer</h2>
                    <p>Analyze suspicious messages before you trust them.</p>
                  </div>
                  <div className="ai-badge">✦ Gemini AI</div>
                </div>

                <div className="analyzer-box">
                  <label htmlFor="message">
                    Paste a suspicious message here
                  </label>
                  <textarea
                    id="message"
                    placeholder="Example: Your bank account will be blocked today. Click this link to update your KYC immediately..."
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value)
                      setResult(null)
                      setError('')
                    }}
                  />

                  <div style={{ marginTop: '15px' }}>
                    <label htmlFor="screenshot">
                      Or upload a suspicious message screenshot
                    </label>
                    <input
                      id="screenshot"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleScreenshot}
                      style={{ display: 'block', marginTop: '10px' }}
                    />

                    {screenshotPreview && (
                      <div style={{ marginTop: '15px' }}>
                        <img
                          src={screenshotPreview}
                          alt="Uploaded message screenshot"
                          style={{
                            maxWidth: '300px',
                            maxHeight: '300px',
                            borderRadius: '10px',
                          }}
                        />
                        <button
                          onClick={() => {
                            setScreenshot(null)
                            setScreenshotPreview('')
                          }}
                          style={{ display: 'block', marginTop: '10px' }}
                        >
                          Remove Screenshot
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="analyzer-bottom">
                    <p>⚠ Never enter passwords, OTPs, or banking PINs.</p>
                    <button
                      className="analyze-btn"
                      disabled={(!message.trim() && !screenshot) || loading}
                      onClick={analyzeMessage}
                    >
                      {loading ? '⏳ Analyzing...' : '✦ Analyze Message'}
                    </button>
                  </div>
                </div>

                {loading && (
                  <div className="content-card" style={{ marginTop: '20px' }}>
                    <h3>Gemini AI is analyzing your message...</h3>
                    <p>Please wait for the security report.</p>
                  </div>
                )}

                {error && (
                  <div className="content-card" style={{ marginTop: '20px' }}>
                    <h3 style={{ color: '#f87171' }}>Analysis Failed</h3>
                    <p>{error}</p>
                  </div>
                )}

                {result && (
                  <div className="content-card" style={{ marginTop: '20px' }}>
                    <div className="card-heading">
                      <h2>Security Report</h2>
                      <span className={`risk ${getRiskClass(result.riskLevel)}`}>
                        {result.riskLevel} Risk
                      </span>
                    </div>

                    <p style={{ marginTop: '10px', fontSize: '13px' }}>
                      Analysis Source:{' '}
                      <strong>{result.analysisSource || 'Not available'}</strong>
                    </p>

                    <h3 style={{ marginTop: '20px' }}>AI Explanation</h3>
                    <p>{result.explanation}</p>

                    <h3 style={{ marginTop: '20px' }}>🚩 Suspicious Indicators</h3>
                    {result.indicators?.length > 0 ? (
                      <ul>
                        {result.indicators.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>No suspicious indicators were returned.</p>
                    )}

                    <h3 style={{ marginTop: '20px' }}>
                      🛡️ Recommended Safe Actions
                    </h3>
                    {result.safeActions?.length > 0 ? (
                      <ul>
                        {result.safeActions.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>No safe actions were returned.</p>
                    )}

                    <p style={{ marginTop: '20px', fontSize: '12px' }}>
                      AI analysis is an estimate. A Low Risk result does not
                      guarantee that a message is safe.
                    </p>
                  </div>
                )}
              </section>
            )}

            {/* Scan History */}
            <section className="content-card" style={{ marginTop: '25px' }}>
              <div className="card-heading">
                <h2>{selectedScan ? 'Individual Scan Report' : 'Scan History'}</h2>
                <button
                  onClick={() => {
                    setShowHistory(!showHistory)
                    setSelectedScan(null)
                    setHistoryError('')
                  }}
                >
                  {showHistory ? 'Hide History' : 'View History'}
                </button>
              </div>

              {selectedScan ? (
                <>
                  <button onClick={() => setSelectedScan(null)}>
                    ← Back to History
                  </button>
                  <p style={{ marginTop: '15px' }}>
                    <span className={`risk ${getRiskClass(selectedScan.riskLevel)}`}>
                      {selectedScan.riskLevel} Risk
                    </span>
                  </p>
                  <p style={{ marginTop: '10px' }}>
                    Scanned on: {formatDate(selectedScan.createdAt)}
                  </p>
                  <p style={{ marginTop: '10px' }}>
                    Analysis Source: {selectedScan.analysisSource || 'Not available'}
                  </p>
                  <h3 style={{ marginTop: '20px' }}>AI Explanation</h3>
                  <p>{selectedScan.explanation}</p>
                  <h3 style={{ marginTop: '20px' }}>Suspicious Indicators</h3>
                  <ul>
                    {selectedScan.indicators?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                  <h3 style={{ marginTop: '20px' }}>Safe Actions</h3>
                  <ul>
                    {selectedScan.safeActions?.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                  <button
                    style={{ marginTop: '20px' }}
                    onClick={() => deleteScan(selectedScan._id)}
                  >
                    🗑 Delete Scan
                  </button>
                </>
              ) : (
                <>
                  {showHistory && (
                    <>
                      <div style={{ display: 'flex', gap: '12px', margin: '20px 0', flexWrap: 'wrap' }}>
                        <input
                          placeholder="Search scans..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          style={{ flex: 1, minWidth: '180px', padding: '12px' }}
                        />
                        <select
                          value={riskFilter}
                          onChange={(e) => setRiskFilter(e.target.value)}
                          style={{ padding: '12px' }}
                        >
                          <option value="All">All Risks</option>
                          <option value="High">High Risk</option>
                          <option value="Medium">Medium Risk</option>
                          <option value="Low">Low Risk</option>
                        </select>
                        <button onClick={fetchScanHistory}>↻ Refresh</button>
                      </div>

                      {historyError ? (
                        <p>{historyError}</p>
                      ) : scanLoading ? (
                        <p>Loading scan details...</p>
                      ) : filteredScans.length === 0 ? (
                        <p>No matching scans found.</p>
                      ) : (
                        filteredScans.map((scan) => (
                          <div
                            className="activity-item"
                            key={scan._id}
                            style={{ cursor: 'pointer', padding: '18px 0' }}
                            onClick={() => fetchScanDetails(scan._id)}
                          >
                            <div>
                              <span className={`risk ${getRiskClass(scan.riskLevel)}`}>
                                {scan.riskLevel} Risk
                              </span>
                              <p style={{ marginTop: '10px' }}>
                                {scan.explanation}
                              </p>
                              <p style={{ fontSize: '12px', marginTop: '8px' }}>
                                {formatDate(scan.createdAt)}
                              </p>
                              <strong style={{ color: 'var(--accent)' }}>
                                View Full Report →
                              </strong>
                            </div>
                          </div>
                        ))
                      )}
                    </>
                  )}
                </>
              )}
            </section>
          </>
        )}

        {/* LEARNING CENTER */}
        {activePage === 'Learning Center' && (
          <section>
            <div className="section-heading">
              <div>
                <p className="section-tag">CYBERSECURITY EDUCATION</p>
                <h2>Learning Center</h2>
                <p>Learn simple ways to identify and prevent online scams.</p>
              </div>
              <span>📚</span>
            </div>

            {selectedLesson ? (
              <div className="content-card">
                <button onClick={() => setSelectedLesson(null)}>
                  ← Back to Lessons
                </button>

                <h2 style={{ marginTop: '20px' }}>
                  {selectedLesson.icon} {selectedLesson.title}
                </h2>
                <p style={{ marginTop: '12px' }}>
                  {selectedLesson.description}
                </p>

                <h3 style={{ marginTop: '25px' }}>What You Should Know</h3>
                <ul style={{ marginTop: '15px', paddingLeft: '22px' }}>
                  {selectedLesson.points.map((point, index) => (
                    <li key={index} style={{ marginBottom: '12px' }}>
                      {point}
                    </li>
                  ))}
                </ul>

                <button
  className="learn-btn"
  style={{ marginTop: '20px' }}
  disabled={completedLessons.includes(selectedLesson.title)}
  onClick={() => {
  const updatedLessons = [
    ...completedLessons,
    selectedLesson.title,
  ]

  setCompletedLessons(updatedLessons)
}}
>
  {completedLessons.includes(selectedLesson.title)
    ? '✓ Lesson Completed'
    : 'Mark as Completed'}
</button>
              </div>
            ) : (
              <div className="stats-grid">
                {lessons.map((lesson, index) => (
                  <div className="content-card" key={index}>
                    <div style={{ fontSize: '30px' }}>{lesson.icon}</div>
                    <h3 style={{ marginTop: '15px' }}>{lesson.title}</h3>
                    {completedLessons.includes(lesson.title) && (
  <p style={{ color: '#22c55e', marginTop: '8px' }}>
    ✓ Completed
  </p>
)}
                    <p style={{ marginTop: '10px' }}>{lesson.description}</p>
                    <button
                      className="learn-btn"
                      style={{ marginTop: '18px' }}
                      onClick={() => setSelectedLesson(lesson)}
                    >
                      Start Learning →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* CYBER QUIZ */}
        {activePage === 'Cyber Quiz' && (
          <section>
            <div className="section-heading">
              <div>
                <p className="section-tag">TEST YOUR KNOWLEDGE</p>
                <h2>Cyber Safety Quiz</h2>
                <p>Answer these questions to test your cybersecurity awareness.</p>
              </div>
              <span>🧠</span>
            </div>

            <div className="content-card">
              {quizSubmitted ? (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <div style={{ fontSize: '45px' }}>🏆</div>
                  <h2 style={{ marginTop: '15px' }}>Quiz Completed!</h2>
                  <h1 style={{ marginTop: '15px', color: 'var(--accent)' }}>
                    {quizScore} / {quizQuestions.length}
                  </h1>
                  <p style={{ marginTop: '10px' }}>
                    {quizScore === quizQuestions.length
                      ? 'Excellent! You answered every question correctly.'
                      : 'Good effort! Review the Learning Center and try again.'}
                  </p>
                  <button
                    className="learn-btn"
                    style={{ marginTop: '20px' }}
                    onClick={resetQuiz}
                  >
                    Try Again
                  </button>
                </div>
              ) : (
                <>
                  <div className="card-heading">
                    <h2>Cyber Safety Questions</h2>
                    <span>{Object.keys(answers).length}/{quizQuestions.length} Answered</span>
                  </div>

                  {quizQuestions.map((question, index) => (
                    <div key={index} style={{ marginTop: '25px' }}>
                      <h3>{index + 1}. {question.question}</h3>
                      <div style={{ display: 'grid', gap: '10px', marginTop: '15px' }}>
                        {question.options.map((option) => (
                          <label
                            key={option}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              padding: '12px',
                              border: '1px solid #88888855',
                              borderRadius: '8px',
                              cursor: 'pointer',
                            }}
                          >
                            <input
                              type="radio"
                              name={`question-${index}`}
                              value={option}
                              checked={answers[index] === option}
                              onChange={() =>
                                setAnswers({ ...answers, [index]: option })
                              }
                            />
                            {option}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}

                  <button
                    className="analyze-btn"
                    style={{ marginTop: '25px' }}
                    disabled={Object.keys(answers).length !== quizQuestions.length}
                   onClick={() => {
  const updatedScores = [...quizScores, quizScore]
  setQuizScores(updatedScores)
  setQuizSubmitted(true)
}}
                  >
                    Submit Quiz
                  </button>
                </>
              )}
            </div>
          </section>
        )}

        <footer>
          <p>CyberShield AI © 2026</p>
          <p>Stay Safe. Stay Smart. Stay Protected. 🛡️</p>
        </footer>
      </main>
    </div>
  )
}

export default App
