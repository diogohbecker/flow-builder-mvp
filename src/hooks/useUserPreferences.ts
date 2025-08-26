import { useState, useEffect } from 'react';

interface UserPreferences {
  fieldDeletionUX: 'popup' | 'confirmation_bar';
  autoSaveInterval: number;
  language: 'en' | 'pt' | 'es';
  timezone: string;
  notifications: {
    email: boolean;
    push: boolean;
    desktop: boolean;
  };
  sidebarCollapsed: boolean;

}

const DEFAULT_PREFERENCES: UserPreferences = {
  fieldDeletionUX: 'confirmation_bar',
  autoSaveInterval: 2000,
  language: 'en',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  notifications: {
    email: true,
    push: true,
    desktop: false,
  },
  sidebarCollapsed: false,

};

const STORAGE_KEY = 'flow-builder-user-preferences';

export const useUserPreferences = () => {
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [isLoaded, setIsLoaded] = useState(false);

  // Carregar preferências do localStorage na inicialização
  useEffect(() => {
    try {
      const storedPreferences = localStorage.getItem(STORAGE_KEY);
      if (storedPreferences) {
        const parsed = JSON.parse(storedPreferences) as Partial<UserPreferences>;
        setPreferences(prev => ({ 
          ...prev, 
          ...parsed,
          // Garantir que a sidebar comece sempre visível na primeira vez
          sidebarCollapsed: parsed.sidebarCollapsed ?? false 
        }));
      } else {
        // Se não há preferências salvas, garantir que a sidebar comece visível
        setPreferences(prev => ({ ...prev, sidebarCollapsed: false }));
      }
    } catch (error) {
      console.warn('Failed to load user preferences:', error);
      // Em caso de erro, garantir que a sidebar comece visível
      setPreferences(prev => ({ ...prev, sidebarCollapsed: false }));
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Salvar preferências no localStorage sempre que mudarem
  const updatePreferences = (updates: Partial<UserPreferences>) => {
    const newPreferences = { ...preferences, ...updates };
    setPreferences(newPreferences);
    
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newPreferences));
    } catch (error) {
      console.warn('Failed to save user preferences:', error);
    }
  };

  // Função específica para alternar o tipo de UX de exclusão de campo
  const toggleFieldDeletionUX = () => {
    const newUX = preferences.fieldDeletionUX === 'popup' ? 'confirmation_bar' : 'popup';
    updatePreferences({ fieldDeletionUX: newUX });
  };

  // Toggle sidebar
  const toggleSidebar = () => {
    updatePreferences({ sidebarCollapsed: !preferences.sidebarCollapsed });
  };





  // Reset para padrões
  const resetPreferences = () => {
    setPreferences(DEFAULT_PREFERENCES);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn('Failed to reset user preferences:', error);
    }
  };

  return {
    preferences,
    updatePreferences,
    toggleFieldDeletionUX,
    toggleSidebar,
    resetPreferences,
    isLoaded
  };
};

export type { UserPreferences };
