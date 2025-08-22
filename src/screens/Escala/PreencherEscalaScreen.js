import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import PMTaskAssignmentCard from '../../components/PMTask/PMTaskAssignmentCard';
import { PolicialService } from '../../services/PolicialService';
import { EscalaService } from '../../services/EscalaService';
import { ViaturaService } from '../../services/ViaturaService';

// Componente para seletor de tipo de disposição
const DisposicaoTypeSelector = ({ pmId, selectedType, onTypeChange }) => {
  const tiposDisposicao = [
    'Matutina',
    'Vespertina', 
    'Noturna',
    'Base AEP',
    'EM',
    'Em Missão'
  ];

  return (
    <View style={styles.disposicaoContainer}>
      <Text style={styles.disposicaoLabel}>Tipo de Disposição:</Text>
      <View style={styles.disposicaoOptions}>
        {tiposDisposicao.map((tipo) => (
          <TouchableOpacity
            key={tipo}
            style={[
              styles.disposicaoOption,
              selectedType === tipo && styles.disposicaoOptionSelected
            ]}
            onPress={() => onTypeChange(pmId, tipo)}
          >
            <Text style={[
              styles.disposicaoOptionText,
              selectedType === tipo && styles.disposicaoOptionTextSelected
            ]}>
              {tipo}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

// Componente DatePicker customizado
const CustomDatePicker = ({ value, onDateChange, visible, onClose }) => {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  
  const [selectedDay, setSelectedDay] = useState(value.getDate());
  const [selectedMonth, setSelectedMonth] = useState(value.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(value.getFullYear());

  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const months = [
    { value: 1, label: 'Janeiro' },
    { value: 2, label: 'Fevereiro' },
    { value: 3, label: 'Março' },
    { value: 4, label: 'Abril' },
    { value: 5, label: 'Maio' },
    { value: 6, label: 'Junho' },
    { value: 7, label: 'Julho' },
    { value: 8, label: 'Agosto' },
    { value: 9, label: 'Setembro' },
    { value: 10, label: 'Outubro' },
    { value: 11, label: 'Novembro' },
    { value: 12, label: 'Dezembro' },
  ];
  const years = Array.from({ length: 10 }, (_, i) => currentYear + i);

  const handleConfirm = () => {
    const newDate = new Date(selectedYear, selectedMonth - 1, selectedDay);
    onDateChange(newDate);
    onClose();
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.datePickerModal}>
          <View style={styles.datePickerHeader}>
            <Text style={styles.datePickerTitle}>Selecionar Data</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.datePickerContent}>
            {/* Seletor de Dia */}
            <View style={styles.pickerColumn}>
              <Text style={styles.pickerLabel}>Dia</Text>
              <ScrollView style={styles.pickerScroll} showsVerticalScrollIndicator={false}>
                {days.map(day => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.pickerItem,
                      selectedDay === day && styles.pickerItemSelected
                    ]}
                    onPress={() => setSelectedDay(day)}
                  >
                    <Text style={[
                      styles.pickerItemText,
                      selectedDay === day && styles.pickerItemTextSelected
                    ]}>
                      {day.toString().padStart(2, '0')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.pickerColumn}>
              <Text style={styles.pickerLabel}>Mês</Text>
              <ScrollView style={styles.pickerScroll} showsVerticalScrollIndicator={false}>
                {months.map(month => (
                  <TouchableOpacity
                    key={month.value}
                    style={[
                      styles.pickerItem,
                      selectedMonth === month.value && styles.pickerItemSelected
                    ]}
                    onPress={() => setSelectedMonth(month.value)}
                  >
                    <Text style={[
                      styles.pickerItemText,
                      selectedMonth === month.value && styles.pickerItemTextSelected
                    ]}>
                      {month.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Seletor de Ano */}
            <View style={styles.pickerColumn}>
              <Text style={styles.pickerLabel}>Ano</Text>
              <ScrollView style={styles.pickerScroll} showsVerticalScrollIndicator={false}>
                {years.map(year => (
                  <TouchableOpacity
                    key={year}
                    style={[
                      styles.pickerItem,
                      selectedYear === year && styles.pickerItemSelected
                    ]}
                    onPress={() => setSelectedYear(year)}
                  >
                    <Text style={[
                      styles.pickerItemText,
                      selectedYear === year && styles.pickerItemTextSelected
                    ]}>
                      {year}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          <View style={styles.datePickerButtons}>
            <TouchableOpacity style={styles.datePickerButton} onPress={onClose}>
              <Text style={styles.datePickerButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.datePickerButton, styles.confirmButton]} 
              onPress={handleConfirm}
            >
              <Text style={[styles.datePickerButtonText, styles.confirmButtonText]}>
                Confirmar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const PreencherEscalaScreen = ({ navigation }) => {
  // Estados principais
  const [data, setData] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [instrucao, setInstrucao] = useState('');
  const [uniformePelotao, setUniformePelotao] = useState('');
  const [pmsSelecionados, setPmsSelecionados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pmsDisponiveis, setPmsDisponiveis] = useState([]);
  const [loadingPMs, setLoadingPMs] = useState(true);
  const [pmDisposicaoTypes, setPmDisposicaoTypes] = useState({}); // Novo estado para tipos de disposição
  const [pmShowingDisposicao, setPmShowingDisposicao] = useState({}); // Controla quando mostrar seletor de disposição
  const [pmsAfastados, setPmsAfastados] = useState([]); // Estado para PMs afastados
  const [viaturasDisponiveis, setViaturasDisponiveis] = useState([]); // Estado para viaturas disponíveis
  const [loadingViaturas, setLoadingViaturas] = useState(true); // Loading das viaturas

  const [pmAssignments, setPmAssignments] = useState({});

  // Carregar PMs disponíveis (não afastados) e viaturas disponíveis do Firebase
  useEffect(() => {
    loadPMsDisponiveis();
    loadViaturasDisponiveis();

    // Listener para recarregar quando a tela ganhar foco
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('🔄 Tela de escala ganhou foco - Recarregando dados...');
      loadPMsDisponiveis();
      loadViaturasDisponiveis();
    });

    return unsubscribe;
  }, [navigation]);

  const loadPMsDisponiveis = async () => {
    try {
      setLoadingPMs(true);
      console.log('🔍 Carregando PMs disponíveis...');
      
      const todosPMs = await PolicialService.getAllPoliciais();
      console.log('📊 Total de PMs encontrados:', todosPMs.length);
      
      // Log detalhado de cada PM
      todosPMs.forEach(pm => {
        console.log(`👮 PM: ${pm.nome} | Posto: ${pm.posto || pm.postoGraduacao || 'N/A'} | Status: ${pm.status || 'Não definido'}`);
      });
      
      // Filtrar PMs disponíveis e afastados
      const statusDisponiveis = [
        'À Disposição',
        'A_DISPOSICAO', 
        'A DISPOSICAO',
        'À DISPOSIÇÃO',
        'A_DISPOSIÇÃO'
      ];
      
      const pmsDisponiveis = [];
      const pmsAfastados = [];
      
      todosPMs.forEach(pm => {
        const isDisponivel = !pm.status || statusDisponiveis.includes(pm.status);
        console.log(`🔍 ${pm.nome} - Status: "${pm.status || 'Não definido'}" - Disponível: ${isDisponivel}`);
        
        if (isDisponivel) {
          pmsDisponiveis.push(pm);
        } else {
          pmsAfastados.push(pm);
        }
      });
      
      console.log('✅ PMs disponíveis para escala:', pmsDisponiveis.length);
      console.log('📋 Lista disponíveis:', pmsDisponiveis.map(pm => `${pm.posto || pm.postoGraduacao} - ${pm.nome}`));
      console.log('🚫 PMs afastados:', pmsAfastados.length);
      console.log('📋 Lista afastados:', pmsAfastados.map(pm => `${pm.posto || pm.postoGraduacao} - ${pm.nome} (${pm.status})`));
      
      setPmsDisponiveis(pmsDisponiveis);
      setPmsAfastados(pmsAfastados);
    } catch (error) {
      console.error('❌ Erro ao carregar PMs:', error);
      Alert.alert('Erro', 'Não foi possível carregar a lista de policiais disponíveis.');
    } finally {
      setLoadingPMs(false);
    }
  };

  const loadViaturasDisponiveis = async () => {
    try {
      setLoadingViaturas(true);
      console.log('🚗 Carregando viaturas disponíveis...');
      
      const todasViaturas = await ViaturaService.getAllViaturas();
      console.log('📊 Total de viaturas encontradas:', todasViaturas.length);
      
      // Filtrar apenas viaturas disponíveis (não em manutenção)
      const viaturasDisponiveis = todasViaturas.filter(viatura => {
        const isDisponivel = !viatura.emManutencao && viatura.status !== 'manutencao';
        console.log(`🚗 ${viatura.prefixo} (${viatura.placa}) - Em Manutenção: ${viatura.emManutencao} - Status: ${viatura.status} - Disponível: ${isDisponivel}`);
        return isDisponivel;
      });
      
      console.log('✅ Viaturas disponíveis para escala:', viaturasDisponiveis.length);
      console.log('📋 Lista viaturas disponíveis:', viaturasDisponiveis.map(v => `${v.prefixo} (${v.placa})`));
      
      setViaturasDisponiveis(viaturasDisponiveis);
    } catch (error) {
      console.error('❌ Erro ao carregar viaturas:', error);
      Alert.alert('Erro', 'Não foi possível carregar a lista de viaturas disponíveis.');
    } finally {
      setLoadingViaturas(false);
    }
  };

  // Função para salvar as atribuições dos PMs

  // Função para salvar as atribuições - MOVIDA PARA DENTRO DO COMPONENTE
  const handleSaveAssignment = (pmId, assignment) => {
    setPmAssignments(prev => ({
      ...prev,
      [pmId]: assignment
    }));

    // Se não for À Disposição, limpar o estado de mostrar disposição
    if (assignment.tipo !== 'disposicao') {
      setPmShowingDisposicao(prev => ({
        ...prev,
        [pmId]: false
      }));
      setPmDisposicaoTypes(prev => {
        const newTypes = { ...prev };
        delete newTypes[pmId];
        return newTypes;
      });
    }
  };

  const handleDisposicaoSelect = (pmId) => {
    setPmShowingDisposicao(prev => ({
      ...prev,
      [pmId]: true
    }));
  };

  const togglePmSelection = (pm) => {
    setPmsSelecionados(prev => {
      const isSelected = prev.find(p => p.id === pm.id);
      if (isSelected) {
        // Se deselecionar, limpar o tipo de disposição também
        setPmDisposicaoTypes(prevTypes => {
          const newTypes = { ...prevTypes };
          delete newTypes[pm.id];
          return newTypes;
        });
        setPmShowingDisposicao(prev => {
          const newState = { ...prev };
          delete newState[pm.id];
          return newState;
        });
        return prev.filter(p => p.id !== pm.id);
      } else {
        return [...prev, pm];
      }
    });
  };

  const handleDisposicaoTypeChange = (pmId, type) => {
    setPmDisposicaoTypes(prev => ({
      ...prev,
      [pmId]: type
    }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      
      // Verificar se todos os PMs selecionados têm atribuições
      const pmsSemAtribuicao = pmsSelecionados.filter(pm => !pmAssignments[pm.id]);
      
      if (pmsSemAtribuicao.length > 0) {
        Alert.alert('Atenção', 'Todos os PMs selecionados precisam ter suas tarefas atribuídas antes de continuar.');
        return;
      }

      // Verificar se PMs à disposição têm tipo selecionado
      const pmsSemTipoDisposicao = pmsSelecionados.filter(pm => {
        const assignment = pmAssignments[pm.id];
        return assignment && assignment.tipo === 'disposicao' && !pmDisposicaoTypes[pm.id];
      });

      if (pmsSemTipoDisposicao.length > 0) {
        Alert.alert('Atenção', 'Todos os PMs à disposição precisam ter o tipo de disposição selecionado.');
        return;
      }

      // Preparar dados da escala para salvar
      const escalaData = {
        data: data.toISOString(), // Converter Date para string
        instrucao,
        uniformePelotao,
        pmsSelecionados,
        pmAssignments,
        pmDisposicaoTypes,
        pmsAfastados
      };

      console.log('💾 Salvando escala de serviço...', {
        data: escalaData.data,
        pmsSelecionados: escalaData.pmsSelecionados.length,
        instrucao: escalaData.instrucao
      });

      // Salvar no Firebase
      const escalaId = await EscalaService.salvarEscala(escalaData);
      
      console.log('✅ Escala salva com sucesso! ID:', escalaId);
      
      Alert.alert(
        'Sucesso!', 
        'Escala de serviço salva com sucesso!',
        [
          {
            text: 'Ver Preview',
            onPress: () => {
              // Navegar para preview com dados salvos
              navigation.navigate('PreviewEscala', { 
                escalaData: {
                  ...escalaData,
                  id: escalaId
                }
              });
            }
          },
          {
            text: 'Voltar',
            onPress: () => navigation.goBack(),
            style: 'cancel'
          }
        ]
      );

    } catch (error) {
      console.error('❌ Erro ao salvar escala:', error);
      Alert.alert(
        'Erro',
        `Não foi possível salvar a escala: ${error.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  const formatDateForDisplay = (date) => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const showDatepicker = () => {
    setShowDatePicker(true);
  };

  const onDateChange = (selectedDate) => {
    setData(selectedDate);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <Text style={styles.title}>Preencher Serviço:</Text>

          <View style={styles.topFieldsContainer}>
            {/* Campo Data com DatePicker Customizado */}
            <View style={styles.dateContainer}>
              <TouchableOpacity 
                style={styles.dateButton}
                onPress={showDatepicker}
              >
                <Text style={styles.dateText}>
                  {formatDateForDisplay(data)}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.calendarIcon} onPress={showDatepicker}>
                <Text style={styles.calendarIconText}>📅</Text>
              </TouchableOpacity>
            </View>

            {/* Campo Instrução */}
            <TextInput
              style={styles.instrucaoInput}
              value={instrucao}
              onChangeText={setInstrucao}
              placeholder="Instrução"
              placeholderTextColor="#999"
            />
          </View>

          {/* DatePicker Customizado */}
          <CustomDatePicker
            value={data}
            onDateChange={onDateChange}
            visible={showDatePicker}
            onClose={() => setShowDatePicker(false)}
          />

          {/* Campo Uniforme do Pelotão */}
          <View style={styles.uniformeContainer}>
            <TextInput
              style={styles.uniformeInput}
              value={uniformePelotao}
              onChangeText={setUniformePelotao}
              placeholder="Informe o uniforme do pelotão"
              placeholderTextColor="#999"
            />
            <TouchableOpacity style={styles.uniformeIcon}>
              <Text style={styles.uniformeIconText}>👕</Text>
            </TouchableOpacity>
          </View>

          {/* Seção de Seleção de PMs */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Selecionar os PMs para cada tarefa:</Text>
            <TouchableOpacity 
              style={styles.refreshButton} 
              onPress={() => {
                loadPMsDisponiveis();
                loadViaturasDisponiveis();
              }}
              disabled={loadingPMs || loadingViaturas}
            >
              <Text style={styles.refreshButtonText}>
                {loadingPMs || loadingViaturas ? '⟳' : '🔄'} Atualizar
              </Text>
            </TouchableOpacity>
          </View>
          
          {loadingPMs || loadingViaturas ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>
                Carregando {loadingPMs ? 'policiais' : ''} 
                {loadingPMs && loadingViaturas ? ' e ' : ''}
                {loadingViaturas ? 'viaturas' : ''} disponíveis...
              </Text>
            </View>
          ) : pmsDisponiveis.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Nenhum policial disponível</Text>
              <Text style={styles.emptySubtext}>
                Todos os policiais estão atualmente afastados
              </Text>
              <TouchableOpacity 
                style={styles.refreshButton} 
                onPress={() => {
                  loadPMsDisponiveis();
                  loadViaturasDisponiveis();
                }}
              >
                <Text style={styles.refreshButtonText}>Atualizar Lista</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.pmsContainer}>
              {pmsDisponiveis.map((pm) => (
                <View key={pm.id}>
                  <TouchableOpacity
                    style={[
                      styles.pmItem,
                      pmsSelecionados.find(p => p.id === pm.id) && styles.pmItemSelected
                    ]}
                    onPress={() => togglePmSelection(pm)}
                  >
                    <Text style={[
                      styles.pmText,
                      pmsSelecionados.find(p => p.id === pm.id) && styles.pmTextSelected
                    ]}>
                      {pm.posto || pm.postoGraduacao} - {pm.nome}
                    </Text>
                    <Text style={[
                      styles.pmStatusText,
                      pmsSelecionados.find(p => p.id === pm.id) && styles.pmStatusTextSelected
                    ]}>
                      {pm.status || 'À Disposição'}
                      {pmDisposicaoTypes[pm.id] && ` - ${pmDisposicaoTypes[pm.id]}`}
                    </Text>
                  </TouchableOpacity>
                  
                  {pmsSelecionados.find(p => p.id === pm.id) && (
                    <View style={styles.pmConfigContainer}>
                      {/* Card de atribuição de tarefas */}
                      <PMTaskAssignmentCard
                        pm={pm}
                        onSave={handleSaveAssignment}
                        onDisposicaoSelect={handleDisposicaoSelect}
                        currentAssignment={pmAssignments[pm.id]}
                        viaturasDisponiveis={viaturasDisponiveis}
                        loadingViaturas={loadingViaturas}
                      />
                      
                      {/* Seletor de tipo de disposição se PM selecionou À Disposição */}
                      {pmShowingDisposicao[pm.id] && (
                        <DisposicaoTypeSelector
                          pmId={pm.id}
                          selectedType={pmDisposicaoTypes[pm.id]}
                          onTypeChange={handleDisposicaoTypeChange}
                        />
                      )}
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* Botões */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={handleCancel}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>CANCELAR</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.button, styles.saveButton]}
              onPress={handleSave}
              disabled={loading}
            >
              <Text style={styles.saveButtonText}>
                {loading ? 'SALVANDO...' : 'AVANÇAR'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>


      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  topFieldsContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    gap: 10,
  },
  dateContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 12,
    height: 50,
  },
  dateButton: {
    flex: 1,
    justifyContent: 'center',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  calendarIcon: {
    padding: 5,
  },
  calendarIconText: {
    fontSize: 18,
  },
  instrucaoInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#333',
    height: 50,
  },
  uniformeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 12,
    marginBottom: 25,
    height: 50,
  },
  uniformeInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  uniformeIcon: {
    padding: 5,
  },
  uniformeIconText: {
    fontSize: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  pmsContainer: {
    marginBottom: 30,
  },
  loadingContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    fontStyle: 'italic',
  },
  emptyContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 20,
  },
  refreshButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  refreshButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  pmItemWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  pmItem: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  pmItemSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  pmText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    marginBottom: 4,
  },
  pmTextSelected: {
    color: '#fff',
  },
  pmStatusText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  pmStatusTextSelected: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  pmConfigContainer: {
    marginBottom: 15,
  },
  disposicaoContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
  },
  disposicaoLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  disposicaoOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  disposicaoOption: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 5,
  },
  disposicaoOptionSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  disposicaoOptionText: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
  },
  disposicaoOptionTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  configButton: {
    marginLeft: 10,
    backgroundColor: '#007AFF',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  configButtonText: {
    fontSize: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  button: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#dc3545',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#28a745',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Estilos do DatePicker customizado
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  datePickerModal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '90%',
    maxHeight: '70%',
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  datePickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    fontSize: 18,
    color: '#999',
    padding: 5,
  },
  datePickerContent: {
    flexDirection: 'row',
    height: 200,
  },
  pickerColumn: {
    flex: 1,
    paddingHorizontal: 10,
  },
  pickerLabel: {
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#333',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  pickerScroll: {
    flex: 1,
  },
  pickerItem: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderRadius: 8,
    marginVertical: 2,
  },
  pickerItemSelected: {
    backgroundColor: '#007AFF',
  },
  pickerItemText: {
    fontSize: 16,
    color: '#333',
  },
  pickerItemTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  datePickerButtons: {
    flexDirection: 'row',
    padding: 20,
    gap: 10,
  },
  datePickerButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  confirmButton: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  datePickerButtonText: {
    fontSize: 16,
    color: '#333',
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default PreencherEscalaScreen;