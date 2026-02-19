// components/Testimonials.js
import React, { useState, useEffect } from 'react';

const Testimonials = () => {
  const [active, setActive] = useState(0);

  const testimonials = [
    {
      quote: "This AI editor saved me hours of work each week. The viral moments detection is spot on!",
      name: "ANJALI RATHORE",
      designation: "Content Creator",
      src: "/user1.avif"
    },
    {
      quote: "I've doubled my engagement since using KLIPSO to create my shorts. The auto-subtitles are a game changer.",
      name: "RAHUL SHARMA",
      designation: "YouTuber",
      src: "/user5.avif"
    },
    {
      quote: "The features have completely transformed our workflow. This is exactly what we've been looking for!",
      name: "SMIRITI VERMA",
      designation: "Product Manager @ Techflow",
      src: "/user4.jpg"
    }
  ];

  // Auto-advance
  useEffect(() => {
    const interval = setInterval(() => {
      setActive((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleNext = () => setActive((prev) => (prev + 1) % testimonials.length);
  const handlePrev = () => setActive((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  return (
    <section className="py-20 px-6 bg-gradient-to-br from-[#292929] via-[#5AC68A] to-[#4CD489]">
      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          
          {/* 3D Image Stack - EXACT shadcn animation */}
          <div className="relative h-[400px] lg:h-[500px] w-full">
            {testimonials.map((testimonial, index) => {
              const isActiveItem = index === active;
              const zIndex = isActiveItem ? 999 : testimonials.length + 2 - index;
              const scale = isActiveItem ? 1 : 0.92;
              const opacity = isActiveItem ? 1 : 0.6;
              const yTranslate = isActiveItem ? -20 : 0;
              const rotateY = isActiveItem ? 0 : (Math.random() * 20 - 10);

              return (
                <div
                  key={index}
                  className="absolute inset-0 origin-bottom rounded-3xl shadow-2xl border-4 transition-all duration-700 ease-in-out"
                  style={{
                    zIndex,
                    transform: `scale(${scale}) translateY(${yTranslate}px) rotateY(${rotateY}deg)`,
                    opacity,
                    borderColor: isActiveItem ? '#4CD489' : 'rgba(255,255,255,0.2)'
                  }}
                >
                  <img
                    src={testimonial.src}
                    alt={testimonial.name}
                    className="h-full w-full rounded-3xl object-cover shadow-2xl hover:shadow-green-500/50 transition-shadow duration-500"
                  />
                </div>
              );
            })}
          </div>

          {/* Content Side */}
          <div className="space-y-6 pt-8 lg:pt-0">
            {/* Name & Role */}
            <div className="space-y-2 animate-fade-in">
              <h3 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-white via-[#7CD69B] to-[#4CD489] bg-clip-text text-transparent drop-shadow-2xl">
                {testimonials[active].name}
              </h3>
              <p className="text-xl text-white/90 drop-shadow-xl">
                {testimonials[active].designation}
              </p>
            </div>

            {/* Quote - Word by word animation */}
            <div className="space-y-6">
              <p className="text-2xl lg:text-3xl text-white/95 leading-relaxed drop-shadow-2xl font-light">
                {testimonials[active].quote.split(' ').map((word, idx) => (
                  <span
                    key={idx}
                    className="inline-block"
                    style={{
                      animationDelay: `${idx * 0.02}s`
                    }}
                  >
                    {word}&nbsp;
                  </span>
                ))}
              </p>
            </div>

            {/* Navigation - shadcn style */}
            <div className="flex gap-4">
              <button
                onClick={handlePrev}
                className="w-14 h-14 bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-2xl flex items-center justify-center text-white hover:text-gray-900 font-bold shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 hover:rotate-180"
              >
                ‹
              </button>
              <button
                onClick={handleNext}
                className="w-14 h-14 bg-gradient-to-r from-[#4CD489] to-[#7CD69B] hover:from-[#4CD489]/90 hover:to-[#7CD69B]/90 text-gray-900 font-bold shadow-2xl hover:shadow-green-500/50 rounded-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 hover:-rotate-180"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
