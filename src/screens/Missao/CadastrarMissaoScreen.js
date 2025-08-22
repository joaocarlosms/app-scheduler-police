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
import { MissaoService } from '../../services/MissaoService';

const CadastrarMissaoScreen = ({ route, navigation }) => {
  const missaoData = route.params?.missaoData;
  
  console.log('📄 Dados recebidos para edição:', missaoData);
  
  const [nome, setNome] = useState(missaoData?.nome || '');
  const [descricao, setDescricao] = useState(missaoData?.descricao || '');
  const [local, setLocal] = useState(missaoData?.local || '');
  const [dataInicio, setDataInicio] = useState(
    missaoData?.inicio ? new Date(missaoData.inicio) : 
    missaoData?.dataInicio ? new Date(missaoData.dataInicio) : null
  );
  const [dataTermino, setDataTermino] = useState(
    missaoData?.termino ? new Date(missaoData.termino) : 
    missaoData?.dataTermino ? new Date(missaoData.dataTermino) : null
  );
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
      Alert.alert('Atenção', 'Por favor, selecione a data de início primeiro.');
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

  const handleSave = async () => {
    try {
      console.log('🔍 Iniciando validações...');
      console.log('Nome:', nome);
      console.log('Data Início:', dataInicio);
      console.log('Data Término:', dataTermino);
      
      if (!nome || !dataInicio || !dataTermino) {
        Alert.alert('Erro', 'Por favor, preencha os campos obrigatórios: Nome, Data de Início e Data de Término.');
        return;
      }

      if (dataTermino < dataInicio) {
        Alert.alert('Erro', 'A data de término não pode ser anterior à data de início.');
        return;
      }

      setLoading(true);
      console.log('🚀 Iniciando cadastro de missão...');

      const missaoDataToSave = {
        nome,
        descricao: descricao || '',
        local: local || '',
        dataInicio: dataInicio.toISOString(),
        dataTermino: dataTermino.toISOString(),
        status
      };

      console.log('📊 Dados da missão completos:', JSON.stringify(missaoDataToSave, null, 2));

      if (missaoData?.id) {
        console.log('✏️ Atualizando missão existente...');
        await MissaoService.updateMissao(missaoData.id, missaoDataToSave);
        Alert.alert('Sucesso', 'Missão atualizada com sucesso!');
      } else {
        console.log('➕ Criando nova missão...');
        const result = await MissaoService.createMissao(missaoDataToSave);
        console.log('✅ Missão criada com sucesso:', result);
        Alert.alert('Sucesso', 'Missão cadastrada com sucesso!');
        
        // Limpar formulário após criar nova missão
        setNome('');
        setDescricao('');
        setLocal('');
        setDataInicio(null);
        setDataTermino(null);
        setStatus('planejada');
      }
      navigation.goBack();
    } catch (error) {
      console.error('❌ Erro ao cadastrar missão:', error);
      Alert.alert('Erro', error.message || 'Erro ao cadastrar missão');
    } finally {
      setLoading(false);
    }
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
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>
            {missaoData ? 'Editar Missão' : 'Cadastrar Nova Missão'}
          </Text>

          <StandardTextInput
            label="Nome da Missão"
            value={nome}
            onChangeText={setNome}
            placeholder="Digite o nome da missão"
            style={styles.inputSpacing}
          />

          <StandardTextInput
            label="Descrição (Opcional)"
            value={descricao}
            onChangeText={setDescricao}
            placeholder="Digite a descrição da missão"
            multiline={true}
            numberOfLines={3}
            style={styles.inputSpacing}
          />

          <StandardTextInput
            label="Local (Opcional)"
            value={local}
            onChangeText={setLocal}
            placeholder="Digite o local da missão"
            style={styles.inputSpacing}
          />

          {/* Select para Status */}
          <Select
            label="Status da Missão"
            value={status}
            onValueChange={(value) => {
              console.log('Status selecionado:', value);
              setStatus(value);
            }}
            options={statusOptions}
            placeholder="Selecione o status"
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
                value={dataInicio || new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onChangeInicio}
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
                value={dataTermino || dataInicio || new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onChangeTermino}
                minimumDate={dataInicio || undefined}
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
              title={loading ? (missaoData ? "Atualizando..." : "Salvando...") : (missaoData ? "Atualizar" : "Salvar")}
              onPress={handleSave}
              type="success"
              style={styles.button}
              loading={loading}
              disabled={loading || !nome || !dataInicio || !dataTermino}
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
});

export default CadastrarMissaoScreen;