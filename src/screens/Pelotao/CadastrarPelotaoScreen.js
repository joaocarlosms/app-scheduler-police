import React, { useState } from 'react';
import { View, StyleSheet, Alert, Text, TouchableOpacity, Platform, ScrollView } from 'react-native';
import { PolicialService } from '../../services/PolicialService';
import Button from '../../components/common/Button';
import TextInput from '../../components/common/TextInput';
import Card from '../../components/common/Card';
import Select from '../../components/common/Select';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';

export const CadastrarPelotaoScreen = ({ navigation, route }) => {
  const pmData = route.params?.pmData;
  
  console.log('📄 Dados recebidos para edição:', pmData);
  
  // Estados para dados do PM
  const [nome, setNome] = useState(pmData?.nome || '');
  const [nomeGuerra, setNomeGuerra] = useState(pmData?.nomeGuerra || '');
  const [postoGraduacao, setPostoGraduacao] = useState(pmData?.postoGraduacao || '');
  const [status, setStatus] = useState(pmData?.status || 'A_DISPOSICAO');
  
  // Estados para afastamento (se aplicável)
  const [tipoAfastamento, setTipoAfastamento] = useState(pmData?.afastamento?.tipo || '');
  const [dataInicio, setDataInicio] = useState(pmData?.afastamento?.dataInicio ? new Date(pmData.afastamento.dataInicio) : new Date());
  const [dataFim, setDataFim] = useState(pmData?.afastamento?.dataFim ? new Date(pmData.afastamento.dataFim) : new Date());
  
  // Estados para UI
  const [loading, setLoading] = useState(false);
  const [showDatePickerInicio, setShowDatePickerInicio] = useState(false);
  const [showDatePickerFim, setShowDatePickerFim] = useState(false);

  // Opções para os selects
  const postoGraduacaoOptions = [
    'Soldado',
    'Cabo',
    '3º Sargento',
    '2º Sargento',
    '1º Sargento',
    'Subtenente',
    '2º Tenente',
    '1º Tenente',
    'Capitão',
    'Major',
    'Tenente Coronel',
    'Coronel'
  ];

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

  const handleSubmit = async () => {
    try {
      if (!nome || !nomeGuerra || !postoGraduacao) {
        Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios');
        return;
      }

      // Validação para afastamento
      if (status === 'EM_AFASTAMENTO' && (!tipoAfastamento || !dataInicio || !dataFim)) {
        Alert.alert('Erro', 'Para PM em afastamento, preencha o tipo e as datas');
        return;
      }

      if (status === 'EM_AFASTAMENTO' && dataFim < dataInicio) {
        Alert.alert('Erro', 'Data final não pode ser anterior à data inicial');
        return;
      }

      setLoading(true);
      console.log('🚀 Iniciando cadastro de PM...');

      const pmDataToSave = {
        nome,
        nomeGuerra,
        postoGraduacao,
        status,
        possuiAfastamento: status === 'EM_AFASTAMENTO'
      };

      // Adicionar dados de afastamento se aplicável
      if (status === 'EM_AFASTAMENTO') {
        pmDataToSave.afastamento = {
          tipo: tipoAfastamento,
          dataInicio: dataInicio.toISOString(),
          dataFim: dataFim.toISOString()
        };
      }

      console.log('📊 Dados do PM:', pmDataToSave);

      if (pmData?.id) {
        console.log('✏️ Atualizando PM existente...');
        await PolicialService.updatePM(pmData.id, pmDataToSave);
        Alert.alert('Sucesso', 'PM atualizado com sucesso!');
      } else {
        console.log('➕ Criando novo PM...');
        const result = await PolicialService.createPM(pmDataToSave);
        console.log('✅ PM criado com sucesso:', result);
        Alert.alert('Sucesso', 'PM cadastrado com sucesso!');
        
        // Limpar formulário após criar novo PM
        setNome('');
        setNomeGuerra('');
        setPostoGraduacao('');
        setStatus('A_DISPOSICAO');
        setTipoAfastamento('');
        setDataInicio(new Date());
        setDataFim(new Date());
      }
      navigation.goBack();
    } catch (error) {
      console.error('❌ Erro ao cadastrar PM:', error);
      Alert.alert('Erro', error.message || 'Erro ao cadastrar PM');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Card>
          <TextInput
            label="Nome Completo"
            value={nome}
            onChangeText={setNome}
            placeholder="Digite o nome completo do PM"
          />

          <TextInput
            label="Nome de Guerra"
            value={nomeGuerra}
            onChangeText={setNomeGuerra}
            placeholder="Digite o nome de guerra"
          />

          {/* Select para Posto/Graduação */}
          <Select
            label="Posto/Graduação"
            value={postoGraduacao}
            onValueChange={(value) => {
              console.log('Posto selecionado:', value);
              setPostoGraduacao(value);
            }}
            options={postoGraduacaoOptions}
            placeholder="Selecione o posto/graduação"
          />

          {/* Select para Status */}
          <Select
            label="Status"
            value={status}
            onValueChange={(value) => {
              console.log('Status selecionado:', value);
              setStatus(value);
            }}
            options={[
              { label: 'À Disposição', value: 'A_DISPOSICAO' },
              { label: 'Em Afastamento', value: 'EM_AFASTAMENTO' }
            ]}
            placeholder="Selecione o status"
          />

          {/* Campos de Afastamento (aparecem apenas se status for EM_AFASTAMENTO) */}
          {status === 'EM_AFASTAMENTO' && (
            <View style={styles.afastamentoContainer}>
              <Text style={styles.sectionTitle}>Dados do Afastamento</Text>
              
              {/* Select para Tipo de Afastamento */}
              <Select
                label="Tipo de Afastamento"
                value={tipoAfastamento}
                onValueChange={(value) => {
                  console.log('Tipo afastamento selecionado:', value);
                  setTipoAfastamento(value);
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

          <Button
            title={loading ? (pmData ? "Atualizando..." : "Cadastrando...") : (pmData ? "Atualizar PM" : "Cadastrar PM")}
            onPress={handleSubmit}
            disabled={loading}
          />
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Metrics.spacingMedium,
    paddingBottom: Metrics.spacingLarge, // Extra padding at bottom
  },
  afastamentoContainer: {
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
    height: Metrics.inputHeight,
    justifyContent: 'center',
  },
  dateText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
});
