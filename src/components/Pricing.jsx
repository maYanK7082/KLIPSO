// components/Pricing.js
import React, { useState } from 'react';

const Pricing = () => {
  const [isYearly, setIsYearly] = useState(false);

  const getPrice = (monthly, yearlyDiscount = 17) => {
    if (isYearly) {
      const yearlyPrice = (monthly * 12 * (1 - yearlyDiscount / 100)).toFixed(0);
      return `$${yearlyPrice}`;
    }
    return `$${monthly}`;
  };

  const getBillingText = () => {
    return isYearly ? '/year (Save 20%)' : '/month';
  };

  const plans = [
    {
      name: 'Starter',
      monthlyPrice: 9,
      description: 'Perfect for individuals and small teams',
      features: ['Up to 5 projects', '5GB storage', 'Basic analytics']
    },
    {
      name: 'Professional',
      monthlyPrice: 29,
      description: 'Ideal for growing teams and businesses',
      features: ['Up to 25 projects', '50GB storage', 'Priority analytics', 'API access']
    },
    {
      name: 'Enterprise',
      monthlyPrice: 99,
      description: 'For complex needs with unlimited scale',
      features: ['Unlimited projects', '500GB storage', 'Advanced analytics', 'Priority API access']
    }
  ];

  return (
    <section id="pricing" className="py-20 px-6 bg-gradient-to-br from-[#292929] via-[#5AC68A] to-[#4CD489] min-h-screen flex items-center">
      <div className="max-w-7xl mx-auto w-full">
        {/* Header Section */}
        <div className="text-center mb-20">
          <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white via-[#7CD69B] to-[#4CD489] bg-clip-text text-transparent drop-shadow-2xl mb-6">
            Choose Your Plan
          </h2>
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto leading-relaxed drop-shadow-lg">
            Select the perfect plan for your needs and capabilities with our core features
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-[#4CD489] to-[#7CD69B] mx-auto rounded-full mt-8"></div>
        </div>

        {/* Toggle Section - SMALLER SIZE */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mb-20 max-w-sm mx-auto p-4 bg-white/20 backdrop-blur-xl rounded-2xl border border-white/30 shadow-xl">
          <div className="flex bg-white/30 rounded-xl p-1 w-full sm:w-auto shadow-md">
            <button
              onClick={() => setIsYearly(false)}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold text-base transition-all duration-500 ${
                !isYearly
                  ? 'bg-white text-gray-900 shadow-lg scale-105 ring-2 ring-[#4CD489]/50'
                  : 'text-white/80 hover:text-white hover:bg-white/20'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setIsYearly(true)}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold text-base transition-all duration-500 ${
                isYearly
                  ? 'bg-gradient-to-r from-[#4CD489] to-[#7CD69B] text-gray-900 shadow-lg scale-105 ring-2 ring-[#4CD489]/50'
                  : 'text-white/80 hover:text-white hover:bg-white/20'
              }`}
            >
              Yearly
            </button>
          </div>
          {isYearly && (
            <div className="bg-gradient-to-r from-[#4CD489]/30 to-[#7CD69B]/30 text-black px-5 py-2 rounded-xl font-bold text-base border border-[#4CD489]/50 backdrop-blur-sm shadow-md">
              Save 20%
            </div>
          )}
        </div>

        {/* Plans Grid - UNCHANGED */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <div 
              key={plan.name}
              className={`group relative bg-white/15 backdrop-blur-xl border-2 border-white/30 rounded-3xl p-8 lg:p-10 shadow-2xl hover:shadow-green-500/40 hover:-translate-y-3 hover:border-[#7CD69B]/60 hover:bg-white/25 transition-all duration-700 transform ${
                index === 1 ? 'ring-4 ring-[#4CD489]/40 scale-[1.02] border-[#4CD489]/60 bg-gradient-to-br from-[#4CD489]/10 shadow-[#4CD489]/30 relative z-10' : ''
              }`}
            >
              {/* Most Popular Badge */}
              {index === 1 && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-[#4CD489] to-[#7CD69B] text-gray-900 px-8 py-3 rounded-full text-sm font-bold shadow-2xl ring-2 ring-white/50">
                  ☆ Most Popular
                </div>
              )}
              
              {/* Plan Name */}
              <h3 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent mb-6 text-center drop-shadow-xl">
                {plan.name}
              </h3>
              
              {/* Price - WHITE */}
              <div className="text-5xl lg:text-6xl font-black text-white mb-4 text-center drop-shadow-2xl">
                {getPrice(plan.monthlyPrice)}
              </div>
              <div className="text-white/90 text-xl font-semibold text-center mb-8 drop-shadow-lg">
                {getBillingText()}
              </div>
              
              {/* Description */}
              <p className="text-white/95 text-center mb-10 text-lg leading-relaxed drop-shadow-lg">
                {plan.description}
              </p>
              
              {/* Features */}
              <ul className="space-y-4 mb-12">
                {plan.features.map((feature, i) => (
                  <li key={i} className="group/feature flex items-start text-white/95 hover:text-white transition-colors duration-300">
                    <div className="w-6 h-6 bg-gradient-to-r from-[#4CD489] to-[#7CD69B] rounded-lg flex items-center justify-center text-sm font-bold text-gray-900 mr-4 mt-1 shadow-lg flex-shrink-0 group-hover/feature:scale-110 transition-transform duration-300">
                      ✓
                    </div>
                    <span className="text-lg leading-relaxed">{feature}</span>
                  </li>
                ))}
              </ul>
              
              {/* CTA Button */}
              <button className="w-full group/btn relative bg-white/20 hover:bg-white/30 text-gray-900 font-bold py-5 px-8 rounded-2xl text-lg shadow-2xl hover:shadow-green-500/50 hover:scale-[1.02] transition-all duration-400 backdrop-blur-sm border-2 border-white/40 hover:border-[#7CD69B]/60 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-[#4CD489] via-[#5AC68A] to-[#7CD69B] opacity-0 group-hover/btn:opacity-100 transition-opacity duration-500 blur-sm -z-10"></div>
                <span className="relative z-10 font-bold">Get Started</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
