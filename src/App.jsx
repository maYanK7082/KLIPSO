// App.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Tools from './components/Tools';
import Features from './components/Features';
import HowItWorks from './components/HowItWorks';
import Testimonials from './components/Testimonials';
import Pricing from './components/Pricing';
import Footer from './components/Footer';
import EditorSpace from './components/EditorSpace';
import Login from './components/Login';
import ViralClips from './components/ViralClips';

// Language Context (unchanged)
const languages = {
  en: {
    nav: {
      home: 'Home',
      editor: 'AI Editor',
      viralClips: 'Viral Clips',
      features: 'Features',
      pricing: 'Pricing',
      login: 'Login',
      signup: 'Sign Up',
      logout: 'Logout'
    },
    hero: {
      title: 'Create Viral Content with AI',
      subtitle: 'Klipso transforms your videos into engaging, shareable clips that capture attention and drive engagement',
      ctaEditor: 'Start Editing Now',
      ctaClips: 'Explore Viral Clips'
    },
    features: {
      title: 'Powerful Features',
      subtitle: 'Everything you need to create viral content'
    },
    tools: {
      title: 'AI-Powered Tools',
      subtitle: 'Cutting-edge technology for maximum impact'
    }
  },
  es: {
    nav: {
      home: 'Inicio',
      editor: 'Editor IA',
      viralClips: 'Clips Virales',
      features: 'Características',
      pricing: 'Precios',
      login: 'Iniciar Sesión',
      signup: 'Registrarse',
      logout: 'Cerrar Sesión'
    },
    hero: {
      title: 'Crea Contenido Viral con IA',
      subtitle: 'Klipso transforma tus videos en clips atractivos y compartibles que capturan la atención y generan engagement',
      ctaEditor: 'Comenzar a Editar',
      ctaClips: 'Explorar Clips Virales'
    },
    features: {
      title: 'Características Poderosas',
      subtitle: 'Todo lo que necesitas para crear contenido viral'
    },
    tools: {
      title: 'Herramientas con IA',
      subtitle: 'Tecnología de vanguardia para máximo impacto'
    }
  },
  fr: {
    nav: {
      home: 'Accueil',
      editor: 'Éditeur IA',
      viralClips: 'Clips Viraux',
      features: 'Fonctionnalités',
      pricing: 'Tarifs',
      login: 'Connexion',
      signup: 'S\'inscrire',
      logout: 'Déconnexion'
    },
    hero: {
      title: 'Créez du Contenu Viral avec l\'IA',
      subtitle: 'Klipso transforme vos vidéos en clips engageants et partageables qui captent l\'attention et stimulent l\'engagement',
      ctaEditor: 'Commencer l\'Édition',
      ctaClips: 'Explorer les Clips Viraux'
    },
    features: {
      title: 'Fonctionnalités Puissantes',
      subtitle: 'Tout ce dont vous avez besoin pour créer du contenu viral'
    },
    tools: {
      title: 'Outils Propulsés par l\'IA',
      subtitle: 'Technologie de pointe pour un impact maximum'
    }
  }
};

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  const [translations, setTranslations] = useState(languages.en);

  useEffect(() => {
    const savedLanguage = localStorage.getItem('klipso-language');
    if (savedLanguage && languages[savedLanguage]) {
      setLanguage(savedLanguage);
      setTranslations(languages[savedLanguage]);
    }
  }, []);

  const changeLanguage = (lang) => {
    if (languages[lang]) {
      setLanguage(lang);
      setTranslations(languages[lang]);
      localStorage.setItem('klipso-language', lang);
    }
  };

  const value = {
    language,
    translations,
    changeLanguage,
    availableLanguages: Object.keys(languages)
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

// Theme Context (unchanged)
const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('klipso-theme');
    if (savedTheme) {
      setIsDark(savedTheme === 'dark');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDark(prefersDark);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('klipso-theme', isDark ? 'dark' : 'light');
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  const value = {
    isDark,
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// Main App Component - UPDATED WITH NAVBAR CONTROL
function App() {
  const [currentView, setCurrentView] = useState('landing');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true); // NEW: Navbar visibility state

  // Auto-hide navbar in EditorSpace/ViralClips
  useEffect(() => {
    if (currentView === 'editor' || currentView === 'viral-clips' || isLoggedIn) {
      setShowNavbar(false);
    } else {
      setShowNavbar(true);
    }
  }, [currentView, isLoggedIn]);

  const renderContent = () => {
    switch(currentView) {
      case 'editor':
        return <EditorSpace setCurrentView={setCurrentView} setIsLoggedIn={setIsLoggedIn} />;
      case 'viral-clips':
        return <ViralClips setCurrentView={setCurrentView} />;
      case 'login':
        return <Login setCurrentView={setCurrentView} setIsLoggedIn={setIsLoggedIn} />;
      default:
        return (
          <>
            <Hero setCurrentView={setCurrentView} isLoggedIn={isLoggedIn} />
            <Tools />
            <Features />
            <HowItWorks />
            <Testimonials />
            <Pricing />
          </>
        );
    }
  };

  return (
    <ThemeProvider>
      <LanguageProvider>
        <div className="App">
          {/* CONDITIONAL NAVBAR - Hides in EditorSpace */}
          {showNavbar && (
            <Header 
              currentView={currentView} 
              setCurrentView={setCurrentView} 
              isLoggedIn={isLoggedIn}
              setIsLoggedIn={setIsLoggedIn}
            />
          )}
          
          {/* Content */}
          {renderContent()}
          
          {/* Footer only on landing */}
          {currentView === 'landing' && <Footer />}
        </div>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
