// components/Features.js
import React from 'react';

const Features = () => {
  const features = [
    {
      icon: './public/sub.png',
      title: 'Auto-Subtitles',
      description: 'Automatically generate accurate subtitles for your videos'
    },
    {
      icon: './public/sutitle.png',
      title: 'Style Captions',
      description: 'Choose from various caption styles to match your brand'   
    },
    {
      icon: './public/viral.png',
      title: 'Viral Moments Detection',
      description: 'AI identifies the most engaging parts of your content'
    }
  ];

  return (
    <section id="features" className="py-20 px-6 bg-gradient-to-br from-[#292929] via-[#5AC68A] to-[#4CD489]">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent drop-shadow-xl mb-4">
            Powerful Features
          </h2>
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto leading-relaxed drop-shadow-lg">
            Designed for content creators who want to explore AI tools to enhance their workflow
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-[#4CD489] to-[#7CD69B] mx-auto rounded-full mt-8"></div>
        </div>
        
        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-10">
          {features?.map((feature, index) => (
            <div 
              key={index}
              className="group relative bg-white/10 backdrop-blur-xl p-10 rounded-3xl shadow-2xl hover:shadow-green-500/30 border border-white/20 hover:border-[#7CD69B]/50 hover:bg-white/20 transition-all duration-700 transform hover:-translate-y-4 hover:scale-[1.03] overflow-hidden"
              style={{animationDelay: `${index * 300}ms`}}
            >
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#4CD489]/20 via-[#5AC68A]/10 to-[#7CD69B]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700 -z-10"></div>
              
              {/* Icon with floating animation */}
              <div className="relative z-10 mb-8">
                <div className="text-6xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 mx-auto w-24 h-24 bg-gradient-to-r from-[#4CD489] to-[#7CD69B] rounded-3xl flex items-center justify-center shadow-2xl group-hover:shadow-green-400/50 mb-4">
                  <img src={feature?.icon} alt='captions'/>
                </div>
              </div>
              
              {/* Title */}
              <h3 className="text-2xl font-bold text-white mb-6 drop-shadow-xl group-hover:text-[#7CD69B] transition-all duration-500">
                {feature.title}
              </h3>
              
              {/* Description */}
              <p className="text-white/95 text-lg leading-relaxed drop-shadow-md group-hover:text-white transition-colors duration-500">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
