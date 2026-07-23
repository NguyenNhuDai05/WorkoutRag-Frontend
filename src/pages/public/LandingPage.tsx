
import NavBar from '../../components/NavBar';
import { Link } from 'react-router-dom';
import { Target, Dna, Activity, ArrowRight, ArrowDown } from 'lucide-react';
import './LandingPage.css';
import { useLanguage } from '../../context/LanguageContext';

export default function LandingPage() {
  const { text } = useLanguage();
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
              {text('Giới thiệu WorkoutRag AI 2.0', 'Introducing WorkoutRag AI 2.0')}
            </div>
            
            <h1 className="hero-title animate-slide-up" style={{ animationDelay: '0.1s' }}>
              {text('Người bạn đồng hành', 'Your intelligent')} <br />
              <span className="text-gradient">{text('thể hình thông minh', 'fitness partner')}</span>
            </h1>
            
            <p className="hero-subtitle animate-slide-up" style={{ animationDelay: '0.2s' }}>
              {text('Đừng tập luyện theo cảm tính. AI của chúng tôi đối chiếu dữ liệu khoa học thể thao để tạo ra buổi tập phù hợp với mục tiêu của bạn.', 'Stop guessing in the gym. Our AI uses exercise science data to generate the right workout for your goals.')}
            </p>
            
            <div className="hero-actions animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <Link to="/generate" className="btn-primary hero-btn">
                {text('Tạo bài tập cho tôi', 'Generate my workout')} <ArrowRight size={20} />
              </Link>
              <a href="#how-it-works" className="btn-secondary hero-btn">
                {text('Cách hoạt động', 'How it works')}
              </a>
            </div>
          </div>

          <a href="#features" className="scroll-indicator">
            <span className="scroll-text">{text('Khám phá thêm', 'Discover more')}</span>
            <ArrowDown size={20} className="scroll-icon" />
          </a>
        </section>

        {/* Features Section */}
        <section id="features" className="features-section">
          <div className="section-header text-center">
            <h2>{text('Tập luyện thông minh, kết quả tốt hơn', 'Smarter training, better results')}</h2>
            <p className="text-secondary">{text('Mọi thứ bạn cần để tối ưu thể trạng.', 'Everything you need to optimize your fitness.')}</p>
          </div>
          
          <div className="features-grid">
            <div className="feature-card glass-panel">
              <div className="feature-icon-wrapper text-emerald">
                <Target size={28} />
              </div>
              <h3>{text('Cá nhân hóa chuyên sâu', 'Hyper-personalized')}</h3>
              <p className="text-secondary">{text('Thích ứng tức thì với thiết bị bạn có, dù ở phòng gym hay tập luyện tại nhà.', 'Adapts instantly to your equipment, whether at the gym or at home.')}</p>
            </div>
            
            <div className="feature-card glass-panel">
              <div className="feature-icon-wrapper text-blue">
                <Dna size={28} />
              </div>
              <h3>{text('Dựa trên khoa học', 'Science-backed')}</h3>
              <p className="text-secondary">{text('Khai thác dữ liệu cơ sinh học để tối ưu khối lượng tập và khả năng phục hồi, không dùng giáo án chung chung.', 'Uses biomechanics data to optimize training volume and recovery without generic templates.')}</p>
            </div>
            
            <div className="feature-card glass-panel">
              <div className="feature-icon-wrapper text-purple">
                <Activity size={28} />
              </div>
              <h3>{text('Tăng tiến cường độ', 'Progressive overload')}</h3>
              <p className="text-secondary">{text('Lưu lại các buổi tập để AI đề xuất mức tạ và số lần lặp phù hợp cho buổi tiếp theo.', 'Save your workouts so AI can recommend suitable weight and rep increases for your next session.')}</p>
            </div>
          </div>
        </section>

        {/* RAG Section */}
        <section id="how-it-works" className="rag-section">
          <div className="rag-content glass-panel">
            <div className="rag-text">
              <h2>{text('Vận hành bằng', 'Powered by')} <span className="text-gradient">{text('kiến trúc RAG', 'RAG architecture')}</span></h2>
              <p className="text-secondary">
                {text('Phần lớn AI thể hình chỉ suy đoán từ mô hình ngôn ngữ tổng quát. Hệ thống của chúng tôi sử dụng công nghệ sinh tăng cường truy xuất (RAG). Trước khi tạo bài tập, hệ thống tìm kiếm trong kho dữ liệu chuyên biệt để đưa ra giáo án có cơ sở.', 'Most fitness AIs rely only on broad language models. Our system uses Retrieval-Augmented Generation (RAG), searching a dedicated exercise database before creating a fact-based workout.')}
              </p>
              <Link to="/generate" className="btn-primary" style={{ marginTop: '1.5rem', display: 'inline-flex' }}>
                {text('Trải nghiệm AI ngay', 'Experience AI now')}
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
            &copy; {new Date().getFullYear()} FitRAG. {text('Được xây dựng cho việc tập luyện thông minh hơn.', 'Built for smarter training.')}
          </p>
        </div>
      </footer>
    </div>
  );
}
