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

const CadastrarMissaoScreen = ({ navigation }) => {
  const [nome, setNome] = useState('');
  const [dataInicio, setDataInicio] = useState(null); // State for start date
  const [dataTermino, setDataTermino] = useState(null); // State for end date
  const [loading, setLoading] = useState(false); // Corrected initial state

  const [showInicioPicker, setShowInicioPicker] = useState(false);
  const [showTerminoPicker, setShowTerminoPicker] = useState(false);

  // --- Date Picker Handlers ---
  const onChangeInicio = (event, selectedDate) => {
    const currentDate = selectedDate || dataInicio; // Keep current date if selection is cancelled (Android)
    setShowInicioPicker(Platform.OS === 'ios'); // Keep picker open on iOS until dismissed
    setDataInicio(currentDate);
    // Optional: Automatically set end date picker if start date is after end date
    if (dataTermino && currentDate > dataTermino) {
        setDataTermino(currentDate);
    }
  };

  const onChangeTermino = (event, selectedDate) => {
    const currentDate = selectedDate || dataTermino;
    setShowTerminoPicker(Platform.OS === 'ios');
    setDataTermino(currentDate);
  };

  const showInicioDatepicker = () => {
    setShowInicioPicker(true);
  };

  const showTerminoDatepicker = () => {
    if (!dataInicio) {
      alert('Por favor, selecione a data de início primeiro.');
      return;
    }
    setShowTerminoPicker(true);
  };

  const handleSave = () => {
    if (!nome || !dataInicio || !dataTermino) {
        alert('Por favor, preencha todos os campos, incluindo as datas.');
        return;
    }
    setLoading(true);
    console.log('Saving Missao:', {
      nome,
      dataInicio: dataInicio?.toISOString().split('T')[0], // Format as YYYY-MM-DD
      dataTermino: dataTermino?.toISOString().split('T')[0], // Format as YYYY-MM-DD
    });
    setTimeout(() => {
      setLoading(false);
      navigation.goBack();
    }, 1500);
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  // Helper to format date for display
  const formatDate = (date) => {
    return date ? date.toLocaleDateString('pt-BR') : 'Selecione a data';
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <Text style={styles.title}>Cadastrar nova Missão:</Text>

          <StandardTextInput
            label="Nome da Missão"
            value={nome}
            onChangeText={setNome}
            placeholder="Informe o nome da Missão"
            style={styles.inputSpacing} // Add margin bottom
          />

          {/* Data de Início Input */}
          <View style={styles.inputSpacing}> 
            <Text style={styles.label}>Data de Início</Text>
            <TouchableOpacity onPress={showInicioDatepicker} style={styles.dateInput}> 
              <Text style={[styles.dateText, !dataInicio && styles.datePlaceholder]}>
                {formatDate(dataInicio)}
              </Text>
            </TouchableOpacity>
            {showInicioPicker && (
              <DateTimePicker
                testID="inicioDateTimePicker"
                value={dataInicio || new Date()} // Default to today if null
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onChangeInicio}
                // minimumDate={new Date()} // Optional: Prevent selecting past dates
              />
            )}
          </View>

          {/* Data de Término Input */}
          <View style={styles.inputSpacing}>
            <Text style={styles.label}>Data de Término</Text>
            <TouchableOpacity onPress={showTerminoDatepicker} style={styles.dateInput}>
              <Text style={[styles.dateText, !dataTermino && styles.datePlaceholder]}>
                {formatDate(dataTermino)}
              </Text>
            </TouchableOpacity>
            {showTerminoPicker && (
              <DateTimePicker
                testID="terminoDateTimePicker"
                value={dataTermino || dataInicio || new Date()} // Default to start date or today
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onChangeTermino}
                minimumDate={dataInicio || undefined} // Prevent selecting date before start date
              />
            )}
          </View>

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
              disabled={loading || !nome || !dataInicio || !dataTermino} // Disable if fields missing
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

export default CadastrarMissaoScreen;