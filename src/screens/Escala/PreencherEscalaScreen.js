import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Button from '../../components/common/Button';
import StandardTextInput from '../../components/common/TextInput';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';

// Placeholder for navigation hook or props
// import { useNavigation } from '@react-navigation/native';

const PreencherEscalaScreen = ({ navigation }) => {
  // const navigation = useNavigation();
  const [tipo, setTipo] = useState('');
  const [local, setLocal] = useState('');
  const [data, setData] = useState(''); // Consider using a DatePicker component
  const [hora, setHora] = useState(''); // Consider using a TimePicker component
  const [responsavel, setResponsavel] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    setLoading(true);
    console.log('Saving Escala:', { tipo, local, data, hora, responsavel });
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      navigation.goBack(); // Navigate back after saving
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
          <Text style={styles.title}>Preencher Serviço:</Text>

          {/* Replace with Picker or custom dropdown */}
          <StandardTextInput
            label="Tipo"
            value={tipo}
            onChangeText={setTipo}
            placeholder="Selecione o tipo"
          />

          {/* Replace with Picker or custom dropdown */}
          <StandardTextInput
            label="Local"
            value={local}
            onChangeText={setLocal}
            placeholder="Selecione o local"
          />

          {/* Replace with DatePicker */}
          <StandardTextInput
            label="Data"
            value={data}
            onChangeText={setData}
            placeholder="Selecione a data"
            keyboardType="numeric" // Basic placeholder
          />

          {/* Replace with TimePicker */}
          <StandardTextInput
            label="Hora"
            value={hora}
            onChangeText={setHora}
            placeholder="Selecione a hora"
            keyboardType="numeric" // Basic placeholder
          />

          <StandardTextInput
            label="Responsável"
            value={responsavel}
            onChangeText={setResponsavel}
            placeholder="Digite o nome do responsável"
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
              disabled={loading}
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
    marginTop: Metrics.spacingSmall, // Add some top margin
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Metrics.spacingLarge,
    marginBottom: Metrics.spacingMedium,
  },
  button: {
    flex: 1,
    marginHorizontal: Metrics.spacingSmall, // Add horizontal space between buttons
  },
});

export default PreencherEscalaScreen;

