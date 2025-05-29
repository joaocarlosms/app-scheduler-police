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
  TextInput,
  Modal,
} from 'react-native';
import PMTaskAssignmentModal from '../../components/PMTask/PMTaskAssignmentModal';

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

  // Estados para o modal de tarefas - MOVIDOS PARA DENTRO DO COMPONENTE
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedPMForTask, setSelectedPMForTask] = useState(null);
  const [pmAssignments, setPmAssignments] = useState({});

  // Lista de PMs disponíveis
  const pmsDisponiveis = [
    { id: '1', nome: 'TEN - Carlos', posto: 'TEN', nome_completo: 'Carlos' },
    { id: '2', nome: 'TEN - Brito', posto: 'TEN', nome_completo: 'Brito' },
    { id: '3', nome: 'SGT - Test', posto: 'SGT', nome_completo: 'Test' },
    { id: '4', nome: 'SGT - Oliveira', posto: 'SGT', nome_completo: 'Oliveira' },
    { id: '5', nome: 'CB - Test2', posto: 'CB', nome_completo: 'Test2' },
    { id: '6', nome: 'SD - Test3', posto: 'SD', nome_completo: 'Test3' },
  ];

  // Função para abrir o modal de tarefas - MOVIDA PARA DENTRO DO COMPONENTE
  const openTaskModal = (pm) => {
    setSelectedPMForTask(pm);
    setShowTaskModal(true);
  };

  // Função para salvar as atribuições - MOVIDA PARA DENTRO DO COMPONENTE
  const handleSaveAssignment = (pmId, assignment) => {
    setPmAssignments(prev => ({
      ...prev,
      [pmId]: assignment
    }));
  };

  const togglePmSelection = (pm) => {
    setPmsSelecionados(prev => {
      const isSelected = prev.find(p => p.id === pm.id);
      if (isSelected) {
        return prev.filter(p => p.id !== pm.id);
      } else {
        return [...prev, pm];
      }
    });
  };

  const handleSave = () => {
    setLoading(true);
    console.log('Saving Escala:', { 
      data, 
      instrucao, 
      uniformePelotao, 
      pmsSelecionados,
      pmAssignments // Incluindo as atribuições
    });
    setTimeout(() => {
      setLoading(false);
      navigation.goBack();
    }, 1500);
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
          <Text style={styles.sectionTitle}>Selecionar os PMs para cada tarefa:</Text>
          <View style={styles.pmsContainer}>
            {pmsDisponiveis.map((pm) => (
              <View key={pm.id} style={styles.pmItemWrapper}>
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
                    {pm.nome}
                  </Text>
                </TouchableOpacity>
                
                {/* Botão de configuração aparece apenas para PMs selecionados */}
                {pmsSelecionados.find(p => p.id === pm.id) && (
                  <TouchableOpacity
                    style={styles.configButton}
                    onPress={() => openTaskModal(pm)}
                  >
                    <Text style={styles.configButtonText}>⚙️</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>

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

        {/* Modal de Atribuição de Tarefas */}
        <PMTaskAssignmentModal
          visible={showTaskModal}
          onClose={() => setShowTaskModal(false)}
          selectedPM={selectedPMForTask}
          onSave={handleSaveAssignment}
          currentAssignment={selectedPMForTask ? pmAssignments[selectedPMForTask.id] : null}
        />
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  pmsContainer: {
    marginBottom: 30,
  },
  pmItemWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  pmItem: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  pmItemSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  pmText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  pmTextSelected: {
    color: '#fff',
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