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
import { ViaturaService } from '../../services/ViaturaService';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';

const CadastrarPatioScreen = ({ route, navigation }) => {
  const vtrData = route.params?.vtrData;
  
  console.log('📄 Dados da viatura recebidos para edição:', vtrData);
  
  const [prefixo, setPrefixo] = useState(vtrData?.prefixo || '');
  const [placa, setPlaca] = useState(vtrData?.placa || '');
  const [status, setStatus] = useState(vtrData?.status || 'disponivel');
  const [loading, setLoading] = useState(false);
  
  // Estados para manutenção (se aplicável)
  const [tipoManutencao, setTipoManutencao] = useState(vtrData?.manutencao?.tipo || '');
  const [dataInicio, setDataInicio] = useState(vtrData?.manutencao?.dataInicio ? new Date(vtrData.manutencao.dataInicio) : new Date());
  const [dataFim, setDataFim] = useState(vtrData?.manutencao?.dataFim ? new Date(vtrData.manutencao.dataFim) : new Date());
  
  // Estados para UI
  const [showDatePickerInicio, setShowDatePickerInicio] = useState(false);
  const [showDatePickerFim, setShowDatePickerFim] = useState(false);

  const statusOptions = [
    { label: 'Disponível', value: 'disponivel' },
    { label: 'Em Serviço', value: 'em_servico' },
    { label: 'Em Manutenção', value: 'manutencao' },
    { label: 'Baixada', value: 'baixada' }
  ];

  const tiposManutencaoOptions = [
    { label: 'Manutenção Preventiva', value: 'PREVENTIVA' },
    { label: 'Manutenção Corretiva', value: 'CORRETIVA' },
    { label: 'Revisão Geral', value: 'REVISAO_GERAL' },
    { label: 'Troca de Pneus', value: 'TROCA_PNEUS' },
    { label: 'Troca de Óleo', value: 'TROCA_OLEO' },
    { label: 'Conserto de Motor', value: 'CONSERTO_MOTOR' },
    { label: 'Conserto de Freios', value: 'CONSERTO_FREIOS' },
    { label: 'Funilaria e Pintura', value: 'FUNILARIA_PINTURA' },
    { label: 'Outros', value: 'OUTROS' }
  ];

  const handleSave = async () => {
    try {
      if (!prefixo || !placa || !status) {
        Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios');
        return;
      }

      // Validação para manutenção
      if (status === 'manutencao' && (!tipoManutencao || !dataInicio || !dataFim)) {
        Alert.alert('Erro', 'Para viatura em manutenção, preencha o tipo e as datas');
        return;
      }

      if (status === 'manutencao' && dataFim < dataInicio) {
        Alert.alert('Erro', 'Data final não pode ser anterior à data inicial');
        return;
      }

      setLoading(true);
      console.log('🚀 Salvando viatura...');

      const vtrDataToSave = {
        prefixo: prefixo.toUpperCase(),
        placa: placa.toUpperCase(),
        status,
        emManutencao: status === 'manutencao'
      };

      // Adicionar dados de manutenção se aplicável
      if (status === 'manutencao') {
        vtrDataToSave.manutencao = {
          tipo: tipoManutencao,
          dataInicio: dataInicio.toISOString(),
          dataFim: dataFim.toISOString()
        };
      }

      console.log('📊 Dados da viatura:', vtrDataToSave);

      if (vtrData?.id) {
        console.log('✏️ Atualizando viatura existente...');
        await ViaturaService.updateViatura(vtrData.id, vtrDataToSave);
        Alert.alert('Sucesso', 'Viatura atualizada com sucesso!');
      } else {
        console.log('➕ Criando nova viatura...');
        const result = await ViaturaService.createViatura(vtrDataToSave);
        console.log('✅ Viatura criada com sucesso:', result);
        Alert.alert('Sucesso', 'Viatura cadastrada com sucesso!');
      }

      navigation.goBack();

    } catch (error) {
      console.error('❌ Erro ao salvar viatura:', error);
      Alert.alert('Erro', error.message || 'Erro ao salvar viatura');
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
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <Text style={styles.title}>
            {vtrData ? 'Editar Viatura' : 'Cadastrar nova VTR'}
          </Text>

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

          {/* Select para Status */}
          <Select
            label="Status da Viatura"
            value={status}
            onValueChange={(value) => {
              console.log('Status selecionado:', value);
              setStatus(value);
            }}
            options={statusOptions}
            placeholder="Selecione o status"
          />

          {/* Campos de Manutenção (aparecem apenas se status for manutenção) */}
          {status === 'manutencao' && (
            <View style={styles.manutencaoContainer}>
              <Text style={styles.sectionTitle}>Dados da Manutenção</Text>
              
              {/* Select para Tipo de Manutenção */}
              <Select
                label="Tipo de Manutenção"
                value={tipoManutencao}
                onValueChange={(value) => {
                  console.log('Tipo manutenção selecionado:', value);
                  setTipoManutencao(value);
                }}
                options={tiposManutencaoOptions}
                placeholder="Selecione o tipo de manutenção"
              />

              {/* Data de Início */}
              <View style={styles.dateContainer}>
                <Text style={styles.label}>Data de Início</Text>
                <TouchableOpacity 
                  style={styles.dateInput}
                  onPress={() => setShowDatePickerInicio(true)}
                >
                  <Text style={styles.dateText}>
                    {dataInicio.toLocaleDateString('pt-BR')}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Data de Fim */}
              <View style={styles.dateContainer}>
                <Text style={styles.label}>Data de Término</Text>
                <TouchableOpacity 
                  style={styles.dateInput}
                  onPress={() => setShowDatePickerFim(true)}
                >
                  <Text style={styles.dateText}>
                    {dataFim.toLocaleDateString('pt-BR')}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* DateTimePickers */}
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
              title={loading ? (vtrData ? "Atualizando..." : "Salvando...") : (vtrData ? "Atualizar" : "Salvar")}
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
  manutencaoContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: Colors.surface,
    borderRadius: Metrics.cornerRadiusMedium,
    borderWidth: 1,
    borderColor: Colors.textHint,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 16,
    textAlign: 'center',
  },
  dateContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  dateInput: {
    borderWidth: 1,
    borderColor: Colors.textHint,
    borderRadius: Metrics.cornerRadiusMedium,
    backgroundColor: Colors.inputBackground,
    padding: 12,
    height: Metrics.inputHeight || 50,
    justifyContent: 'center',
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

export default CadastrarPatioScreen;

