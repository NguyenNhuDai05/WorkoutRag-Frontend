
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
              Giới thiệu WorkoutRag AI 2.0
            </div>
            
            <h1 className="hero-title animate-slide-up" style={{ animationDelay: '0.1s' }}>
              Người bạn đồng hành <br />
              <span className="text-gradient">thể hình thông minh</span>
            </h1>
            
            <p className="hero-subtitle animate-slide-up" style={{ animationDelay: '0.2s' }}>
              Đừng tập luyện theo cảm tính. AI của chúng tôi đối chiếu dữ liệu khoa học thể thao để tạo ra buổi tập phù hợp với mục tiêu của bạn.
            </p>
            
            <div className="hero-actions animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <Link to="/generate" className="btn-primary hero-btn">
                Tạo bài tập cho tôi <ArrowRight size={20} />
              </Link>
              <a href="#how-it-works" className="btn-secondary hero-btn">
                Cách hoạt động
              </a>
            </div>
          </div>

          <a href="#features" className="scroll-indicator">
            <span className="scroll-text">Khám phá thêm</span>
            <ArrowDown size={20} className="scroll-icon" />
          </a>
        </section>

        {/* Features Section */}
        <section id="features" className="features-section">
          <div className="section-header text-center">
            <h2>Tập luyện thông minh, kết quả tốt hơn</h2>
            <p className="text-secondary">Mọi thứ bạn cần để tối ưu thể trạng.</p>
          </div>
          
          <div className="features-grid">
            <div className="feature-card glass-panel">
              <div className="feature-icon-wrapper text-emerald">
                <Target size={28} />
              </div>
              <h3>Cá nhân hóa chuyên sâu</h3>
              <p className="text-secondary">Thích ứng tức thì với thiết bị bạn có, dù ở phòng gym hay tập luyện tại nhà.</p>
            </div>
            
            <div className="feature-card glass-panel">
              <div className="feature-icon-wrapper text-blue">
                <Dna size={28} />
              </div>
              <h3>Dựa trên khoa học</h3>
              <p className="text-secondary">Khai thác dữ liệu cơ sinh học để tối ưu khối lượng tập và khả năng phục hồi, không dùng giáo án chung chung.</p>
            </div>
            
            <div className="feature-card glass-panel">
              <div className="feature-icon-wrapper text-purple">
                <Activity size={28} />
              </div>
              <h3>Tăng tiến cường độ</h3>
              <p className="text-secondary">Lưu lại các buổi tập để AI đề xuất mức tạ và số lần lặp phù hợp cho buổi tiếp theo.</p>
            </div>
          </div>
        </section>

        {/* RAG Section */}
        <section id="how-it-works" className="rag-section">
          <div className="rag-content glass-panel">
            <div className="rag-text">
              <h2>Vận hành bằng <span className="text-gradient">kiến trúc RAG</span></h2>
              <p className="text-secondary">
                Phần lớn AI thể hình chỉ suy đoán từ mô hình ngôn ngữ tổng quát. Hệ thống của chúng tôi sử dụng <strong>công nghệ sinh tăng cường truy xuất (RAG)</strong>. Trước khi tạo bài tập, hệ thống tìm kiếm trong kho dữ liệu chuyên biệt để đưa ra giáo án có cơ sở.
              </p>
              <Link to="/generate" className="btn-primary" style={{ marginTop: '1.5rem', display: 'inline-flex' }}>
                Trải nghiệm AI ngay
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
            &copy; {new Date().getFullYear()} FitRAG. Được xây dựng cho việc tập luyện thông minh hơn.
          </p>
        </div>
      </footer>
    </div>
  );
}
