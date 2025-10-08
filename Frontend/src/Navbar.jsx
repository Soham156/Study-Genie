import React from 'react'
import { Link } from 'react-router-dom'
import './Navbar.css'
import genieLogo from './1690792601_ALADDIN81-removebg-preview.png'

function Navbar() {
  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-logo">
          <Link to="/">
            <img src={genieLogo} alt="Study Genie Logo" className="logo-image" />
            <h2>Study Genie</h2>
          </Link>
        </div>
        
        <ul className="nav-menu">
          <li><Link to="/" className="nav-link">Home</Link></li>
          <li><Link to="/summaries" className="nav-link">Summaries</Link></li>
          <li><Link to="/quiz" className="nav-link">Quiz Generator</Link></li>
          <li><Link to="/flashcards" className="nav-link">Flashcards</Link></li>
          <li><a href="#features" className="nav-link">Features</a></li>
          <li><a href="#pricing" className="nav-link">Pricing</a></li>
        </ul>
        
        <button className="get-started-btn">Get Started</button>
      </div>
    </nav>
  )
}

export default Navbar
