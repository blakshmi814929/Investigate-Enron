
import { useState } from 'react'

const demoInsights = [
  {
    id: 1,
    subject: 'Quarterly financial discussion',
    sender: 'employee001@enron.com',
    topic: 'Finance',
    keywords: ['financial', 'quarterly', 'report', 'revenue'],
    entities: ['Enron', 'Finance Department'],
    excerpt: 'Discussion regarding the quarterly financial report and revenue review.',
    explanation: 'The illustrative text contains financial and reporting-related terms.',
  },
  {
    id: 2,
    subject: 'Urgent transaction review',
    sender: 'employee003@enron.com',
    topic: 'Transactions',
    keywords: ['urgent', 'transaction', 'review', 'documents'],
    entities: ['Enron', 'Transaction Team'],
    excerpt: 'Please review the transaction details and share the supporting documents.',
    explanation: 'The text contains transaction-related language. More context is required to interpret it.',
  },
  {
    id: 3,
    subject: 'Meeting schedule',
    sender: 'employee005@enron.com',
    topic: 'Internal Communication',
    keywords: ['meeting', 'schedule', 'department'],
    entities: ['Department Team'],
    excerpt: 'Sharing the schedule for the upcoming department meeting.',
    explanation: 'The illustrative text relates to routine internal communication.',
  },
  {
    id: 4,
    subject: 'External document discussion',
    sender: 'employee002@enron.com',
    topic: 'External Communication',
    keywords: ['external', 'document', 'discussion'],
    entities: ['External Contact'],
    excerpt: 'Please find the document for discussion and let us know if more information is needed.',
    explanation: 'The text mentions an external contact and document exchange.',
  },
]

const topicCounts = [
  { name: 'Finance', count: 24 },
  { name: 'Transactions', count: 18 },
  { name: 'Internal Communication', count: 32 },
  { name: 'External Communication', count: 14 },
]

function NLPInsights() {
  const [selected, setSelected] = useState(demoInsights[0])
  const [search, setSearch] = useState('')
  const [activeTopic, setActiveTopic] = useState('All')

  const filteredInsights = demoInsights.filter((item) => {
    const text = search.toLowerCase()

    const matchesSearch =
      item.subject.toLowerCase().includes(text) ||
      item.sender.toLowerCase().includes(text) ||
      item.keywords.some((word) => word.toLowerCase().includes(text)) ||
      item.entities.some((entity) => entity.toLowerCase().includes(text))

    const matchesTopic =
      activeTopic === 'All' || item.topic === activeTopic

    return matchesSearch && matchesTopic
  })

  return (
    <div className="nlp-page">
      <div className="nlp-welcome">
        <div>
          <h2>NLP Email Intelligence</h2>
          <p>Explore keywords, named entities and topics extracted from email text.</p>
        </div>
        <span className="nlp-demo-label">DEMO ANALYSIS</span>
      </div>

      <div className="nlp-stats">
        <div className="nlp-stat-card">
          <span>Emails Analysed</span>
          <h2>—</h2>
          <small>Awaiting backend results</small>
        </div>
        <div className="nlp-stat-card">
          <span>Keywords Extracted</span>
          <h2>—</h2>
          <small>Awaiting NLP processing</small>
        </div>
        <div className="nlp-stat-card">
          <span>Named Entities</span>
          <h2>—</h2>
          <small>Awaiting NLP processing</small>
        </div>
        <div className="nlp-stat-card">
          <span>Topics Identified</span>
          <h2>{topicCounts.length}</h2>
          <small>Illustrative topic categories</small>
        </div>
      </div>

      <div className="nlp-content-grid">
        <section className="nlp-panel">
          <div className="nlp-panel-heading">
            <div>
              <h3>Email Intelligence Records</h3>
              <p>Select an email to inspect its text analysis.</p>
            </div>
          </div>

          <div className="nlp-search">
            <span>⌕</span>
            <input
              placeholder="Search email, keyword or entity..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="nlp-topic-filters">
            <button
              className={activeTopic === 'All' ? 'active' : ''}
              onClick={() => setActiveTopic('All')}
            >
              All
            </button>
            {topicCounts.map((topic) => (
              <button
                key={topic.name}
                className={activeTopic === topic.name ? 'active' : ''}
                onClick={() => setActiveTopic(topic.name)}
              >
                {topic.name}
              </button>
            ))}
          </div>

          <div className="nlp-records">
            {filteredInsights.length > 0 ? (
              filteredInsights.map((item) => (
                <button
                  key={item.id}
                  className={`nlp-record ${selected.id === item.id ? 'selected' : ''}`}
                  onClick={() => setSelected(item)}
                >
                  <div className="nlp-record-top">
                    <strong>{item.subject}</strong>
                    <span>{item.topic}</span>
                  </div>
                  <p>{item.sender}</p>
                  <div className="nlp-mini-keywords">
                    {item.keywords.slice(0, 3).map((word) => (
                      <span key={word}>{word}</span>
                    ))}
                  </div>
                </button>
              ))
            ) : (
              <div className="nlp-empty">
                <h4>No matching records</h4>
                <p>Try a different search or topic.</p>
              </div>
            )}
          </div>
        </section>

        <section className="nlp-panel nlp-analysis-panel">
          <div className="nlp-analysis-heading">
            <div>
              <span className="nlp-overline">TEXT ANALYSIS</span>
              <h3>{selected.subject}</h3>
            </div>
            <span className="nlp-topic-badge">{selected.topic}</span>
          </div>

          <div className="nlp-analysis-block">
            <h4><span>✧</span> Extracted Keywords</h4>
            <div className="nlp-keyword-cloud">
              {selected.keywords.map((word) => (
                <span key={word}>{word}</span>
              ))}
            </div>
          </div>

          <div className="nlp-analysis-block">
            <h4><span>◎</span> Named Entities</h4>
            <div className="nlp-entity-list">
              {selected.entities.map((entity) => (
                <div key={entity} className="nlp-entity">
                  <span>{entity}</span>
                  <small>Detected entity</small>
                </div>
              ))}
            </div>
          </div>

          <div className="nlp-analysis-block">
            <h4><span>▤</span> Email Excerpt</h4>
            <div className="nlp-excerpt">
              "{selected.excerpt}"
            </div>
          </div>

          <div className="nlp-analysis-block">
            <h4><span>✦</span> NLP Interpretation</h4>
            <p className="nlp-explanation">{selected.explanation}</p>
          </div>

          <div className="nlp-source">
            <span>Sender</span>
            <strong>{selected.sender}</strong>
          </div>
        </section>
      </div>

      <section className="nlp-panel nlp-topics-panel">
        <div className="nlp-panel-heading">
          <div>
            <h3>Topic Overview</h3>
            <p>Illustrative topic counts, not actual dataset measurements.</p>
          </div>
        </div>

        <div className="nlp-topic-bars">
          {topicCounts.map((topic) => (
            <div className="nlp-topic-row" key={topic.name}>
              <div className="nlp-topic-label">
                <span>{topic.name}</span>
                <strong>{topic.count}</strong>
              </div>
              <div className="nlp-bar-track">
                <div
                  className="nlp-bar-fill"
                  style={{ width: `${(topic.count / 32) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="nlp-disclaimer">
        Demonstration analysis only. Keywords, entities and topic labels are
        illustrative. Actual NLP results will be connected to the backend later.
      </p>
    </div>
  )
}

export default NLPInsights
