import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { 
  Coffee, Croissant, Scissors, Brush, Flower2, 
  BookOpen, ScissorsSquare, Camera, Dumbbell, Utensils
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const categories = [
  { icon: Coffee, name: 'Cafe' },
  { icon: Croissant, name: 'Bakery' },
  { icon: Scissors, name: 'Salon' },
  { icon: Brush, name: 'Makeup Artist' },
  { icon: Flower2, name: 'Florist' },
  { icon: BookOpen, name: 'Tutor' },
  { icon: ScissorsSquare, name: 'Tailor' },
  { icon: Camera, name: 'Photographer' },
  { icon: Dumbbell, name: 'Gym' },
  { icon: Utensils, name: 'Catering' },
];

export function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const { user } = useAuthStore();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-bg font-body text-text overflow-hidden">
      {/* Navbar */}
      <header className={`px-6 py-4 flex items-center justify-between sticky top-0 z-50 transition-all duration-200 bg-[#060B18]/85 backdrop-blur-md ${scrolled ? 'shadow-[0_1px_0_#1E2D45]' : ''}`}>
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-primary animate-pulse"></div>
          <span className="font-heading font-bold text-xl text-text tracking-wide">BizConnect</span>
        </div>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          <Link to="/register?role=vendor" className="text-text-muted hover:text-primary transition-colors duration-200">For Vendors</Link>
          <Link to="/discover" className="text-text-muted hover:text-primary transition-colors duration-200">Discover</Link>
          <Link to="/browse" className="text-text-muted hover:text-primary transition-colors duration-200">Bundles</Link>
        </nav>
        <div className="flex items-center gap-6">
          {user ? (
            <Link to="/dashboard">
              <Button size="sm" className="rounded-full bg-primary text-[#060B18] hover:bg-primary/90 hover:shadow-glow transition-all duration-200 font-bold px-6">
                Go to Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-text-muted hover:text-primary transition-colors duration-200 font-medium text-sm">
                Log In
              </Link>
              <Link to="/register?role=vendor">
                <Button size="sm" className="rounded-full bg-primary text-[#060B18] hover:bg-primary/90 hover:shadow-glow transition-all duration-200 font-bold px-6">
                  Join Free
                </Button>
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="px-6 py-16 lg:py-24 max-w-7xl mx-auto relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            
            {/* Left Text Column */}
            <div className="text-left z-10 flex flex-col items-start animate-fade-up">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 text-primary text-sm font-semibold mb-8 bg-primary/5">
                ✦ Connecting Local Businesses
              </div>
              <h1 className="text-5xl md:text-6xl lg:text-[4rem] font-heading font-extrabold text-white leading-[1.1] mb-6 tracking-tight">
                The Network Your <br />
                Local Business <br />
                <span className="text-primary">Deserves.</span>
              </h1>
              <p className="text-lg md:text-xl text-text-muted mb-10 max-w-lg leading-relaxed">
                Discover nearby partners, build bundled deals, and grow together — all in one platform.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto mb-10">
                {user ? (
                  <Link to="/dashboard" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full text-lg px-8 py-4 rounded-full bg-primary text-[#060B18] hover:bg-primary hover:shadow-glow font-bold transition-all duration-200">
                      Go to Dashboard
                    </Button>
                  </Link>
                ) : (
                  <Link to="/register?role=vendor" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full text-lg px-8 py-4 rounded-full bg-primary text-[#060B18] hover:bg-primary hover:shadow-glow font-bold transition-all duration-200">
                      Get Started Free
                    </Button>
                  </Link>
                )}
                <Link to="/browse" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full text-lg px-8 py-4 rounded-full border border-primary text-primary hover:bg-primary/10 hover:shadow-glow bg-transparent transition-all duration-200">
                    See How It Works
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-4 text-sm font-medium text-text-muted">
                <span>500+ Vendors</span>
                <span className="w-1 h-1 rounded-full bg-border"></span>
                <span>120+ Collabs</span>
                <span className="w-1 h-1 rounded-full bg-border"></span>
                <span>12 Cities</span>
              </div>
            </div>

            {/* Right Image Column */}
            <div className="relative h-[450px] lg:h-[600px] z-10 animate-fade-up hidden lg:block" style={{ animationDelay: '200ms' }}>
              <div className="absolute inset-0 rounded-[20px] overflow-hidden shadow-glow-strong border border-primary/30">
                <img 
                  src="/image.png" 
                  alt="Local Business Collaboration" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-bg to-transparent"></div>
              </div>
              
              {/* Floating Cards */}
              <div className="absolute -right-6 top-16 bg-white text-gray-900 px-5 py-3 rounded-xl shadow-2xl animate-float font-medium text-sm flex items-center gap-2" style={{ animationDelay: '0ms' }}>
                <span className="text-xl">🤝</span> New Match Found — Mishka's Bakery · 0.4km
              </div>
              <div className="absolute -left-6 bottom-24 bg-white text-gray-900 px-5 py-3 rounded-xl shadow-2xl animate-float font-medium text-sm flex items-center gap-2" style={{ animationDelay: '2000ms' }}>
                <span className="text-xl">📦</span> Bundle Live — Bridal Package · ₹6,500
              </div>
            </div>
          </div>
        </section>

        {/* Stats Bar */}
        <section className="bg-surface border-y border-border py-12 px-6">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-border">
            <div className="pt-4 md:pt-0 animate-fade-up" style={{ animationDelay: '100ms' }}>
              <div className="text-4xl font-heading font-bold mb-2 text-primary">500+</div>
              <div className="text-text-muted font-medium">Active Vendors</div>
            </div>
            <div className="pt-4 md:pt-0 animate-fade-up" style={{ animationDelay: '200ms' }}>
              <div className="text-4xl font-heading font-bold mb-2 text-primary">120+</div>
              <div className="text-text-muted font-medium">Active Collaborations</div>
            </div>
            <div className="pt-4 md:pt-0 animate-fade-up" style={{ animationDelay: '300ms' }}>
              <div className="text-4xl font-heading font-bold mb-2 text-primary">12</div>
              <div className="text-text-muted font-medium">Cities Covered</div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-24 px-6 max-w-6xl mx-auto">
          <div className="text-center mb-16 animate-fade-up">
            <h2 className="text-3xl font-heading font-bold text-white mb-4">How It Works</h2>
            <p className="text-text-muted text-lg">A simple ecosystem for local growth</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Set Up Storefront', desc: 'Register your business and list your services in minutes.' },
              { step: '02', title: 'Discover Partners', desc: 'Find nearby businesses with complementary services.' },
              { step: '03', title: 'Build Bundles', desc: 'Co-create exciting bundled offers and attract more local customers.' }
            ].map((item, i) => (
              <div key={i} className="bg-surface p-8 rounded-[12px] border-l-4 border-l-primary shadow-soft text-left group hover:-translate-y-2 hover:shadow-glow transition-all duration-200 animate-fade-up" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center text-lg font-bold font-heading mb-6 group-hover:bg-primary group-hover:text-[#060B18] transition-colors duration-200">
                  {item.step}
                </div>
                <h3 className="text-xl font-heading font-semibold mb-3 text-white">{item.title}</h3>
                <p className="text-text-muted leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Category Grid */}
        <section className="py-24 px-6 bg-surface/50 border-t border-border">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-heading font-bold text-center mb-12 text-white animate-fade-up">Discover Businesses By Category</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {categories.map((cat, i) => {
                const Icon = cat.icon;
                return (
                  <div key={i} className="flex flex-col items-center justify-center p-6 bg-surface rounded-[12px] border border-border hover:border-primary hover:shadow-glow cursor-pointer transition-all duration-200 group hover:-translate-y-1 animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
                    <Icon className="w-8 h-8 text-secondary mb-4 group-hover:text-primary transition-colors duration-200" />
                    <span className="font-medium text-text group-hover:text-primary transition-colors duration-200">{cat.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-border py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-primary"></div>
            <span className="font-heading font-bold text-lg text-text tracking-wide">BizConnect</span>
          </div>
          <p className="text-text-muted text-sm font-medium">© {new Date().getFullYear()} BizConnect. Empowering local communities.</p>
        </div>
      </footer>
    </div>
  );
}
