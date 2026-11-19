import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const Hero = () => {
  const navigate = useNavigate();

  const handleScrollToFeatures = (e) => {
    e.preventDefault();
    const element = document.getElementById('features');
    if (element) {
      const offsetTop = element.getBoundingClientRect().top + window.scrollY;
      const navbarHeight = 80;
      window.scrollTo({
        top: offsetTop - navbarHeight,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section id="home" className="w-full flex items-center justify-center min-h-[550px] py-16">
      <div className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-8">
        


        {/* Large Bold Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-4xl md:text-6xl lg:text-7xl font-black text-white leading-[1.15] tracking-tight max-w-4xl"
        >
          Empowering Mentors.<br />
          Inspiring Interns.<br />
          <span className="text-blue-500 bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent">
            Tracking Success.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="text-center max-w-[620px] mx-auto text-[18px] font-semibold"
          style={{ color: 'rgba(255, 255, 255, 0.7)', lineHeight: '1.8', marginTop: '42px' }}
        >
          A centralized platform to manage internships with ease. Track tasks, monitor progress, provide feedback, and build the future together.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto items-center justify-center"
          style={{ marginTop: '54px' }}
        >
          <button
            onClick={() => navigate('/register')}
            className="inline-flex items-center justify-center gap-2 w-[180px] h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-2xl cursor-pointer border-none text-sm transition-all"
          >
            Get Started
            <ArrowRight size={16} />
          </button>
          
          <button
            onClick={handleScrollToFeatures}
            className="inline-flex items-center justify-center gap-2 w-[180px] h-12 bg-transparent hover:bg-white/10 text-white font-bold rounded-2xl border border-white transition-all cursor-pointer text-sm"
          >
            Learn More
          </button>
        </motion.div>
        
      </div>
    </section>
  );
};

export default Hero;
