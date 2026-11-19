import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, ArrowRight } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();

  const handleNavClick = (e, href) => {
    e.preventDefault();
    const element = document.querySelector(href);
    if (element) {
      const offsetTop = element.getBoundingClientRect().top + window.scrollY;
      const navbarHeight = 90;
      window.scrollTo({
        top: offsetTop - navbarHeight,
        behavior: 'smooth',
      });
    }
  };

  return (
    <header className="w-full relative z-30 pt-4">
      <div className="bg-[#080b11]/70 backdrop-blur-md border border-white/5 rounded-full px-8 py-4 flex items-center justify-between w-full shadow-lg shadow-black/20">
        
        {/* Left: Logo/brand name & Subtext (larger font sizes and spacing) */}
        <div className="flex items-center gap-3.5 cursor-pointer group text-left" onClick={() => navigate('/')}>
          <div className="w-11 h-11 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
            <Users size={22} />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg tracking-tight text-white leading-none">
              MentorTrack
            </span>
            <span className="text-xs text-slate-450 font-semibold mt-1">
              Intern Mentorship Platform
            </span>
          </div>
        </div>

        {/* Center: Nav links with larger size and wider spacing gap */}
        <nav className="hidden md:flex items-center gap-10">
          <div className="flex flex-col items-center relative">
            <a
              href="#home"
              onClick={(e) => handleNavClick(e, '#home')}
              className="text-blue-500 hover:text-blue-400 font-bold text-sm md:text-base tracking-wide transition-colors no-underline"
            >
              Home
            </a>
            <span className="absolute -bottom-2 w-1.5 h-1.5 rounded-full bg-blue-500"></span>
          </div>
        </nav>

        {/* Right: Login -> button (larger button layout and text size) */}
        <div>
          <button
            onClick={() => navigate('/login')}
            className="inline-flex items-center justify-center gap-2 w-[80px] h-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-xs md:text-sm rounded-2xl transition-all duration-300 shadow-md hover:-translate-y-0.5 cursor-pointer border-none"
          >
            <span>Login</span>
            <ArrowRight size={12} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
