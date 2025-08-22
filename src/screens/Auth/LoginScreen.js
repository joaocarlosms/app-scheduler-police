import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import Button from '../../components/common/Button';
import StandardTextInput from '../../components/common/TextInput';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';
import { useAuth } from '../../context/AuthContext';
import { AuthService } from '../../services/AuthService';

const LoginScreen = ({ navigation }) => {
  const { signIn, user, loading: authLoading, initialized } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Verificar se usuário já está logado
  useEffect(() => {
    if (initialized && user) {
      console.log('✅ Usuário já logado, redirecionando...');
      navigation.replace('Home');
    }
  }, [user, initialized, navigation]);

  const handleLogin = async () => {
    // Limpar erro anterior
    setError('');

    // Validação básica
    if (!username.trim() || !password.trim()) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    setLoading(true);

    try {
      console.log('🚀 Tentando fazer login...');
      
      // Usar o contexto para fazer login
      const userData = await signIn(username.trim(), password);
      
      console.log('✅ Login realizado com sucesso:', userData.displayName);
      
      // Navegação será feita pelo useEffect quando user for atualizado
      
    } catch (error) {
      console.error('❌ Erro no login:', error);
      
      setError(error.message || 'Erro ao fazer login. Tente novamente.');
      
      // Vibração em caso de erro (opcional)
      // Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Recuperar Senha',
      'Entre em contato com o administrador do sistema para recuperar sua senha.\n\nEmail: admin@policiamilitar.com\nTelefone: (11) 99999-9999',
      [{ text: 'OK' }]
    );
  };

  // Mostrar loading enquanto verifica autenticação
  if (!initialized) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Carregando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo */}
          <Image
            source={require('../../../assets/images/LogoScreen.png')} 
            style={styles.logo}
            resizeMode="contain"
          />
          
          <Text style={styles.title}>Sistema de Agendamento</Text>
          <Text style={styles.subtitle}>Polícia Militar</Text>

          {/* Campos de login */}
          <View style={styles.formContainer}>
            <StandardTextInput
              label="Usuário"
              value={username}
              onChangeText={(text) => {
                setUsername(text);
                setError(''); // Limpar erro ao digitar
              }}
              placeholder="Digite seu usuário"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="default"
              returnKeyType="next"
              editable={!loading}
              error={error && !username.trim() ? 'Campo obrigatório' : null}
            />

            <StandardTextInput
              label="Senha"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setError(''); // Limpar erro ao digitar
              }}
              placeholder="Digite sua senha"
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              editable={!loading}
              error={error && !password.trim() ? 'Campo obrigatório' : null}
            />

            {/* Mostrar erro geral */}
            {error && (username.trim() && password.trim()) && (
              <Text style={styles.errorText}>{error}</Text>
            )}
          </View>

          {/* Botão de login */}
          <Button
            title={loading ? "Entrando..." : "Entrar"}
            onPress={handleLogin}
            loading={loading || authLoading}
            disabled={loading || authLoading || !username.trim() || !password.trim()}
            style={styles.loginButton}
          />

          {/* Link esqueci a senha */}
          <TouchableOpacity 
            onPress={handleForgotPassword}
            disabled={loading}
            style={styles.forgotPasswordContainer}
          >
            <Text style={[
              styles.forgotPasswordText,
              loading && styles.disabledText
            ]}>
              Esqueceu a senha?
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Metrics.spacingLarge,
    paddingVertical: Metrics.spacingXLarge,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: Metrics.spacingLarge,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Metrics.spacingSmall,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Metrics.spacingXLarge,
  },
  formContainer: {
    width: '100%',
    marginBottom: Metrics.spacingMedium,
  },
  errorText: {
    color: Colors.error || '#ff4444',
    fontSize: 14,
    textAlign: 'center',
    marginTop: Metrics.spacingSmall,
    marginBottom: Metrics.spacingSmall,
  },
  loginButton: {
    width: '100%',
    marginBottom: Metrics.spacingMedium,
  },
  forgotPasswordContainer: {
    paddingVertical: Metrics.spacingSmall,
  },
  forgotPasswordText: {
    color: Colors.primary,
    fontSize: 14,
    textAlign: 'center',
  },
  disabledText: {
    opacity: 0.5,
  },
});

export default LoginScreen;