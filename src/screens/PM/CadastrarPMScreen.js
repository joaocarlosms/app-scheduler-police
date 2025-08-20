import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import Button from '../../components/common/Button';
import StandardTextInput from '../../components/common/TextInput';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';

const CadastrarPMScreen = ({ route, navigation }) => {
  // Recebe os dados do PM se estiver editando
  const pmData = route.params?.pmData;
  const [nome, setNome] = useState(pmData?.nome || '');
  const [nomeGuerra, setNomeGuerra] = useState(pmData?.nomeGuerra || '');
  const [graduacao, setGraduacao] = useState(pmData?.graduacao || '');
  const [possuiAfastamento, setPossuiAfastamento] = useState(pmData?.possuiAfastamento || false);
  const [tipoAfastamento, setTipoAfastamento] = useState(pmData?.tipoAfastamento || '');
  const [dataInicio, setDataInicio] = useState(pmData?.inicio ? new Date(pmData.inicio) : new Date());
  const [dataFim, setDataFim] = useState(pmData?.termino ? new Date(pmData.termino) : new Date());
  const [showDatePickerInicio, setShowDatePickerInicio] = useState(false);
  const [showDatePickerFim, setShowDatePickerFim] = useState(false);
  const [loading, setLoading] = useState(false);

  const graduacoes = [
    'Coronel',
    'Tenente Coronel',
    'Major',
    'Capitão',
    'Primeiro Tenente',
    'Segundo Tenente',
    'Subtenente',
    'Primeiro Sargento',
    'Segundo Sargento',
    'Terceiro Sargento',
    'Cabo',
    'Soldado',
  ];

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
    'Outros',
  ];

  const formatDate = (date) => {
    return date.toLocaleDateString('pt-BR');
  };

  const handleSave = () => {
    setLoading(true);
    const pmData = {
      nome,
      nomeGuerra,
      graduacao,
      possuiAfastamento,
      ...(possuiAfastamento && {
        afastamento: {
          tipo: tipoAfastamento,
          dataInicio: dataInicio.toISOString(),
          dataFim: dataFim.toISOString(),
        },
      }),
    };

    console.log('Salvando PM:', pmData);
    
    // Simular salvamento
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
          <Text style={styles.title}>Cadastrar novo Policial Militar</Text>

          <StandardTextInput
            label="Nome Completo"
            value={nome}
            onChangeText={setNome}
            placeholder="Digite o nome completo"
          />

          <StandardTextInput
            label="Nome de Guerra"
            value={nomeGuerra}
            onChangeText={setNomeGuerra}
            placeholder="Digite o nome de guerra"
          />

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Graduação</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={graduacao}
                onValueChange={setGraduacao}
                style={styles.picker}
              >
                <Picker.Item label="Selecione a graduação" value="" />
                {graduacoes.map((grad) => (
                  <Picker.Item key={grad} label={grad} value={grad} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Possui Afastamento?</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={possuiAfastamento}
                onValueChange={(value) => {
                  setPossuiAfastamento(value);
                  if (!value) {
                    setTipoAfastamento('');
                  }
                }}
                style={styles.picker}
              >
                <Picker.Item label="Não" value={false} />
                <Picker.Item label="Sim" value={true} />
              </Picker>
            </View>
          </View>

          {possuiAfastamento && (
            <View style={styles.afastamentoContainer}>
              <View style={[styles.pickerContainer, { marginTop: Metrics.spacingMedium }]}>
                <Text style={styles.label}>Tipo de Afastamento</Text>
                <View style={styles.pickerWrapper}>
                  <Picker
                    selectedValue={tipoAfastamento}
                    onValueChange={setTipoAfastamento}
                    style={styles.picker}
                  >
                    <Picker.Item label="Selecione o tipo" value="" />
                    {tiposAfastamento.map((tipo) => (
                      <Picker.Item key={tipo} label={tipo} value={tipo} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.dateContainer}>
                <Text style={styles.label}>Data de Início</Text>
                <TouchableOpacity 
                  style={styles.dateButton}
                  onPress={() => setShowDatePickerInicio(true)}
                >
                  <Text style={styles.dateText}>{formatDate(dataInicio)}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.dateContainer}>
                <Text style={styles.label}>Data de Término</Text>
                <TouchableOpacity 
                  style={styles.dateButton}
                  onPress={() => setShowDatePickerFim(true)}
                >
                  <Text style={styles.dateText}>{formatDate(dataFim)}</Text>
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
                  value={dataFim}
                  mode="date"
                  display="default"
                  onChange={(event, selectedDate) => {
                    setShowDatePickerFim(false);
                    if (selectedDate) {
                      setDataFim(selectedDate);
                    }
                  }}
                />
              )}
            </View>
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
              title={loading ? "Salvando..." : "Salvar"}
              onPress={handleSave}
              type="success"
              style={styles.button}
              disabled={loading || !nome || !nomeGuerra || !graduacao}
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
    zIndex: 1,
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
  afastamentoContainer: {
    marginTop: Metrics.spacingMedium,
    zIndex: 0,
  },
  dateContainer: {
    marginBottom: Metrics.spacingMedium,
  },
  dateButton: {
    borderWidth: 1,
    borderColor: Colors.border || '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
  },
  dateText: {
    fontSize: 16,
    color: Colors.textPrimary,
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

export default CadastrarPMScreen;
