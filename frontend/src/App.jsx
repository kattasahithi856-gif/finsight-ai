
import { useState } from 'react'

import Overview from './pages/Overview'
import Analytics from './pages/Analytics'
import Inventory from './pages/Inventory'
import Forecast from './pages/Forecast'
import PurchasePlanner from './pages/PurchasePlanner'
import Suppliers from './pages/Suppliers'
import AIAdvisor from './pages/AIAdvisor'

import './App.css'

const navigation = [
  ['▦', 'Overview'],
  ['▥', 'Analytics'],
  ['▣', 'Inventory'],
  ['↗', 'Demand Forecast'],
  ['🛒', 'Purchase Planner'],
  ['⇄', 'Suppliers'],
  ['✧', 'AI Advisor'],
]

function App() {
  const [activePage, setActivePage] = useState('Overview')

  const pages = {
    Overview: <Overview />,
    Analytics: <Analytics />,
    Inventory: <Inventory />,
    'Demand Forecast': <Forecast />,
    'Purchase Planner': <PurchasePlanner />,
    Suppliers: <Suppliers />,
    'AI Advisor': <AIAdvisor />,
  }

  return (
    <div className="app-layout">

      {/* Sidebar */}

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">F</div>

          <div>
            <h2>
              Finsight<span>AI</span>
            </h2>

            <small>BUSINESS INTELLIGENCE</small>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav>
          {navigation.map(([icon, name]) => (
            <button
              key={name}
              className={`nav-item ${
                activePage === name ? 'active' : ''
              }`}
              onClick={() => setActivePage(name)}
            >
              <span className="nav-icon">{icon}</span>
              <span>{name}</span>
            </button>
          ))}
        </nav>

        {/* Sidebar Bottom */}

        <div className="sidebar-bottom">

          <button
            className={`nav-item ${
              activePage === 'Settings' ? 'active' : ''
            }`}
            onClick={() => setActivePage('Settings')}
          >
            <span className="nav-icon">⚙</span>
            <span>Settings</span>
          </button>

          <div className="store-profile">
            <div className="avatar">KS</div>

            <div>
              <strong>Store Admin</strong>
              <small>Business Owner</small>
            </div>
          </div>

        </div>

      </aside>

      {/* Main Content */}

      <main className="main-content">

        {/* Top Header */}

        <header className="topbar">

          <div className="breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>{activePage}</strong>
          </div>

          <div className="top-actions">
            <button className="icon-button">⌕</button>
            <button className="icon-button">♧</button>
            <div className="avatar">KS</div>
          </div>

        </header>

        {/* Page Rendering */}

        <section className="page-content">

          {activePage === 'Settings' ? (
            <div className="page-heading">
              <div>
                <p className="eyebrow">
                  FINSIGHT AI WORKSPACE
                </p>

                <h1>Settings</h1>

                <p className="subheading">
                  Workspace settings will be added here.
                </p>
              </div>
            </div>
          ) : (
            pages[activePage]
          )}

        </section>

      </main>

    </div>
  )
}

export default App
