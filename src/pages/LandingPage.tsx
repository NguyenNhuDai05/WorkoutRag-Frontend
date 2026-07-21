
import NavBar from '../components/NavBar';
import { Link } from 'react-router-dom';
import { Target, Dna, Activity, ArrowRight, ArrowDown } from 'lucide-react';
import './LandingPage.css';

export default function LandingPage() {
  return (
    <div className="landing-page">
      <NavBar />

      <main>
        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-background">
            <div className="glow-orb top-right"></div>
            <div className="glow-orb bottom-left"></div>
          </div>
          
          <div className="hero-content animate-fade-in">
            <div className="badge animate-slide-up">
              <span className="badge-dot"></span>
              Introducing WorkoutRag AI 2.0
            </div>
            
            <h1 className="hero-title animate-slide-up" style={{ animationDelay: '0.1s' }}>
              Your Intelligent <br />
              <span className="text-gradient">Fitness Partner</span>
            </h1>
            
            <p className="hero-subtitle animate-slide-up" style={{ animationDelay: '0.2s' }}>
              Stop guessing in the gym. Our AI cross-references thousands of exercise science documents in real-time to generate the perfect workout for your goals.
            </p>
            
            <div className="hero-actions animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <Link to="/generate" className="btn-primary hero-btn">
                Generate My Workout <ArrowRight size={20} />
              </Link>
              <a href="#how-it-works" className="btn-secondary hero-btn">
                How it Works
              </a>
            </div>
          </div>

          <a href="#features" className="scroll-indicator">
            <span className="scroll-text">Discover More</span>
            <ArrowDown size={20} className="scroll-icon" />
          </a>
        </section>

        {/* Features Section */}
        <section id="features" className="features-section">
          <div className="section-header text-center">
            <h2>Smarter Training, Better Results</h2>
            <p className="text-secondary">Everything you need to optimize your physiology.</p>
          </div>
          
          <div className="features-grid">
            <div className="feature-card glass-panel">
              <div className="feature-icon-wrapper text-emerald">
                <Target size={28} />
              </div>
              <h3>Hyper-Personalized</h3>
              <p className="text-secondary">Adapts instantly to your equipment, whether you're at a commercial gym or using what you have at home.</p>
            </div>
            
            <div className="feature-card glass-panel">
              <div className="feature-icon-wrapper text-blue">
                <Dna size={28} />
              </div>
              <h3>Science-Backed</h3>
              <p className="text-secondary">Pulls from peer-reviewed biomechanics data to ensure optimal volume and recovery. No generic templates.</p>
            </div>
            
            <div className="feature-card glass-panel">
              <div className="feature-icon-wrapper text-purple">
                <Activity size={28} />
              </div>
              <h3>Progressive Overload</h3>
              <p className="text-secondary">Log your workouts, and the AI automatically suggests weight and rep increases for your next session.</p>
            </div>
          </div>
        </section>

        {/* RAG Section */}
        <section id="how-it-works" className="rag-section">
          <div className="rag-content glass-panel">
            <div className="rag-text">
              <h2>Powered by <span className="text-gradient">RAG Architecture</span></h2>
              <p className="text-secondary">
                Most fitness AIs just guess using broad language models. Our system uses <strong>Retrieval-Augmented Generation (RAG)</strong>. Before generating your workout, it searches a dedicated database of exercise protocols and physiological data to give you fact-based routines.
              </p>
              <Link to="/generate" className="btn-primary" style={{ marginTop: '1.5rem', display: 'inline-flex' }}>
                Experience the AI Now
              </Link>
            </div>
            <div className="rag-visual">
              <div className="visual-circle circle-1"></div>
              <div className="visual-circle circle-2"></div>
              <div className="visual-circle circle-3"></div>
              <Activity className="visual-icon pulse" size={64} />
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <Activity className="text-emerald" size={24} />
            <span className="font-heading font-bold">WorkoutRag</span>
          </div>
          <p className="text-tertiary text-sm">
            &copy; {new Date().getFullYear()} FitRAG. Built for smarter training.
          </p>
        </div>
      </footer>
    </div>
  );
}