// components/HowItWorks.js
import React from 'react';

const HowItWorks = () => {
  const steps = [
    {
      step: '1',
      title: 'Upload Your Video',
      description: 'Import your long-form video content'
    },
    {
      step: '2',
      title: 'Choose Your Edits',
      description: 'Select the AI tools you want to apply'
    },
    {
      step: '3',
      title: 'Share & Engage',
      description: 'Export and share directly to social platforms'
    }
  ];

  return (
    <section id="how-it-works" className="py-20 px-6 bg-gradient-to-br from-[#292929] via-[#5AC68A] to-[#4CD489]">
      <div className="max-w-6xl mx-auto">
        {/* Section Title */}
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent drop-shadow-2xl mb-6">
            How It Works
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-[#4CD489] to-[#7CD69B] mx-auto rounded-full"></div>
        </div>

        {/* Steps with animated connecting line */}
        <div className="relative">
          {/* Steps */}
          <div className="flex flex-col lg:flex-row justify-between items-center gap-12 lg:gap-0">
            {steps.map((step, index) => (
              <div 
                key={index} 
                className="group relative flex flex-col items-center text-center z-10 w-full lg:w-auto transform transition-all duration-700 hover:scale-105"
                style={{animationDelay: `${index * 300}ms`}}
              >
                {/* Step number circle */}
                <div className="relative mb-6">
                  <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-r from-[#4CD489] to-[#7CD69B] rounded-3xl flex items-center justify-center text-2xl md:text-3xl font-bold text-gray-900 shadow-2xl group-hover:shadow-green-400/50 group-hover:scale-110 transition-all duration-500 z-20">
                    {step.step}
                  </div>
                  {/* Pulse ring */}
                  <div className="absolute inset-0 w-28 h-28 md:w-32 md:h-32 bg-gradient-to-r from-[#4CD489]/30 to-[#7CD69B]/30 rounded-full opacity-0 group-hover:opacity-200 transition-all duration-700 animate-ping mx-auto"></div>
                </div>
                
                {/* Content */}
                <div className="bg-white/10 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/20 hover:border-[#7CD69B]/50 hover:bg-white/20 transition-all duration-700 group-hover:-translate-y-2 max-w-sm mx-auto lg:mx-0">
                  <h3 className="text-xl md:text-2xl font-bold text-white mb-4 drop-shadow-lg group-hover:text-[#fffff] transition-colors duration-500">
                    {step.title}
                  </h3>
                  <p className="text-white/95 text-base md:text-lg leading-relaxed drop-shadow-md">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Animated connecting line */}
          <div className="absolute top-32 left-12 right-12 lg:top-40 lg:left-1/4 lg:right-1/4 h-2 bg-gradient-to-r from-[#4CD489]/60 via-[#7CD69B]/60 to-[#4CD489]/60 rounded-full opacity-70 hidden lg:block animate-pulse"></div>
          <div className="absolute top-32 left-6 right-6 lg:hidden h-2 bg-gradient-to-r from-[#4CD489]/60 via-[#7CD69B]/60 to-[#4CD489]/60 rounded-full opacity-70 animate-pulse"></div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
