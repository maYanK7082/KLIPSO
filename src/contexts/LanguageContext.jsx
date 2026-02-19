import React, { createContext, useContext, useState, useEffect } from 'react';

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