import React from 'react'
import Navbar from './Navbar'
import Footer from './Footer'
import { Link } from 'react-router-dom'
import './LandingPage.css'
import studyIllustration from './boy-learning-math-in-online-class-illustration-concept-on-white-background-vector-removebg-preview.png'
import Squares from './Squares'

function LandingPage() {
    return (
        <div className="App">
            <Navbar />
            
            {/* Hero Section with Animated Background */}
            <section className="hero">
                <div className="hero-background">
                    <Squares 
                        speed={0.5} 
                        squareSize={30}
                        direction='diagonal'
                        borderColor='rgba(124, 58, 237, 0.1)'
                        hoverFillColor='rgba(124, 58, 237, 0.2)'
                    />
                </div>
                
                <div className="hero-content">
                    <h1 className="hero-title">Go beyond the limitations of e-Learning</h1>
                    <p className="hero-subtitle">Study Genie transforms your study materials into interactive learning experiences. Upload your notes, textbooks, and presentations, and watch as AI creates personalized summaries, quizzes, and flashcards.</p>
                    <div className="hero-buttons">
                      <button className="cta-button primary large">Start Learning Today</button>
                      <button className="cta-button secondary">Watch Demo</button>
                    </div>
                </div>
                <div className="hero-image">
                    <img 
                        src={studyIllustration} 
                        alt="Student learning math in online class" 
                        className="hero-illustration"
                    />
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="features">
                <div className="container">
                    <h2 className="section-title">Powerful Study Tools</h2>
                    
                    {/* First Row - Main Features */}
                    <div className="features-grid">
                        <div className="feature-card">
                            <div className="feature-icon">📚</div>
                            <h3>AI-Powered Summaries</h3>
                            <p>Transform lengthy textbooks and articles into concise, easy-to-understand summaries that highlight key concepts and important information.</p>
                            <ul className="feature-list">
                                <li>• Intelligent content extraction</li>
                                <li>• Key concept identification</li>
                                <li>• Multiple summary lengths</li>
                                <li>• Export to various formats</li>
                            </ul>
                            <Link to="/summaries" className="feature-link">Try Summaries →</Link>
                        </div>
                        
                        <div className="feature-card">
                            <div className="feature-icon">❓</div>
                            <h3>Quiz Generator</h3>
                            <p>Automatically generate personalized quizzes based on your study materials, with adaptive difficulty and comprehensive coverage.</p>
                            <ul className="feature-list">
                                <li>• Multiple question types</li>
                                <li>• Adaptive difficulty</li>
                                <li>• Performance tracking</li>
                                <li>• Detailed explanations</li>
                            </ul>
                            <Link to="/quiz" className="feature-link">Try Quiz Generator →</Link>
                        </div>
                        
                        <div className="feature-card">
                            <div className="feature-icon">📝</div>
                            <h3>Flashcard Generator</h3>
                            <p>Create interactive flashcards from your study materials and master concepts through spaced repetition learning.</p>
                            <ul className="feature-list">
                                <li>• Smart content extraction</li>
                                <li>• Spaced repetition</li>
                                <li>• Study anywhere</li>
                                <li>• Progress tracking</li>
                            </ul>
                            <Link to="/flashcards" className="feature-link">Try Flashcards →</Link>
                        </div>
                    </div>

                    {/* Second Row - Additional Features */}
                    <div className="features-grid-second">
                        <div className="feature-card">
                            <div className="feature-icon">🧠</div>
                            <h3>Mindmap Generation</h3>
                            <p>Automatically create visual mindmaps from your study materials, helping you understand complex relationships and concepts.</p>
                            <ul className="feature-list">
                                <li>• AI-generated connections</li>
                                <li>• Interactive visual maps</li>
                                <li>• Customizable layouts</li>
                                <li>• Export to image/PDF</li>
                            </ul>
                            <Link to="/mindmapping" className="feature-link">Try Mindmaps →</Link>
                        </div>

                        <div className="feature-card">
                            <div className="feature-icon">🏆</div>
                            <h3>Study Contests</h3>
                            <p>Compete with friends and classmates in fun study challenges, leaderboards, and achievement systems to stay motivated.</p>
                            <ul className="feature-list">
                                <li>• Real-time competitions</li>
                                <li>• Achievement badges</li>
                                <li>• Leaderboard rankings</li>
                                <li>• Team challenges</li>
                            </ul>
                            <Link to="/contests" className="feature-link">Try Contests →</Link>
                        </div>

                        <div className="feature-card">
                            <div className="feature-icon">📊</div>
                            <h3>PPT Questioning</h3>
                            <p>Generate intelligent questions from your PowerPoint presentations to test understanding and reinforce key concepts.</p>
                            <ul className="feature-list">
                                <li>• Slide-based questions</li>
                                <li>• Concept reinforcement</li>
                                <li>• Presentation review</li>
                                <li>• Interactive learning</li>
                            </ul>
                            <Link to="/ppt-questions" className="feature-link">Try PPT Questions →</Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="how-it-works">
                <div className="container">
                    <h2 className="section-title">How Study Genie Works</h2>
                    <div className="steps-grid">
                        <div className="step">
                            <div className="step-number">1</div>
                            <h3>Upload Your Content</h3>
                            <p>Upload your notes, textbooks, or any study material in various formats.</p>
                        </div>
                        <div className="step">
                            <div className="step-number">2</div>
                            <h3>AI Processing</h3>
                            <p>Our AI analyzes your content and identifies key concepts and important information.</p>
                        </div>
                        <div className="step">
                            <div className="step-number">3</div>
                            <h3>Generate Tools</h3>
                            <p>Create summaries, quizzes, and flashcards tailored to your specific content.</p>
                        </div>
                        <div className="step">
                            <div className="step-number">4</div>
                            <h3>Study & Improve</h3>
                            <p>Use the generated tools to study effectively and track your progress.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="pricing">
                <div className="container">
                    <h2 className="section-title">Choose Your Plan</h2>
                    <div className="pricing-grid">
                        <div className="pricing-card">
                            <h3>Free</h3>
                            <div className="price">$0<span>/month</span></div>
                            <ul className="pricing-features">
                                <li>✓ 5 summaries per month</li>
                                <li>✓ 3 quizzes per month</li>
                                <li>✓ Basic flashcards</li>
                                <li>✓ Community support</li>
                            </ul>
                            <button className="pricing-btn">Get Started Free</button>
                        </div>
                        <div className="pricing-card featured">
                            <div className="featured-badge">Most Popular</div>
                            <h3>Student Pro</h3>
                            <div className="price">$9.99<span>/month</span></div>
                            <ul className="pricing-features">
                                <li>✓ Unlimited summaries</li>
                                <li>✓ Unlimited quizzes</li>
                                <li>✓ Advanced flashcards</li>
                                <li>✓ Progress analytics</li>
                                <li>✓ Priority support</li>
                            </ul>
                            <button className="pricing-btn featured">Start Free Trial</button>
                        </div>
                        <div className="pricing-card">
                            <h3>Team</h3>
                            <div className="price">$19.99<span>/month</span></div>
                            <ul className="pricing-features">
                                <li>✓ Everything in Pro</li>
                                <li>✓ Team collaboration</li>
                                <li>✓ Advanced analytics</li>
                                <li>✓ Custom branding</li>
                                <li>✓ Dedicated support</li>
                            </ul>
                            <button className="pricing-btn">Contact Sales</button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials Section */}
            <section className="testimonials">
                <div className="container">
                    <h2 className="section-title">What Students Say About Study Genie</h2>
                    <div className="testimonials-grid">
                        <div className="testimonial-card">
                            <div className="testimonial-content">
                                <p>"Study Genie has completely transformed how I study. The AI-generated summaries are spot-on and the quizzes help me retain information much better."</p>
                            </div>
                            <div className="testimonial-author">
                                <div className="author-avatar">👨‍🎓</div>
                                <div className="author-info">
                                    <h4>Alex Chen</h4>
                                    <p>Medical Student</p>
                                </div>
                            </div>
                        </div>
                        
                        <div className="testimonial-card">
                            <div className="testimonial-content">
                                <p>"I love how Study Genie creates flashcards from my notes. It's like having a personal tutor who knows exactly what I need to focus on."</p>
                            </div>
                            <div className="testimonial-author">
                                <div className="author-avatar">👩‍🎓</div>
                                <div className="author-info">
                                    <h4>Sarah Johnson</h4>
                                    <p>Engineering Student</p>
                                </div>
                            </div>
                        </div>
                        
                        <div className="testimonial-card">
                            <div className="testimonial-content">
                                <p>"The mindmap feature is incredible! It helps me visualize complex concepts and see connections I never noticed before."</p>
                            </div>
                            <div className="testimonial-author">
                                <div className="author-avatar">👨‍🎓</div>
                                <div className="author-info">
                                    <h4>Marcus Rodriguez</h4>
                                    <p>Psychology Student</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-content">
                        <h2>Ready to Transform Your Learning?</h2>
                        <p>Join thousands of students who are already using Study Genie to ace their exams and master their subjects.</p>
                        <div className="cta-buttons">
                            <button className="cta-button primary large">Get Started Free</button>
                            <button className="cta-button secondary">Learn More</button>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    )
}

export default LandingPage
