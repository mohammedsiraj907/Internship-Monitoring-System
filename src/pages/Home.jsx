import React from 'react';
import Navbar from '../components/landing/Navbar';
import Hero from '../components/landing/Hero';
import DotGrid from '../components/landing/DotGrid';

const Home = () => {
  return (
    <div className="min-h-screen font-sans antialiased text-slate-200 overflow-x-hidden relative bg-[#030712] flex flex-col justify-between">
      {/* Dynamic Interactive Background Grid */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        <DotGrid
          dotSize={3}
          gap={26}
          baseColor="#1e293b"
          activeColor="#3b82f6"
          proximity={130}
          shockRadius={200}
          shockStrength={4.5}
          resistance={750}
          returnDuration={1.5}
        />
      </div>
      
      <div className="w-full max-w-[1440px] mx-auto self-center px-6 md:px-12 lg:px-16 flex flex-col justify-between min-h-screen relative z-10 py-6">
        {/* Landing Navbar */}
        <Navbar />
        
        {/* Landing Hero Section */}
        <Hero />
        
        {/* Small copyright at the bottom to balance layout */}
        <div className="text-center text-[10px] text-slate-600 font-semibold mt-auto opacity-50">
          MentorTrack © 2026. All rights reserved.
        </div>
      </div>
    </div>
  );
};

export default Home;
