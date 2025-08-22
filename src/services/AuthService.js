// services/AuthService.js
import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc,
  collection,
  query,
  where,
  getDocs
} from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import AsyncStorage from '@react-native-async-storage/async-storage';

class AuthService {
  constructor() {
    this.currentUser = null;
    this.authListeners = [];
  }

  /**
   * Criar usuário padrão para desenvolvimento
   * USAR APENAS UMA VEZ PARA CRIAR O USUÁRIO INICIAL
   */
  async createDefaultUser() {
    try {
      const defaultUser = {
        email: 'sgteduardo@policiamilitar.com',
        password: 'PM@2025#Eduardo$', // Senha gerada aleatoriamente
        username: 'sgteduardo',
        displayName: 'Sgt Eduardo',
        role: 'admin'
      };

      console.log('🚀 Criando usuário padrão...');
      
      // Criar usuário no Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        defaultUser.email, 
        defaultUser.password
      );

      // Atualizar perfil
      await updateProfile(userCredential.user, {
        displayName: defaultUser.displayName
      });

      // Salvar dados adicionais no Firestore
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        uid: userCredential.user.uid,
        email: defaultUser.email,
        username: defaultUser.username,
        displayName: defaultUser.displayName,
        role: defaultUser.role,
        createdAt: new Date().toISOString(),
        isActive: true
      });

      console.log('✅ Usuário padrão criado com sucesso!');
      console.log('📧 Email:', defaultUser.email);
      console.log('🔑 Senha:', defaultUser.password);
      console.log('👤 Username:', defaultUser.username);

      return userCredential.user;
    } catch (error) {
      console.error('❌ Erro ao criar usuário padrão:', error);
      throw error;
    }
  }

  /**
   * Login com username ou email
   * @param {string} usernameOrEmail - Username ou email
   * @param {string} password - Senha
   */
  async signIn(usernameOrEmail, password) {
    try {
      let email = usernameOrEmail;

      // Se não é um email, buscar pelo username
      if (!usernameOrEmail.includes('@')) {
        email = await this.getEmailByUsername(usernameOrEmail);
      }

      // Fazer login no Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Buscar dados adicionais do usuário
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      let userData = userCredential.user;

      if (userDoc.exists()) {
        userData = { ...userCredential.user, ...userDoc.data() };
      }

      // Salvar dados do usuário localmente
      await AsyncStorage.setItem('user', JSON.stringify({
        uid: userData.uid,
        email: userData.email,
        displayName: userData.displayName,
        username: userData.username,
        role: userData.role
      }));

      this.currentUser = userData;
      
      console.log('✅ Login realizado com sucesso:', userData.displayName);
      return userData;

    } catch (error) {
      console.error('❌ Erro no login:', error);
      
      // Tratar erros específicos do Firebase
      let errorMessage = 'Erro ao fazer login. Tente novamente.';
      
      switch (error.code) {
        case 'auth/user-not-found':
          errorMessage = 'Usuário não encontrado.';
          break;
        case 'auth/wrong-password':
          errorMessage = 'Senha inválida.';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Email inválido.';
          break;
        case 'auth/user-disabled':
          errorMessage = 'Usuário desabilitado.';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Muitas tentativas. Tente novamente mais tarde.';
          break;
        case 'auth/network-request-failed':
          errorMessage = 'Erro de conexão. Verifique sua internet.';
          break;
        default:
          if (error.message.includes('username')) {
            errorMessage = error.message;
          }
      }
      
      throw new Error(errorMessage);
    }
  }

  /**
   * Buscar email pelo username
   * @param {string} username 
   * @returns {string} email
   */
  async getEmailByUsername(username) {
    try {
      const q = query(
        collection(db, 'users'),
        where('username', '==', username.toLowerCase())
      );
      
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        throw new Error('Usuário não encontrado');
      }
      
      const userDoc = querySnapshot.docs[0];
      return userDoc.data().email;
      
    } catch (error) {
      console.error('❌ Erro ao buscar usuário:', error);
      throw new Error('Usuário não encontrado');
    }
  }

  /**
   * Logout
   */
  async signOut() {
    try {
      await signOut(auth);
      await AsyncStorage.removeItem('user');
      this.currentUser = null;
      console.log('✅ Logout realizado com sucesso');
    } catch (error) {
      console.error('❌ Erro no logout:', error);
      throw error;
    }
  }

  /**
   * Verificar se usuário está logado
   */
  async getCurrentUser() {
    try {
      // Verificar AsyncStorage primeiro
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        this.currentUser = JSON.parse(userData);
        return this.currentUser;
      }
      
      // Verificar Firebase Auth
      return new Promise((resolve) => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
          if (user) {
            // Buscar dados adicionais
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists()) {
              const fullUserData = { ...user, ...userDoc.data() };
              await AsyncStorage.setItem('user', JSON.stringify(fullUserData));
              this.currentUser = fullUserData;
              resolve(fullUserData);
            } else {
              resolve(user);
            }
          } else {
            this.currentUser = null;
            resolve(null);
          }
          unsubscribe();
        });
      });
    } catch (error) {
      console.error('❌ Erro ao verificar usuário atual:', error);
      return null;
    }
  }

  /**
   * Escutar mudanças de autenticação
   */
  onAuthStateChanged(callback) {
    return onAuthStateChanged(auth, callback);
  }

  /**
   * Enviar email de recuperação de senha
   */
  async sendPasswordResetEmail(email) {
    try {
      await sendPasswordResetEmail(auth, email);
      console.log('✅ Email de recuperação enviado');
    } catch (error) {
      console.error('❌ Erro ao enviar email de recuperação:', error);
      throw error;
    }
  }

  /**
   * Verificar se é admin
   */
  isAdmin() {
    return this.currentUser?.role === 'admin';
  }

  /**
   * Atualizar perfil do usuário
   */
  async updateUserProfile(updates) {
    try {
      if (this.currentUser) {
        await setDoc(doc(db, 'users', this.currentUser.uid), updates, { merge: true });
        
        // Atualizar dados locais
        this.currentUser = { ...this.currentUser, ...updates };
        await AsyncStorage.setItem('user', JSON.stringify(this.currentUser));
        
        console.log('✅ Perfil atualizado com sucesso');
      }
    } catch (error) {
      console.error('❌ Erro ao atualizar perfil:', error);
      throw error;
    }
  }
}

// Criar instância singleton
const authServiceInstance = new AuthService();

// Exportar instância singleton
export { authServiceInstance as AuthService };
export default authServiceInstance;