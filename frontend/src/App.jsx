
import { useState } from 'react'
import './App.css'

import Sidebar from './components/Sidebar'
import Header from './components/Header'

import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import EmailInvestigation from './pages/EmailInvestigation'
import AnomalyDetection from './pages/AnomalyDetection'
import NLPInsights from './pages/NLPInsights'
import CommunicationNetwork from './pages/CommunicationNetwork'
import InvestigationFindings from './pages/InvestigationFindings'

function App() {
  const [activePage, setActivePage] = useState('dashboard')

  const pageDetails = {
    dashboard: [
      'Dashboard',
      'Overview of Enron investigation intelligence',
    ],
    employees: [
      'Employee Investigation',
      'Examine employee communication activity',
    ],
    emails: [
      'Email Investigation',
      'Search and examine email communications',
    ],
    anomalies: [
      'Anomaly Detection',
      'Identify unusual communication patterns',
    ],
    nlp: [
      'NLP Email Intelligence',
      'Explore keywords, entities and email topics',
    ],
    network: [
      'Communication Network',
      'Explore employee communication relationships',
    ],
    findings: [
      'Investigation Findings',
      'Review combined investigation evidence',
    ],
  }

  const [title, description] =
    pageDetails[activePage] || pageDetails.dashboard

  return (
    <div className="app-container">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main-content">
        <Header
          title={title}
          description={description}
        />

        <div className="page-content">
          {activePage === 'dashboard' && (
            <Dashboard onNavigate={setActivePage} />
          )}

          {activePage === 'employees' && <Employees />}

          {activePage === 'emails' && <EmailInvestigation />}

          {activePage === 'anomalies' && <AnomalyDetection />}

          {activePage === 'nlp' && <NLPInsights />}

          {activePage === 'network' && <CommunicationNetwork />}

          {activePage === 'findings' && <InvestigationFindings />}
        </div>

        <footer className="app-footer">
          <p>
            INVESTIGATE ENRON | CORPORATE INTELLIGENCE PLATFORM
          </p>
          <span>Frontend Development</span>
        </footer>
      </main>
    </div>
  )
}

export default App
