import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';

const PMTaskAssignmentModal = ({ visible, onClose, selectedPM, onSave, currentAssignment }) => {
  const [assignment, setAssignment] = useState({
    tipo: 'servico', // 'servico' ou 'disposicao'
    vtr: '',
    funcao: '', // 'motorista', 'comandante', etc.
    observacoes: '',
  });

  useEffect(() => {
    if (currentAssignment) {
      setAssignment(currentAssignment);
    } else {
      setAssignment({
        tipo: 'servico',
        vtr: '',
        funcao: '',
        observacoes: '',
      });
    }
  }, [currentAssignment]);

  const handleSave = () => {
    onSave(selectedPM.id, {
      ...assignment,
      pmId: selectedPM.id,
      pmNome: selectedPM.nome,
      pmPosto: selectedPM.posto
    });
    onClose();
  };

  const vtrs = ['VTR-001', 'VTR-002', 'VTR-003'];
  const funcoes = ['Comandante', 'Motorista', 'Patrulheiro'];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Atribuir Tarefa</Text>
            <Text style={styles.pmInfo}>{selectedPM?.nome}</Text>
          </View>

          <ScrollView style={styles.form}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Tipo de Serviço</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={assignment.tipo}
                  onValueChange={(value) => setAssignment({ ...assignment, tipo: value })}
                  style={styles.picker}
                >
                  <Picker.Item label="Em Serviço" value="servico" />
                  <Picker.Item label="À Disposição" value="disposicao" />
                </Picker>
              </View>
            </View>

            {assignment.tipo === 'servico' && (
              <>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>VTR</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={assignment.vtr}
                      onValueChange={(value) => setAssignment({ ...assignment, vtr: value })}
                      style={styles.picker}
                    >
                      <Picker.Item label="Selecione uma VTR" value="" />
                      {vtrs.map((vtr) => (
                        <Picker.Item key={vtr} label={vtr} value={vtr} />
                      ))}
                    </Picker>
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Função</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={assignment.funcao}
                      onValueChange={(value) => setAssignment({ ...assignment, funcao: value })}
                      style={styles.picker}
                    >
                      <Picker.Item label="Selecione uma função" value="" />
                      {funcoes.map((funcao) => (
                        <Picker.Item key={funcao} label={funcao} value={funcao} />
                      ))}
                    </Picker>
                  </View>
                </View>
              </>
            )}

            <View style={styles.formGroup}>
              <Text style={styles.label}>Observações</Text>
              <TextInput
                style={styles.textInput}
                value={assignment.observacoes}
                onChangeText={(text) => setAssignment({ ...assignment, observacoes: text })}
                placeholder="Digite observações adicionais"
                multiline
              />
            </View>
          </ScrollView>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
            >
              <Text style={styles.buttonText}>CANCELAR</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.saveButton]}
              onPress={handleSave}
            >
              <Text style={styles.buttonText}>SALVAR</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 12,
    maxHeight: '80%',
  },
  modalHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  pmInfo: {
    fontSize: 16,
    color: '#666',
  },
  form: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
  },
  picker: {
    height: 50,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#f8f9fa',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  button: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: Colors.danger || '#dc3545',
  },
  saveButton: {
    backgroundColor: Colors.success || '#28a745',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default PMTaskAssignmentModal;