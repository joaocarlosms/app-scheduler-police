import React, { useState } from 'react';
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
} from 'react-native';
import Button from '../../components/common/Button';
import StandardTextInput from '../../components/common/TextInput';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';

// Placeholder for navigation hook
// import { useNavigation } from '@react-navigation/native';

const LoginScreen = ({ navigation }) => { // Receive navigation prop
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // const navigation = useNavigation(); // Use hook if not passed as prop

  const handleLogin = () => {
    setError('');
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      if (username === 'test' && password === 'test') {
        // In a real app, update auth state and navigate
        // For now, navigate directly to Home (assuming AppNavigator handles auth state)
        // This navigation won't work until Home is part of an authenticated stack
        // We'll adjust AppNavigator later to handle auth state properly
        console.log('Login successful, navigating to Home...');
        // navigation.replace('Home'); // Use replace to prevent going back to Login
      } else {
        setError('Usuário ou senha inválidos.');
      }
      setLoading(false);
    }, 1500);
  };

  const handleForgotPassword = () => {
    console.log('Forgot Password pressed');
    // navigation.navigate('ForgotPassword'); // Navigate to Forgot Password screen if it exists
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          {/* Logo Placeholder */}
          <Image
            // source={require('../../../assets/images/logo.png')} // Add actual logo later
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Realizar Login:</Text>

          <StandardTextInput
            label="Usuário"
            value={username}
            onChangeText={setUsername}
            placeholder="Digite seu usuário"
            autoCapitalize="none"
            keyboardType="email-address" // Assuming username is email
            error={error ? ' ' : null} // Show space to maintain layout even without text error
          />

          <StandardTextInput
            label="Senha"
            value={password}
            onChangeText={setPassword}
            placeholder="Digite sua senha"
            secureTextEntry
            error={error}
          />

          <Button
            title="Login"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
            style={styles.loginButton}
          />

          <TouchableOpacity onPress={handleForgotPassword}>
            <Text style={styles.forgotPasswordText}>Esqueceu a senha?</Text>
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
  logo: {
    width: 120,
    height: 120,
    marginBottom: Metrics.spacingXLarge,
    backgroundColor: Colors.surface, // Placeholder background
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Metrics.spacingXLarge,
    textAlign: 'center',
  },
  loginButton: {
    marginTop: Metrics.spacingMedium, // Add margin top to separate from input
  },
  forgotPasswordText: {
    color: Colors.primary,
    marginTop: Metrics.spacingMedium,
    fontSize: 14,
  },
});

export default LoginScreen;

