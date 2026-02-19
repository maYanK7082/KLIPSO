import React, { useState } from 'react';
import { useLanguage } from '../App';

const ViralClips = ({ setCurrentView }) => {
  const { translations } = useLanguage();
  const [selectedClip, setSelectedClip] = useState(null);

  // Mock data for viral clips
  const viralClips = [
    { id: 1, title: 'Trending Dance Move', views: '2.4M', likes: '145K', thumbnail: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=300&h=200&fit=crop' },
    { id: 2, title: 'Cooking Hack', views: '1.8M', likes: '98K', thumbnail: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300&h=200&fit=crop' },
    { id: 3, title: 'Funny Pets Compilation', views: '3.2M', likes: '210K', thumbnail: 'https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=300&h=200&fit=crop' },
    { id: 4, title: 'Travel Moments', views: '1.5M', likes: '87K', thumbnail: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=300&h=200&fit=crop' },
    { id: 5, title: 'Workout Routine', views: '1.2M', likes: '76K', thumbnail: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=200&fit=crop' },
    { id: 6, title: 'Tech Review', views: '890K', likes: '54K', thumbnail: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=300&h=200&fit=crop' },
    { id: 7, title: 'Music Cover', views: '2.1M', likes: '132K', thumbnail: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300&h=200&fit=crop' },
    { id: 8, title: 'Art Process', views: '1.1M', likes: '68K', thumbnail: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=300&h=200&fit=crop' },
  ];

  const useInEditor = (clipId) => {
    setCurrentView('editor');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-indigo-900 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
            Viral Clips Gallery
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Discover trending video clips and use them as inspiration for your next viral content
          </p>
        </div>

        {/* Clips Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {viralClips.map((clip) => (
            <div 
              key={clip.id} 
              className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg card-hover"
              onClick={() => setSelectedClip(clip)}
            >
              <div className="relative">
                <img 
                  src={clip.thumbnail} 
                  alt={clip.title}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-3 right-3 bg-black/70 text-white px-2 py-1 rounded-lg text-sm">
                  {clip.views} views
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-800 dark:text-white mb-2">
                  {clip.title}
                </h3>
                <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400">
                  <span>❤️ {clip.likes} likes</span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      useInEditor(clip.id);
                    }}
                    className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1 rounded-lg transition-colors"
                  >
                    Use in Editor
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
              Create Your Own Viral Content
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6 text-lg">
              Use our AI-powered editor to transform your videos into engaging clips that capture attention
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => setCurrentView('editor')}
                className="btn-primary text-lg px-8 py-4"
              >
                Start Creating Now
              </button>
              <button 
                onClick={() => setCurrentView('landing')}
                className="btn-secondary text-lg px-8 py-4"
              >
                Learn More Features
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Back to Editor Button */}
      <div className="fixed bottom-6 right-6">
        <button 
          onClick={() => setCurrentView('editor')}
          className="bg-indigo-500 hover:bg-indigo-600 text-white p-4 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110 pulse-glow"
          title="Back to Editor"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ViralClips;