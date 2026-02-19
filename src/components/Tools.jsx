// components/Tools.js
import React from 'react';

const Tools = () => {
  const tools = [
    {
      icon: '/trim.png',     // ✅ Fixed path
      title: 'Smart Trimming & Splitting',
      description: 'Automatically identify and extract the best moments from your videos'
    },
    {
      icon: '/textbased.png',       // ✅ Added timing.png
      title: 'Text-Based Editing',
      description: 'Edit your video by simply editing the transcribed text'
    },
    {
      icon: '/ai voice.png',     // ✅ Added voiceover.png
      title: 'AI Voice Over',
      description: 'Generate natural sounding voiceovers for your videos'
    },
    {
      icon: '/framing.png',
      title: 'Auto-Framing & Social Tools',
      description: 'Automatically frame content for different social media platforms'
    }
  ];

  return (
    <section id="tools" className="py-20 px-6 bg-gradient-to-br from-[#292929] via-[#5AC68A] to-[#4CD489]">
      <div className="max-w-6xl mx-auto">
        {/* Section Title */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent drop-shadow-xl mb-4">
            Editing Tools
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-[#4CD489] to-[#7CD69B] mx-auto rounded-full"></div>
        </div>

        {/* Tools Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {tools?.map((tool, index) => (
            <div 
              key={index} 
              className="group relative bg-gradient-to-br from-[#4CD489]/20 to-[#7CD69B]/20 backdrop-blur-xl p-8 rounded-2xl shadow-xl hover:shadow-[0_20px_40px_rgba(76,212,137,0.4)] hover:shadow-green-400/50 border border-white/20 hover:border-[#7CD69B]/60 hover:from-[#4CD489]/30 hover:to-[#7CD69B]/30 transition-all duration-500 transform hover:-translate-y-3 hover:scale-[1.02] text-center"
              style={{animationDelay: `${index * 200}ms`}}
            >
              {/* Icon Container */}
              <div className="relative mb-6">
                <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-[#4CD489]/40 to-[#7CD69B]/40 backdrop-blur-xl rounded-2xl flex items-center justify-center group-hover:scale-110 transition-all duration-500 drop-shadow-2xl hover:shadow-green-400/50 overflow-hidden">
                  {tool.icon.startsWith('/') ? (
                    <img 
                      src={tool.icon} 
                      alt={tool.title}
                      className="w-14 h-14 object-contain drop-shadow-lg"
                      onError={(e) => {
                        console.error(`Failed to load ${tool.icon}`);
                        e.target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <span className="text-3xl drop-shadow-2xl">{tool.icon}</span>
                  )}
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-[#4CD489] to-[#7CD69B] opacity-20 group-hover:opacity-40 rounded-2xl blur-xl -z-10 transition-opacity duration-500 animate-pulse"></div>
              </div>
              
              {/* Title & Description */}
              <h3 className="text-xl font-bold text-white mb-4 drop-shadow-lg group-hover:text-gray-900 group-hover:drop-shadow-none transition-all duration-300">
                {tool.title}
              </h3>
              <p className="text-white/95 leading-relaxed drop-shadow-md group-hover:text-gray-900 group-hover:drop-shadow-none transition-all duration-300">
                {tool.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Tools;
