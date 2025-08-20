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

const CadastrarAfastamentoScreen = ({ navigation, route = {} }) => {
  const afastamentoData = route.params?.afastamentoData;

  const [policial, setPolicial] = useState(afastamentoData?.policial || '');
  const [tipo, setTipo] = useState(afastamentoData?.tipo || '');
  const [motivo, setMotivo] = useState(afastamentoData?.motivo || '');
  const [dataInicio, setDataInicio] = useState(
    afastamentoData?.inicio ? new Date(afastamentoData.inicio) : new Date()
  );
  const [dataTermino, setDataTermino] = useState(
    afastamentoData?.termino ? new Date(afastamentoData.termino) : new Date()
  );
  const [showDatePickerInicio, setShowDatePickerInicio] = useState(false);
  const [showDatePickerFim, setShowDatePickerFim] = useState(false);
  const [loading, setLoading] = useState(false);

  const tiposAfastamento = [
    'FÉRIAS',
    'LP',
    'Compensação Mensal',
    'DS',
    'Convalescença médica',
    'LTS',
    'Doação de sangue',
    'Curso',
    'EAP',
    'PAAPM',
    'Outros'
  ];

  const formatDate = (date) => {
    return date.toLocaleDateString('pt-BR');
  };

  const handleSave = () => {
    if (!policial || !tipo || !dataInicio || !dataTermino) {
      alert('Por favor, preencha todos os campos obrigatórios!');
      return;
    }

    if (dataTermino < dataInicio) {
      alert('A data de término não pode ser anterior à data de início!');
      return;
    }

    setLoading(true);
    const afastamentoData = {
      policial,
      tipo,
      motivo,
      inicio: dataInicio.toISOString(),
      termino: dataTermino.toISOString()
    };

    console.log('Salvando Afastamento:', afastamentoData);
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
          
          //puxar do banco de dados os Pms cadastrados la para seleciona-lo,
          //ou editar no cadastro do pm o status e cair automaticamente nos afastamentos
          <StandardTextInput
            label="Nome do Policial"
            value={policial}
            onChangeText={setPolicial}
            placeholder="Digite o nome do policial"
            style={styles.inputSpacing}
          />

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Tipo de Afastamento</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={tipo}
                onValueChange={setTipo}
                style={styles.picker}
              >
                <Picker.Item label="Selecione o tipo" value="" />
                {tiposAfastamento.map((tipoOpcao) => (
                  <Picker.Item key={tipoOpcao} label={tipoOpcao} value={tipoOpcao} />
                ))}
              </Picker>
            </View>
          </View>

          <StandardTextInput
            label="Motivo/Observações"
            value={motivo}
            onChangeText={setMotivo}
            placeholder="Digite o motivo ou observações"
            multiline={true}
            numberOfLines={3}
            style={styles.inputSpacing}
          />

          <View style={styles.dateContainer}>
            <Text style={styles.label}>Data de Início</Text>
            <TouchableOpacity 
              style={styles.dateInput}
              onPress={() => setShowDatePickerInicio(true)}
            >
              <Text style={styles.dateText}>{formatDate(dataInicio)}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.dateContainer}>
            <Text style={styles.label}>Data de Término</Text>
            <TouchableOpacity 
              style={styles.dateInput}
              onPress={() => setShowDatePickerFim(true)}
            >
              <Text style={styles.dateText}>{formatDate(dataTermino)}</Text>
            </TouchableOpacity>
          </View>

          {showDatePickerInicio && (
            <DateTimePicker
              value={dataInicio}
              mode="date"
              display="default"
              onChange={(event, selectedDate) => {
                setShowDatePickerInicio(false);
                if (selectedDate) {
                  setDataInicio(selectedDate);
                }
              }}
            />
          )}

          {showDatePickerFim && (
            <DateTimePicker
              value={dataTermino}
              mode="date"
              display="default"
              onChange={(event, selectedDate) => {
                setShowDatePickerFim(false);
                if (selectedDate) {
                  setDataTermino(selectedDate);
                }
              }}
            />
          )}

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
              disabled={loading || !policial || !tipo || !dataInicio || !dataTermino}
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
  dateContainer: {
    marginBottom: Metrics.spacingMedium,
  },
});

export default CadastrarAfastamentoScreen;