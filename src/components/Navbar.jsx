import React from 'react';
import { Compass } from 'lucide-react';

const Navbar = () => {
  return (
    <header className="app-navbar">
      <div className="navbar-brand-container">
        <div className="navbar-logo">
          <Compass size={22} />
        </div>
        <div className="navbar-titles">
          <span className="navbar-title">MentorTrack</span>
          <span className="navbar-subtitle">Intern Mentorship & Tracking Platform</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
