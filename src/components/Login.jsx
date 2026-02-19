// components/Auth.js - Perfect Login/Signup Toggle
import React, { useState, useEffect } from 'react';

const Auth = ({ setCurrentView, setIsLoggedIn }) => {
  const [isLogin, setIsLogin] = useState(true);  // true = Login, false = Signup
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  // Reset form when switching modes
  useEffect(() => {
    setFormData({ name: '', email: '', password: '' });
  }, [isLogin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    console.log(`${isLogin ? 'Login' : 'Signup'} successful:`, formData);
    setIsLoggedIn(true);
    setCurrentView('editor');
    setLoading(false);
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSocialLogin = async (provider) => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`${provider} login successful`);
    setIsLoggedIn(true);
    setCurrentView('editor');
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-slate-900 to-purple-900 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full space-y-8 bg-white/10 backdrop-blur-2xl p-10 rounded-3xl shadow-2xl border border-white/20">
        
        {/* Header */}
        <div className="text-center">
          <h1 className="text-5xl font-black bg-gradient-to-r from-white via-slate-100 to-slate-200 bg-clip-text text-transparent mb-4">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-xl text-slate-300 mb-2">
            {isLogin ? 'Sign in to continue' : 'Join thousands of creators'}
          </p>
          
          {/* Toggle */}
          <div className="flex bg-white/20 backdrop-blur-sm rounded-2xl p-1 mx-auto max-w-xs">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-lg transition-all ${
                isLogin
                  ? 'bg-white text-slate-900 shadow-lg scale-105'
                  : 'text-slate-300 hover:text-white hover:bg-white/20'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-lg transition-all ${
                !isLogin
                  ? 'bg-emerald-500 text-white shadow-lg scale-105'
                  : 'text-slate-300 hover:text-white hover:bg-white/20'
              }`}
            >
              Sign Up
            </button>
          </div>
        </div>

        {/* Form */}
        <form className="space-y-6" onSubmit={handleSubmit}>
          {!isLogin && (
            <div>
              <input
                name="name"
                type="text"
                required
                onChange={handleInputChange}
                value={formData.name}
                disabled={loading}
                className="w-full px-5 py-5 bg-white/90 backdrop-blur-sm border border-white/40 rounded-2xl text-xl placeholder-slate-500 focus:outline-none focus:ring-4 focus:ring-blue-400 focus:border-transparent transition-all shadow-lg"
                placeholder="Full Name"
              />
            </div>
          )}
          
          <div>
            <input
              name="email"
              type="email"
              required
              onChange={handleInputChange}
              value={formData.email}
              disabled={loading}
              className="w-full px-5 py-5 bg-white/90 backdrop-blur-sm border border-white/40 rounded-2xl text-xl placeholder-slate-500 focus:outline-none focus:ring-4 focus:ring-blue-400 focus:border-transparent transition-all shadow-lg"
              placeholder="Email Address"
            />
          </div>
          
          <div>
            <input
              name="password"
              type="password"
              required
              onChange={handleInputChange}
              value={formData.password}
              disabled={loading}
              className="w-full px-5 py-5 bg-white/90 backdrop-blur-sm border border-white/40 rounded-2xl text-xl placeholder-slate-500 focus:outline-none focus:ring-4 focus:ring-blue-400 focus:border-transparent transition-all shadow-lg"
              placeholder="Password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-6 px-8 text-xl font-black rounded-2xl bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 focus:outline-none focus:ring-4 focus:ring-blue-400 disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-1"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {isLogin ? 'Signing In...' : 'Creating Account...'}
              </span>
            ) : (
              isLogin ? 'Sign In' : 'Sign Up'
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/30" />
          </div>
          <div className="relative flex justify-center">
            <span className="px-6 py-2 bg-white/10 backdrop-blur-sm text-slate-400 font-semibold rounded-xl">
              Or continue with
            </span>
          </div>
        </div>

        {/* Social Buttons */}
        <div className="grid grid-cols-3 gap-4">
          {['google', 'facebook', 'apple'].map((provider) => (
            <button
              key={provider}
              type="button"
              onClick={() => handleSocialLogin(provider)}
              disabled={loading}
              className="group relative p-5 bg-white rounded-2xl shadow-xl hover:shadow-2xl border border-white/30 hover:border-blue-300 transition-all duration-300 hover:-translate-y-2 disabled:opacity-50"
            >
              <div className="w-10 h-10 mx-auto mb-2 group-hover:scale-110 transition-transform">
                {provider === 'google' && (
                  <svg viewBox="0 0 24 24" className="w-full h-full">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                )}
                {provider === 'facebook' && (
                  <svg fill="#1877F2" viewBox="0 0 24 24" className="w-full h-full">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                )}
                {provider === 'apple' && (
                  <svg fill="#000" viewBox="0 0 24 24" className="w-full h-full">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Auth;
