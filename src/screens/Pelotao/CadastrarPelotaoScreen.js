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

const CadastrarPelotaoScreen = ({ navigation }) => {
  const [nome, setNome] = useState('');
  const [codigo, setCodigo] = useState('');
  const [responsavel, setResponsavel] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    setLoading(true);
    console.log('Saving Pelotao:', { nome, codigo, responsavel });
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
          <Text style={styles.title}>Cadastrar novo Pelotão:</Text>

          <StandardTextInput
            label="Nome"
            value={nome}
            onChangeText={setNome}
            placeholder="Informe o nome do pelotão"
          />

          <StandardTextInput
            label="Código"
            value={codigo}
            onChangeText={setCodigo}
            placeholder="Informe o código do pelotão"
          />

          <StandardTextInput
            label="Responsável"
            value={responsavel}
            onChangeText={setResponsavel}
            placeholder="Informe o nome do responsável"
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
    marginTop: Metrics.spacingSmall,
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

export default CadastrarPelotaoScreen;

