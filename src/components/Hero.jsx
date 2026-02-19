import React, { useState, useEffect } from 'react';
import { useLanguage } from '../App';

const Hero = ({ setCurrentView, isLoggedIn }) => {
  const { translations } = useLanguage();
  
  // Animated counter states
  const [clipsCount, setClipsCount] = useState(0);
  const [usersCount, setUsersCount] = useState(0);
  const [satisfactionCount, setSatisfactionCount] = useState(0);
  
  // Target values
  const TARGETS = {
    clips: 100,
    users: 500, 
    satisfaction: 95,
  };

  useEffect(() => {
    let startTime;
    const duration = 2000;
    
    const animateCounter = (setter, target, formatFn) => {
      const animate = (currentTime) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);
        
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const value = Math.floor(easeOut * target);
        
        setter(formatFn(value));
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      requestAnimationFrame(animate);
    };

    const timer1 = setTimeout(() => animateCounter(setClipsCount, TARGETS.clips, (v) => v.toLocaleString() + '+'), 200);
    const timer2 = setTimeout(() => animateCounter(setUsersCount, TARGETS.users, (v) => v.toLocaleString() + '+'), 400);
    const timer3 = setTimeout(() => animateCounter(setSatisfactionCount, TARGETS.satisfaction, (v) => v + '%'), 600);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-[#292929] via-[#5AC68A] to-[#4CD489] dark:from-[#1a1a1a] dark:via-[#3a9a60] dark:to-[#2e8a50] overflow-hidden">
      {/* Video editing animated elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Play button icon - floating */}
        <div className="absolute top-1/4 left-10 w-24 h-24 md:w-32 md:h-32 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center transform hover:scale-110 transition-all duration-500 group" style={{animationDelay: '0s'}}>
          <svg className="w-12 h-12 md:w-16 md:h-16 text-white/90 group-hover:text-white ml-2 drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z"/>
          </svg>
        </div>

        {/* AI magic wand */}
        <div className="absolute top-20 right-20 w-16 h-16 md:w-20 md:h-20 bg-gradient-to-r from-[#4CD489] to-[#7CD69B] rounded-2xl p-3 shadow-2xl transform rotate-12 hover:-rotate-6 transition-all duration-700" style={{animationDelay: '1s'}}>
          <svg className="w-full h-full text-white drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
            <path d="M21.6 3.6c-.4-.4-1-.4-1.4 0l-2.8 2.8-6-6c-.4-.4-1-.4-1.4 0-.4.4-.4 1 0 1.4l6 6-2.8 2.8c-.4.4-.4 1 0 1.4s1 .4 1.4 0l2.8-2.8 6 6c.2.2.5.3.8.3.3 0 .6-.1.8-.3.4-.4.4-1 0-1.4l-6-6 2.8-2.8c.4-.4.4-1 0-1.4zM3 17h2v4c0 .6.4 1 1 1h10c.6 0 1-.4 1-1v-4h2v4c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2v-4z"/>
          </svg>
        </div>

        {/* Video timeline scrubber */}
        <div className="absolute bottom-32 left-16 w-48 h-2 bg-white/30 rounded-full overflow-hidden shadow-lg" style={{animationDelay: '2s'}}>
          <div className="w-3/4 h-full bg-gradient-to-r from-[#4CD489] to-[#7CD69B] rounded-full animate-pulse shadow-lg"></div>
        </div>

        {/* Scissors cut effect */}
        <div className="absolute bottom-20 right-24 w-12 h-12 md:w-16 md:h-16 border-4 border-white/40 rounded-full flex items-center justify-center transform -rotate-15 hover:rotate-0 transition-all duration-500 group" style={{animationDelay: '3s'}}>
          <svg className="w-6 h-6 md:w-8 md:h-8 text-[#4CD489] group-hover:scale-110 transition-transform duration-300 drop-shadow-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2 2m-2-2v12M4 18l8-8m-8 0v8m16-8l-8 8m8-0v-8" />
          </svg>
        </div>

        {/* Floating video frame */}
        <div className="absolute top-3/4 right-16 w-24 h-16 md:w-32 md:h-20 bg-black/50 rounded-lg border-4 border-white/30 shadow-2xl flex items-center justify-center transform skew-x-12 hover:skew-x-6 transition-all duration-700" style={{animationDelay: '4s'}}>
          <svg className="w-8 h-8 md:w-10 md:h-10 text-white/80 drop-shadow-lg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        </div>
      </div>

      {/* Existing animated background orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#5AC68A] dark:bg-[#3a9a60] rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl opacity-60 animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-[#4CD489] dark:bg-[#2e8a50] rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl opacity-60 animate-float" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-40 left-1/2 w-80 h-80 bg-[#7CD69B] dark:bg-[#4a8b5e] rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl opacity-60 animate-float" style={{animationDelay: '4s'}}></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 text-center">
        {/* Main heading */}
        <h1 className="text-5xl md:text-7xl font-bold mb-6 drop-shadow-2xl">
          <span className="block text-white">Create</span>
          <span className="block bg-gradient-to-r from-[#4CD489] to-[#7CD69B] bg-clip-text text-transparent drop-shadow-2xl">Viral Content</span>
          <span className="block text-white">with AI</span>
        </h1>

        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-white/95 mb-8 max-w-3xl mx-auto leading-relaxed drop-shadow-lg">
          {translations.hero.subtitle}
        </p>

        {/* CTA Buttons - Gradient matched */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
  <button 
    onClick={() => setCurrentView('editor')}
    className="group relative bg-white/20 text-gray-900 font-bold py-4 px-8 md:px-12 rounded-2xl text-lg shadow-2xl hover:shadow-green-500/50 hover:scale-105 transition-all duration-500 backdrop-blur-sm border border-white/30 hover:border-white/50 overflow-hidden"
  >
    {/* Gradient overlay - moves on hover */}
    <div className="absolute inset-0 bg-gradient-to-r from-[#4CD489]/95 via-[#5AC68A]/95 to-[#7CD69B]/95 opacity-0 group-hover:opacity-100 transition-all duration-700 -translate-x-full group-hover:translate-x-0"></div>
    <span className="relative z-10 text-gray-900 font-bold">Start Editing Now</span>
  </button>
  <button 
    onClick={() => setCurrentView('viral-clips')}
    className="bg-white/80 dark:bg-white/20 hover:bg-white dark:hover:bg-white/40 text-gray-900 dark:text-white border border-white/30 dark:border-white/40 font-semibold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl backdrop-blur-sm text-lg px-8 py-4"
  >
    {translations.hero.ctaClips}
  </button>
</div>


        {/* Animated Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-8 max-w-2xl mx-auto">
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold text-white mb-2 drop-shadow-lg">{clipsCount}</div>
            <div className="text-white/90">Clips Created</div>
          </div>
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold text-white mb-2 drop-shadow-lg">{usersCount}</div>
            <div className="text-white/90">Active Users</div>
          </div>
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold text-white mb-2 drop-shadow-lg">{satisfactionCount}</div>
            <div className="text-white/90">Satisfaction</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
