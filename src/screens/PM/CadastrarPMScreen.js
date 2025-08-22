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
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import Button from '../../components/common/Button';
import StandardTextInput from '../../components/common/TextInput';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';
import { PMService } from '../../services/PMService';

const CadastrarPMScreen = ({ route, navigation }) => {
  // Recebe os dados do PM se estiver editando
  const pmData = route.params?.pmData;
  const isEditing = !!pmData;
  
  const [nome, setNome] = useState(pmData?.nome || '');
  const [nomeGuerra, setNomeGuerra] = useState(pmData?.nomeGuerra || '');
  const [graduacao, setGraduacao] = useState(pmData?.graduacao || '');
  const [possuiAfastamento, setPossuiAfastamento] = useState(pmData?.possuiAfastamento || false);
  const [tipoAfastamento, setTipoAfastamento] = useState(pmData?.afastamento?.tipo || '');
  const [dataInicio, setDataInicio] = useState(
    pmData?.afastamento?.dataInicio ? new Date(pmData.afastamento.dataInicio) : new Date()
  );
  const [dataFim, setDataFim] = useState(
    pmData?.afastamento?.dataFim ? new Date(pmData.afastamento.dataFim) : new Date()
  );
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

  const validateFields = () => {
    if (!nome.trim()) {
      Alert.alert('Erro', 'Nome completo é obrigatório.');
      return false;
    }

    if (!nomeGuerra.trim()) {
      Alert.alert('Erro', 'Nome de guerra é obrigatório.');
      return false;
    }

    if (!graduacao) {
      Alert.alert('Erro', 'Graduação é obrigatória.');
      return false;
    }

    if (possuiAfastamento) {
      if (!tipoAfastamento) {
        Alert.alert('Erro', 'Tipo de afastamento é obrigatório.');
        return false;
      }

      if (dataFim <= dataInicio) {
        Alert.alert('Erro', 'Data de término deve ser posterior à data de início.');
        return false;
      }
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateFields()) {
      return;
    }

    setLoading(true);
    
    try {
      // Preparar dados para salvar
      const pmDataToSave = {
        nome: nome.trim(),
        nomeGuerra: nomeGuerra.trim(),
        graduacao,
        possuiAfastamento,
      };

      // Adicionar dados de afastamento se necessário
      if (possuiAfastamento) {
        pmDataToSave.afastamento = {
          tipo: tipoAfastamento,
          dataInicio: dataInicio.toISOString(),
          dataFim: dataFim.toISOString(),
        };
      }

      let result;
      
      if (isEditing) {
        // Atualizar PM existente
        await PMService.updatePM(pmData.id, pmDataToSave);
        result = 'atualizado';
      } else {
        // Criar novo PM
        await PMService.createPM(pmDataToSave);
        result = 'cadastrado';
      }

      Alert.alert(
        'Sucesso', 
        `Policial Militar ${result} com sucesso!`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );

    } catch (error) {
      console.error('❌ Erro ao salvar PM:', error);
      
      Alert.alert(
        'Erro',
        error.message || 'Ocorreu um erro ao tentar salvar. Por favor, tente novamente.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancelar',
      'Tem certeza que deseja cancelar? Os dados não salvos serão perdidos.',
      [
        { text: 'Continuar editando', style: 'cancel' },
        { text: 'Cancelar', style: 'destructive', onPress: () => navigation.goBack() }
      ]
    );
  };

  const handleDateChange = (event, selectedDate, isStartDate) => {
    if (isStartDate) {
      setShowDatePickerInicio(false);
      if (selectedDate) {
        setDataInicio(selectedDate);
        // Se a data de fim for anterior à nova data de início, ajusta
        if (selectedDate >= dataFim) {
          const newEndDate = new Date(selectedDate);
          newEndDate.setDate(selectedDate.getDate() + 1);
          setDataFim(newEndDate);
        }
      }
    } else {
      setShowDatePickerFim(false);
      if (selectedDate) {
        setDataFim(selectedDate);
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <Text style={styles.title}>
            {isEditing ? 'Editar Policial Militar' : 'Cadastrar novo Policial Militar'}
          </Text>

          <StandardTextInput
            label="Nome Completo *"
            value={nome}
            onChangeText={setNome}
            placeholder="Digite o nome completo"
            maxLength={100}
          />

          <StandardTextInput
            label="Nome de Guerra *"
            value={nomeGuerra}
            onChangeText={setNomeGuerra}
            placeholder="Digite o nome de guerra"
            maxLength={50}
          />

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Graduação *</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={graduacao}
                onValueChange={setGraduacao}
                style={styles.picker}
                enabled={!loading}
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
                enabled={!loading}
              >
                <Picker.Item label="Não" value={false} />
                <Picker.Item label="Sim" value={true} />
              </Picker>
            </View>
          </View>

          {possuiAfastamento && (
            <View style={styles.afastamentoContainer}>
              <View style={[styles.pickerContainer, { marginTop: Metrics.spacingMedium }]}>
                <Text style={styles.label}>Tipo de Afastamento *</Text>
                <View style={styles.pickerWrapper}>
                  <Picker
                    selectedValue={tipoAfastamento}
                    onValueChange={setTipoAfastamento}
                    style={styles.picker}
                    enabled={!loading}
                  >
                    <Picker.Item label="Selecione o tipo" value="" />
                    {tiposAfastamento.map((tipo) => (
                      <Picker.Item key={tipo} label={tipo} value={tipo} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.dateContainer}>
                <Text style={styles.label}>Data de Início *</Text>
                <TouchableOpacity 
                  style={[styles.dateButton, loading && styles.disabled]}
                  onPress={() => !loading && setShowDatePickerInicio(true)}
                  disabled={loading}
                >
                  <Text style={[styles.dateText, loading && styles.disabledText]}>
                    {formatDate(dataInicio)}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.dateContainer}>
                <Text style={styles.label}>Data de Término *</Text>
                <TouchableOpacity 
                  style={[styles.dateButton, loading && styles.disabled]}
                  onPress={() => !loading && setShowDatePickerFim(true)}
                  disabled={loading}
                >
                  <Text style={[styles.dateText, loading && styles.disabledText]}>
                    {formatDate(dataFim)}
                  </Text>
                </TouchableOpacity>
              </View>

              {showDatePickerInicio && (
                <DateTimePicker
                  value={dataInicio}
                  mode="date"
                  display="default"
                  onChange={(event, selectedDate) => handleDateChange(event, selectedDate, true)}
                  minimumDate={new Date()}
                />
              )}

              {showDatePickerFim && (
                <DateTimePicker
                  value={dataFim}
                  mode="date"
                  display="default"
                  onChange={(event, selectedDate) => handleDateChange(event, selectedDate, false)}
                  minimumDate={dataInicio}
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
              title={loading ? "Salvando..." : isEditing ? "Atualizar" : "Salvar"}
              onPress={handleSave}
              type="success"
              style={styles.button}
              disabled={loading || !nome.trim() || !nomeGuerra.trim() || !graduacao}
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
  disabled: {
    backgroundColor: '#f5f5f5',
    borderColor: '#ccc',
  },
  disabledText: {
    color: '#999',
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