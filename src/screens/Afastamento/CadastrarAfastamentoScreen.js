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
  Alert,
} from 'react-native';
import Button from '../../components/common/Button';
import StandardTextInput from '../../components/common/TextInput';
import Select from '../../components/common/Select';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';
import { AfastamentoService } from '../../services/AfastamentoService';

const CadastrarAfastamentoScreen = ({ navigation, route = {} }) => {
  const afastamentoData = route.params?.afastamentoData;
  
  console.log('📄 Dados recebidos para edição:', afastamentoData);

  const [nomePolicial, setNomePolicial] = useState(afastamentoData?.nomePolicial || '');
  const [tipo, setTipo] = useState(afastamentoData?.tipo || '');
  const [dataInicio, setDataInicio] = useState(
    afastamentoData?.dataInicio ? new Date(afastamentoData.dataInicio) : null
  );
  const [dataTermino, setDataTermino] = useState(
    afastamentoData?.dataFim ? new Date(afastamentoData.dataFim) : null
  );
  const [showDatePickerInicio, setShowDatePickerInicio] = useState(false);
  const [showDatePickerFim, setShowDatePickerFim] = useState(false);
  const [loading, setLoading] = useState(false);

  const tiposAfastamentoOptions = [
    { label: 'Férias', value: 'FERIAS' },
    { label: 'Licença Prêmio', value: 'LP' },
    { label: 'Compensação Mensal', value: 'COMPENSACAO_MENSAL' },
    { label: 'Dispensa de Serviço', value: 'DS' },
    { label: 'Convalescença Médica', value: 'CONVALESCENCA_MEDICA' },
    { label: 'Licença para Tratamento de Saúde', value: 'LTS' },
    { label: 'Doação de Sangue', value: 'DOACAO_SANGUE' },
    { label: 'Curso', value: 'CURSO' },
    { label: 'Exercício de Apresentação Periódica', value: 'EAP' },
    { label: 'PAAPM', value: 'PAAPM' },
    { label: 'Outros', value: 'OUTROS' }
  ];

  const formatDate = (date) => {
    return date ? date.toLocaleDateString('pt-BR') : 'Selecione a data';
  };

  const handleSave = async () => {
    try {
      console.log('🔍 Iniciando validações...');
      console.log('Nome Policial:', nomePolicial);
      console.log('Tipo:', tipo);
      console.log('Data Início:', dataInicio);
      console.log('Data Término:', dataTermino);

      if (!nomePolicial || !tipo || !dataInicio || !dataTermino) {
        Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios.');
        return;
      }

      if (dataTermino < dataInicio) {
        Alert.alert('Erro', 'A data de término não pode ser anterior à data de início.');
        return;
      }

      setLoading(true);
      console.log('🚀 Iniciando cadastro de afastamento...');

      const afastamentoDataToSave = {
        nomePolicial,
        tipo,
        dataInicio: dataInicio.toISOString(),
        dataFim: dataTermino.toISOString()
      };

      console.log('📊 Dados do afastamento:', JSON.stringify(afastamentoDataToSave, null, 2));

      if (afastamentoData?.id) {
        console.log('✏️ Atualizando afastamento existente...');
        await AfastamentoService.updateAfastamento(afastamentoData.id, afastamentoDataToSave);
        Alert.alert('Sucesso', 'Afastamento atualizado com sucesso!');
      } else {
        console.log('➕ Criando novo afastamento...');
        const result = await AfastamentoService.createAfastamento(afastamentoDataToSave);
        console.log('✅ Afastamento criado com sucesso:', result);
        Alert.alert('Sucesso', 'Afastamento cadastrado com sucesso!');
        
        // Limpar formulário após criar novo afastamento
        setNomePolicial('');
        setTipo('');
        setDataInicio(null);
        setDataTermino(null);
      }
      navigation.goBack();
    } catch (error) {
      console.error('❌ Erro ao cadastrar afastamento:', error);
      Alert.alert('Erro', error.message || 'Erro ao cadastrar afastamento');
    } finally {
      setLoading(false);
    }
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
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>
            {afastamentoData ? 'Editar Afastamento' : 'Cadastrar Novo Afastamento'}
          </Text>
          
          <StandardTextInput
            label="Nome do Policial"
            value={nomePolicial}
            onChangeText={setNomePolicial}
            placeholder="Digite o nome do policial"
            style={styles.inputSpacing}
          />

          {/* Select para Tipo de Afastamento */}
          <Select
            label="Tipo de Afastamento"
            value={tipo}
            onValueChange={(value) => {
              console.log('Tipo afastamento selecionado:', value);
              setTipo(value);
            }}
            options={tiposAfastamentoOptions}
            placeholder="Selecione o tipo de afastamento"
          />

          {/* Data de Início */}
          <View style={styles.dateContainer}>
            <Text style={styles.label}>Data de Início</Text>
            <TouchableOpacity 
              style={styles.dateInput}
              onPress={() => setShowDatePickerInicio(true)}
            >
              <Text style={[styles.dateText, !dataInicio && styles.datePlaceholder]}>
                {formatDate(dataInicio)}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Data de Término */}
          <View style={styles.dateContainer}>
            <Text style={styles.label}>Data de Término</Text>
            <TouchableOpacity 
              style={styles.dateInput}
              onPress={() => setShowDatePickerFim(true)}
            >
              <Text style={[styles.dateText, !dataTermino && styles.datePlaceholder]}>
                {formatDate(dataTermino)}
              </Text>
            </TouchableOpacity>
          </View>

          {/* DateTimePickers */}
          {showDatePickerInicio && (
            <DateTimePicker
              value={dataInicio || new Date()}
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
              value={dataTermino || dataInicio || new Date()}
              mode="date"
              display="default"
              onChange={(event, selectedDate) => {
                setShowDatePickerFim(false);
                if (selectedDate) {
                  setDataTermino(selectedDate);
                }
              }}
              minimumDate={dataInicio || undefined}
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
              title={loading ? (afastamentoData ? "Atualizando..." : "Salvando...") : (afastamentoData ? "Atualizar" : "Salvar")}
              onPress={handleSave}
              type="success"
              style={styles.button}
              loading={loading}
              disabled={loading || !nomePolicial || !tipo || !dataInicio || !dataTermino}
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
    marginBottom: Metrics.spacingMedium,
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
  dateContainer: {
    marginBottom: Metrics.spacingMedium,
  },
});

export default CadastrarAfastamentoScreen;
