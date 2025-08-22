// context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthService } from '../services/AuthService';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      setLoading(true);
      
      // Verificar usuário atual
      const currentUser = await AuthService.getCurrentUser();
      setUser(currentUser);
      
      // Escutar mudanças de autenticação
      const unsubscribe = AuthService.onAuthStateChanged((firebaseUser) => {
        if (firebaseUser && !user) {
          // Se há um usuário no Firebase mas não no contexto, atualizar
          loadUserData(firebaseUser);
        } else if (!firebaseUser && user) {
          // Se não há usuário no Firebase, limpar contexto
          setUser(null);
        }
      });

      setInitialized(true);
      return unsubscribe;
      
    } catch (error) {
      console.error('❌ Erro ao inicializar auth:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const loadUserData = async (firebaseUser) => {
    try {
      const userData = await AuthService.getCurrentUser();
      setUser(userData);
    } catch (error) {
      console.error('❌ Erro ao carregar dados do usuário:', error);
      setUser(firebaseUser); // Usar dados básicos do Firebase
    }
  };

  const signIn = async (usernameOrEmail, password) => {
    try {
      setLoading(true);
      const userData = await AuthService.signIn(usernameOrEmail, password);
      setUser(userData);
      return userData;
    } catch (error) {
      console.error('❌ Erro no login (contexto):', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      await AuthService.signOut();
      setUser(null);
    } catch (error) {
      console.error('❌ Erro no logout (contexto):', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const isAuthenticated = () => {
    return !!user;
  };

  const isAdmin = () => {
    return user?.role === 'admin';
  };

  const updateProfile = async (updates) => {
    try {
      await AuthService.updateUserProfile(updates);
      setUser(prev => ({ ...prev, ...updates }));
    } catch (error) {
      console.error('❌ Erro ao atualizar perfil (contexto):', error);
      throw error;
    }
  };

  const value = {
    user,
    loading,
    initialized,
    signIn,
    signOut,
    isAuthenticated,
    isAdmin,
    updateProfile,
    // Funções de utilidade
    getUserDisplayName: () => user?.displayName || user?.username || 'Usuário',
    getUserRole: () => user?.role || 'user',
    getUserId: () => user?.uid,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;