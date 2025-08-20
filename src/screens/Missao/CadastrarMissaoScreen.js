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
import { Picker } from '@react-native-picker/picker';
import Button from '../../components/common/Button';
import StandardTextInput from '../../components/common/TextInput';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';

const CadastrarMissaoScreen = ({ route, navigation }) => {
  const missaoData = route.params?.missaoData;
  
  const [nome, setNome] = useState(missaoData?.nome || '');
  const [descricao, setDescricao] = useState(missaoData?.descricao || '');
  const [local, setLocal] = useState(missaoData?.local || '');
  const [dataInicio, setDataInicio] = useState(missaoData?.inicio ? new Date(missaoData.inicio) : null);
  const [dataTermino, setDataTermino] = useState(missaoData?.termino ? new Date(missaoData.termino) : null);
  const [status, setStatus] = useState(missaoData?.status || 'planejada');
  const [loading, setLoading] = useState(false);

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

  const statusOptions = [
    { label: 'Planejada', value: 'planejada' },
    { label: 'Em Andamento', value: 'em_andamento' },
    { label: 'Concluída', value: 'concluida' },
    { label: 'Cancelada', value: 'cancelada' }
  ];

  const handleSave = () => {
    if (!nome || !descricao || !local || !dataInicio || !dataTermino) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    if (dataTermino < dataInicio) {
      alert('A data de término não pode ser anterior à data de início.');
      return;
    }

    setLoading(true);
    const missaoData = {
      nome,
      descricao,
      local,
      inicio: dataInicio.toISOString(),
      termino: dataTermino.toISOString(),
      status
    };

    console.log('Salvando Missão:', missaoData);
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
            placeholder="Digite o nome da missão"
            style={styles.inputSpacing}
          />

          <StandardTextInput
            label="Descrição"
            value={descricao}
            onChangeText={setDescricao}
            placeholder="Digite a descrição da missão"
            multiline={true}
            numberOfLines={3}
            style={styles.inputSpacing}
          />

          <StandardTextInput
            label="Local"
            value={local}
            onChangeText={setLocal}
            placeholder="Digite o local da missão"
            style={styles.inputSpacing}
          />

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Status da Missão</Text>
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
  pickerContainer: {
    marginBottom: Metrics.spacingMedium,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Metrics.cornerRadiusSmall,
    backgroundColor: Colors.inputBackground,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    width: '100%',
    backgroundColor: 'transparent',
  },
});

export default CadastrarMissaoScreen;