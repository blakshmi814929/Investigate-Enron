
import { useEffect, useMemo, useState } from 'react'
import { getInvestigations } from '../services/api'
import '../App.css'

function getEntities(namedEntities) {
  if (!namedEntities) return []

  if (Array.isArray(namedEntities)) {
    return namedEntities.map((item) =>
      typeof item === 'string'
        ? { category: 'Entity', value: item }
        : item
    )
  }

  if (typeof namedEntities === 'object') {
    return Object.entries(namedEntities).flatMap(([category, values]) => {
      if (!Array.isArray(values)) return []

      return values.map((value) => ({
        category,
        value: String(value),
      }))
    })
  }

  return []
}

function getKeywords(keywords) {
  if (Array.isArray(keywords)) return keywords
  if (typeof keywords === 'string') return [keywords]
  return []
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString()
}

function NLPInsights() {
  const [insights, setInsights] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [search, setSearch] = useState('')
  const [activeTopic, setActiveTopic] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadInsights() {
      try {
        setLoading(true)
        setError('')

        const result = await getInvestigations()

        if (result.status !== 'success') {
          throw new Error(result.message || 'Unable to load NLP results.')
        }

        const records = result.data?.nlp_insights

        if (!Array.isArray(records)) {
          throw new Error('NLP results were not found in the backend response.')
        }

        if (active) {
          setInsights(records)
          setSelectedId(records.length > 0 ? 0 : null)
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load NLP results.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadInsights()

    return () => {
      active = false
    }
  }, [])

  const topicCounts = useMemo(() => {
    const counts = {}

    insights.forEach((item) => {
      const topic = item.detected_topic || 'Unclassified'
      counts[topic] = (counts[topic] || 0) + 1
    })

    return Object.entries(counts).map(([name, count]) => ({
      name,
      count,
    }))
  }, [insights])

  const keywordCount = useMemo(() => {
    const keywords = new Set()

    insights.forEach((item) => {
      getKeywords(item.extracted_keywords).forEach((word) => {
        keywords.add(String(word).toLowerCase())
      })
    })

    return keywords.size
  }, [insights])

  const entityCount = useMemo(() => {
    const entities = new Set()

    insights.forEach((item) => {
      getEntities(item.named_entities).forEach((entity) => {
        entities.add(
          `${entity.category}:${entity.value}`.toLowerCase()
        )
      })
    })

    return entities.size
  }, [insights])

  const filteredInsights = useMemo(() => {
    const text = search.toLowerCase()

    return insights
      .map((item, index) => ({ ...item, _recordIndex: index }))
      .filter((item) => {
        const keywords = getKeywords(item.extracted_keywords)
        const entities = getEntities(item.named_entities)

        const searchableText = [
          item.subject,
          item.sender,
          item.recipient,
          item.detected_topic,
          item.risk_level,
          item.summary,
          item.investigation_reason,
          ...keywords,
          ...entities.map((entity) => entity.value),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        const matchesSearch = searchableText.includes(text)

        const matchesTopic =
          activeTopic === 'All' ||
          (item.detected_topic || 'Unclassified') === activeTopic

        return matchesSearch && matchesTopic
      })
  }, [insights, search, activeTopic])

  const selected = insights[selectedId] || null

  return (
    <div className="nlp-page">
      <div className="nlp-welcome">
        <div>
          <h2>NLP Email Intelligence</h2>
          <p>
            Explore keywords, named entities and topics extracted
            from email text.
          </p>
        </div>
        <span className="nlp-demo-label">MACHINE LEARNING INTELLIGENCE</span>
      </div>

      <div className="nlp-stats">
        <div className="nlp-stat-card">
          <span>Emails Analysed</span>
          <h2>{loading ? '—' : formatNumber(insights.length)}</h2>
          <small>Actual NLP records received</small>
        </div>

        <div className="nlp-stat-card">
          <span>Keywords Extracted</span>
          <h2>{loading ? '—' : formatNumber(keywordCount)}</h2>
          <small>Unique extracted keywords</small>
        </div>

        <div className="nlp-stat-card">
          <span>Named Entities</span>
          <h2>{loading ? '—' : formatNumber(entityCount)}</h2>
          <small>Unique detected entities</small>
        </div>

        <div className="nlp-stat-card">
          <span>Topics Identified</span>
          <h2>{loading ? '—' : formatNumber(topicCounts.length)}</h2>
          <small>Topics in returned NLP records</small>
        </div>
      </div>

      {loading && (
        <div className="nlp-panel">
          <p>Loading actual NLP results...</p>
        </div>
      )}

      {!loading && error && (
        <div className="nlp-panel">
          <h3>Unable to load NLP results</h3>
          <p>{error}</p>
          <p>
            Check backend connectivity. The actual NLP results
            will appear when the API is accessible.
          </p>
        </div>
      )}

      {!loading && !error && insights.length === 0 && (
        <div className="nlp-panel">
          <h3>No NLP records available</h3>
          <p>The backend returned no NLP records.</p>
        </div>
      )}

      {!loading && !error && insights.length > 0 && (
        <>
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
                      key={item._recordIndex}
                      className={`nlp-record ${
                        selectedId === item._recordIndex ? 'selected' : ''
                      }`}
                      onClick={() => setSelectedId(item._recordIndex)}
                    >
                      <div className="nlp-record-top">
                        <strong>
                          {item.subject || 'Subject unavailable'}
                        </strong>
                        <span>
                          {item.detected_topic || 'Unclassified'}
                        </span>
                      </div>

                      <p>{item.sender || 'Sender unavailable'}</p>

                      <div className="nlp-mini-keywords">
                        {getKeywords(item.extracted_keywords)
                          .slice(0, 3)
                          .map((word, index) => (
                            <span key={`${word}-${index}`}>{word}</span>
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
              {selected ? (
                <>
                  <div className="nlp-analysis-heading">
                    <div>
                      <span className="nlp-overline">TEXT ANALYSIS</span>
                      <h3>{selected.subject || 'Subject unavailable'}</h3>
                    </div>

                    <span className="nlp-topic-badge">
                      {selected.detected_topic || 'Unclassified'}
                    </span>
                  </div>

                  <div className="nlp-analysis-block">
                    <h4>✧ Extracted Keywords</h4>
                    <div className="nlp-keyword-cloud">
                      {getKeywords(selected.extracted_keywords).length > 0
                        ? getKeywords(selected.extracted_keywords).map(
                            (word, index) => (
                              <span key={`${word}-${index}`}>{word}</span>
                            )
                          )
                        : <p>No keywords available.</p>}
                    </div>
                  </div>

                  <div className="nlp-analysis-block">
                    <h4>◎ Named Entities</h4>
                    <div className="nlp-entity-list">
                      {getEntities(selected.named_entities).length > 0
                        ? getEntities(selected.named_entities).map(
                            (entity, index) => (
                              <div
                                key={`${entity.category}-${entity.value}-${index}`}
                                className="nlp-entity"
                              >
                                <span>{entity.value}</span>
                                <small>{entity.category}</small>
                              </div>
                            )
                          )
                        : <p>No named entities available.</p>}
                    </div>
                  </div>

                  <div className="nlp-analysis-block">
                    <h4>▤ Email Excerpt</h4>
                    <div className="nlp-excerpt">
                      {selected.relevant_excerpt || 'No excerpt available.'}
                    </div>
                  </div>

                  <div className="nlp-analysis-block">
                    <h4>✦ NLP Summary</h4>
                    <p className="nlp-explanation">
                      {selected.summary || 'No summary available.'}
                    </p>
                  </div>

                  <div className="nlp-analysis-block">
                    <h4>Investigation Reason</h4>
                    <p className="nlp-explanation">
                      {selected.investigation_reason ||
                        'No investigation reason available.'}
                    </p>
                  </div>

                  <div className="nlp-analysis-block">
                    <h4>Model Assessment</h4>
                    <p>
                      **Risk Level:** {selected.risk_level || 'Not provided'}
                    </p>
                    <p>
                      **Relevance Score:** {
                        selected.relevance_score ?? 'Not provided'
                      }
                    </p>
                  </div>

                  <div className="nlp-source">
                    <span>Sender</span>
                    <strong>{selected.sender || 'Not available'}</strong>
                    <span>Recipient</span>
                    <strong>{selected.recipient || 'Not available'}</strong>
                    <span>Date</span>
                    <strong>{selected.date || 'Not available'}</strong>
                  </div>
                </>
              ) : (
                <p>Select a record to inspect its analysis.</p>
              )}
            </section>
          </div>

          <section className="nlp-panel nlp-topics-panel">
            <div className="nlp-panel-heading">
              <div>
                <h3>Topic Overview</h3>
                <p>
                  Distribution of topics in the actual NLP records.
                </p>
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
                      style={{
                        width: `${
                          (topic.count /
                            Math.max(...topicCounts.map((item) => item.count), 1)) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <p className="nlp-disclaimer">
        NLP results are provided by the backend analysis.
        Risk levels and relevance scores are model outputs and
        should be reviewed by a human investigator.
      </p>
    </div>
  )
}

export default NLPInsights
