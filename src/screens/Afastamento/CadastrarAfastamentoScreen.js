import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity, // Import TouchableOpacity
} from 'react-native';
import Button from '../../components/common/Button';
import StandardTextInput from '../../components/common/TextInput';
import DateTimePicker from '@react-native-community/datetimepicker';

const Colors = {
  background: '#F5F5F5',
  textPrimary: '#333333',
  textSecondary: '#555555',
  textHint: '#888888',
  border: '#CCCCCC',
  primary: '#007AFF', // Example primary color
  danger: '#FF3B30',
  success: '#34C759',
  inputBackground: '#FFFFFF',
};

const Metrics = {
  spacingSmall: 8,
  spacingMedium: 16,
  spacingLarge: 24,
  cornerRadiusSmall: 4,
  borderWidth: 1,
};

const CadastrarAfastamentoScreen = ({ navigation }) => {
  const [nome, setNome] = useState('');
  const [loading, setLoading] = useState(false); // Corrected initial state

  const handleSave = () => {
    if (!nome) {
        alert('Por favor, preencha todos os campos!');
        return;
    }
    setLoading(true);
    console.log('Saving Missao:', {
      nome
    });
    setTimeout(() => {
      setLoading(false);
      navigation.goBack();
    }, 1500);
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <Text style={styles.title}>Cadastrar novo Afastamento:</Text>

          <StandardTextInput
            label="Nome do Afastamento"
            value={nome}
            onChangeText={setNome}
            placeholder="Informe o nome do Afastamento"
            style={styles.inputSpacing} // Add margin bottom
          />

          <View style={styles.buttonContainer}>
            <Button
              title="Cancelar"
              onPress={handleCancel}
              type="danger"
              style={styles.button}
              disabled={loading}
            />
            <Button
              title="Salvar"
              onPress={handleSave}
              type="success"
              style={styles.button}
              loading={loading}
              disabled={loading || !nome} // Disable if fields missing
            />
          </View>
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
    paddingHorizontal: Metrics.spacingLarge,
    paddingVertical: Metrics.spacingMedium,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Metrics.spacingLarge,
    marginTop: Metrics.spacingSmall,
  },
  inputSpacing: {
      marginBottom: Metrics.spacingMedium, // Add space below inputs/date pickers
  },
  label: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Metrics.spacingSmall / 2,
    fontWeight: '500',
  },
  dateInput: {
    backgroundColor: Colors.inputBackground,
    borderWidth: Metrics.borderWidth,
    borderColor: Colors.border,
    borderRadius: Metrics.cornerRadiusSmall,
    paddingVertical: Metrics.spacingMedium,
    paddingHorizontal: Metrics.spacingMedium,
    justifyContent: 'center',
  },
  dateText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  datePlaceholder: {
      color: Colors.textHint,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Metrics.spacingLarge,
    marginBottom: Metrics.spacingMedium,
  },
  button: {
    flex: 1,
    marginHorizontal: Metrics.spacingSmall,
  },
});

export default CadastrarAfastamentoScreen;