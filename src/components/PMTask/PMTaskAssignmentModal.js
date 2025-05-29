import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';

const PMTaskAssignmentModal = ({ 
  visible, 
  onClose, 
  selectedPM, 
  onSave,
  currentAssignment
}) => {
  const [selectedVTR, setSelectedVTR] = useState('');
  const [selectedDisposicao, setSelectedDisposicao] = useState('');
  const [selectedAfastamento, setSelectedAfastamento] = useState('');

  // Opções disponíveis
  const vtrOptions = [
    { id: 'vtr1', label: 'VTR-001' },
    { id: 'vtr2', label: 'VTR-002' },
    { id: 'vtr3', label: 'VTR-003' },
    { id: 'vtr4', label: 'VTR-004' },
    { id: 'vtr5', label: 'VTR-005' },
  ];

  const disposicaoOptions = [
    { id: 'motorista', label: 'Motorista' },
    { id: 'patrulheiro', label: 'Patrulheiro' },
    { id: 'comandante', label: 'Comandante' },
    { id: 'observador', label: 'Observador' },
  ];

  const afastamentoOptions = [
    { id: 'nenhum', label: 'Nenhum' },
    { id: 'ferias', label: 'Férias' },
    { id: 'licenca', label: 'Licença Médica' },
    { id: 'curso', label: 'Curso' },
    { id: 'folga', label: 'Folga' },
  ];

  // Carregar dados existentes quando o modal abrir
  useEffect(() => {
    if (visible && currentAssignment) {
      setSelectedVTR(currentAssignment.vtr || '');
      setSelectedDisposicao(currentAssignment.disposicao || '');
      setSelectedAfastamento(currentAssignment.afastamento || '');
    } else if (visible) {
      // Reset para valores padrão quando não há assignment
      setSelectedVTR('');
      setSelectedDisposicao('');
      setSelectedAfastamento('nenhum');
    }
  }, [visible, currentAssignment]);

  const handleSave = () => {
    if (!selectedVTR || !selectedDisposicao) {
      Alert.alert('Atenção', 'Por favor, selecione VTR e Disposição');
      return;
    }

    const assignment = {
      vtr: selectedVTR,
      disposicao: selectedDisposicao,
      afastamento: selectedAfastamento || 'nenhum',
    };

    onSave(selectedPM.id, assignment);
    onClose();
  };

  const handleCancel = () => {
    onClose();
  };

  const renderOptionButton = (option, selectedValue, onSelect) => (
    <TouchableOpacity
      key={option.id}
      style={[
        styles.optionButton,
        selectedValue === option.id && styles.optionButtonSelected
      ]}
      onPress={() => onSelect(option.id)}
    >
      <Text style={[
        styles.optionButtonText,
        selectedValue === option.id && styles.optionButtonTextSelected
      ]}>
        {option.label}
      </Text>
    </TouchableOpacity>
  );

  if (!selectedPM) return null;

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={handleCancel}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Configurar Tarefa</Text>
            <TouchableOpacity onPress={handleCancel} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* PM Info */}
          <View style={styles.pmInfo}>
            <Text style={styles.pmName}>{selectedPM.nome}</Text>
            <Text style={styles.pmRank}>{selectedPM.posto}</Text>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* VTR Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Selecionar VTR:</Text>
              <View style={styles.optionsContainer}>
                {vtrOptions.map(option => 
                  renderOptionButton(option, selectedVTR, setSelectedVTR)
                )}
              </View>
            </View>

            {/* Disposição Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Disposição:</Text>
              <View style={styles.optionsContainer}>
                {disposicaoOptions.map(option => 
                  renderOptionButton(option, selectedDisposicao, setSelectedDisposicao)
                )}
              </View>
            </View>

            {/* Afastamento Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Afastamento:</Text>
              <View style={styles.optionsContainer}>
                {afastamentoOptions.map(option => 
                  renderOptionButton(option, selectedAfastamento, setSelectedAfastamento)
                )}
              </View>
            </View>
          </ScrollView>

          {/* Footer Buttons */}
          <View style={styles.footer}>
            <TouchableOpacity 
              style={[styles.footerButton, styles.cancelButton]} 
              onPress={handleCancel}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.footerButton, styles.saveButton]} 
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>Salvar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    fontSize: 18,
    color: '#999',
  },
  pmInfo: {
    padding: 15,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
  },
  pmName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  pmRank: {
    fontSize: 14,
    color: '#666',
    backgroundColor: '#007AFF',
    color: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  optionButtonSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  optionButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  optionButtonTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  footerButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#6c757d',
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
});

export default PMTaskAssignmentModal;