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
import { Picker } from '@react-native-picker/picker';
import Button from '../../components/common/Button';
import StandardTextInput from '../../components/common/TextInput';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';

const CadastrarPatioScreen = ({ route, navigation }) => {
  const vtrData = route.params?.vtrData;
  const [prefixo, setPrefixo] = useState(vtrData?.prefixo || '');
  const [placa, setPlaca] = useState(vtrData?.placa || '');
  const [status, setStatus] = useState(vtrData?.status || 'disponivel');
  const [loading, setLoading] = useState(false);

  const statusOptions = [
    { label: 'Disponível', value: 'disponivel' },
    { label: 'Em Serviço', value: 'em_servico' },
    { label: 'Em Manutenção', value: 'manutencao' },
    { label: 'Baixada', value: 'baixada' }
  ];

  const handleSave = () => {
    if (!prefixo || !placa || !status) {
      alert('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    setLoading(true);
    const vtrData = {
      prefixo,
      placa,
      status
    };

    console.log('Salvando Viatura:', vtrData);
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
          <Text style={styles.title}>Cadastrar nova VTR:</Text>

          <StandardTextInput
            label="Prefixo"
            value={prefixo}
            onChangeText={setPrefixo}
            placeholder="Ex: 8901"
            autoCapitalize="characters"
          />

          <StandardTextInput
            label="Placa"
            value={placa}
            onChangeText={setPlaca}
            placeholder="Ex: ABC1234"
            autoCapitalize="characters"
          />

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Status da Viatura</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={status}
                onValueChange={setStatus}
                style={styles.picker}
              >
                {statusOptions.map((option) => (
                  <Picker.Item 
                    key={option.value} 
                    label={option.label} 
                    value={option.value} 
                  />
                ))}
              </Picker>
            </View>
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
  pickerContainer: {
    marginBottom: Metrics.spacingMedium,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: Colors.border || '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    width: '100%',
    backgroundColor: 'transparent',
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

export default CadastrarPatioScreen;

