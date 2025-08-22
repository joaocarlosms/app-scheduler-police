import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '../../theme/colors';

const PMTaskAssignmentCard = ({ pm, onSave, currentAssignment, onDisposicaoSelect, viaturasDisponiveis = [], loadingViaturas = false }) => {
  const [selectedType, setSelectedType] = useState('servico');
  const [selectedVtr, setSelectedVtr] = useState('');
  const [selectedFunction, setSelectedFunction] = useState('');

  useEffect(() => {
    if (currentAssignment) {
      setSelectedType(currentAssignment.tipo || 'servico');
      setSelectedVtr(currentAssignment.vtr || '');
      setSelectedFunction(currentAssignment.funcao || '');
    }
  }, [currentAssignment]);

  const vtrs = viaturasDisponiveis.map(viatura => viatura.prefixo);
  const functions = ['Motorista', 'Comandante', 'Patrulheiro'];

  const handleSave = (vtr, funcao) => {
    const assignment = {
      tipo: selectedType,
      vtr: vtr,
      funcao: funcao,
      pmId: pm.id,
      pmNome: pm.nome,
      pmPosto: pm.posto
    };
    onSave(pm.id, assignment);
  };

  const renderVtrOptions = () => (
    <View style={styles.optionsContainer}>
      {loadingViaturas ? (
        <View style={styles.loadingViaturas}>
          <Text style={styles.loadingViaturasText}>Carregando viaturas...</Text>
        </View>
      ) : vtrs.length === 0 ? (
        <View style={styles.noViaturas}>
          <Text style={styles.noViaturasText}>Nenhuma viatura disponível</Text>
        </View>
      ) : (
        vtrs.map((vtr) => (
          <TouchableOpacity
            key={vtr}
            style={[
              styles.optionButton,
              selectedVtr === vtr && styles.optionButtonSelected,
            ]}
            onPress={() => {
              setSelectedVtr(vtr);
              if (selectedFunction) {
                handleSave(vtr, selectedFunction);
              }
            }}
          >
            <Text style={[
              styles.optionText,
              selectedVtr === vtr && styles.optionTextSelected
            ]}>
              {vtr}
            </Text>
          </TouchableOpacity>
        ))
      )}
    </View>
  );

  const renderFunctionOptions = () => (
    <View style={styles.optionsContainer}>
      {functions.map((func) => (
        <TouchableOpacity
          key={func}
          style={[
            styles.optionButton,
            selectedFunction === func && styles.optionButtonSelected,
          ]}
          onPress={() => {
            setSelectedFunction(func);
            if (selectedVtr) {
              handleSave(selectedVtr, func);
            }
          }}
        >
          <Text style={[
            styles.optionText,
            selectedFunction === func && styles.optionTextSelected
          ]}>
            {func}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderTypeOptions = () => (
    <View style={styles.typeContainer}>
      <TouchableOpacity
        style={[
          styles.typeButton,
          selectedType === 'servico' && styles.typeButtonSelected,
        ]}
        onPress={() => setSelectedType('servico')}
      >
        <Text style={[
          styles.typeText,
          selectedType === 'servico' && styles.typeTextSelected
        ]}>
          Em Serviço
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.typeButton,
          selectedType === 'disposicao' && styles.typeButtonSelected,
        ]}
        onPress={() => {
          setSelectedType('disposicao');
          // Chama o callback para notificar que foi selecionado À Disposição
          if (onDisposicaoSelect) {
            onDisposicaoSelect(pm.id);
          }
          // Salva a atribuição como À Disposição
          const assignment = {
            tipo: 'disposicao',
            vtr: '',
            funcao: '',
            pmId: pm.id,
            pmNome: pm.nome,
            pmPosto: pm.posto
          };
          onSave(pm.id, assignment);
        }}
      >
        <Text style={[
          styles.typeText,
          selectedType === 'disposicao' && styles.typeTextSelected
        ]}>
          À Disposição
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.card}>
      <Text style={styles.pmName}>{pm.nome}</Text>
      {renderTypeOptions()}
      {selectedType === 'servico' && (
        <>
          <Text style={styles.sectionTitle}>Selecione a VTR:</Text>
          {renderVtrOptions()}
          <Text style={styles.sectionTitle}>Selecione a Função:</Text>
          {renderFunctionOptions()}
        </>
      )}
      {currentAssignment && (
        <View style={styles.currentAssignment}>
          <Text style={styles.currentAssignmentText}>
            Atribuição atual: {currentAssignment.tipo === 'disposicao' 
              ? 'À Disposição'
              : `${currentAssignment.vtr} - ${currentAssignment.funcao}`}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  pmName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  typeContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  typeButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  typeButtonSelected: {
    backgroundColor: Colors.primary || '#007AFF',
  },
  typeText: {
    fontSize: 16,
    color: '#333',
  },
  typeTextSelected: {
    color: '#fff',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  optionButton: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  optionButtonSelected: {
    backgroundColor: Colors.primary || '#007AFF',
  },
  optionText: {
    fontSize: 14,
    color: '#333',
  },
  optionTextSelected: {
    color: '#fff',
  },
  currentAssignment: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 4,
  },
  currentAssignmentText: {
    color: '#666',
    fontSize: 14,
  },
  loadingViaturas: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  loadingViaturasText: {
    color: '#666',
    fontSize: 14,
    fontStyle: 'italic',
  },
  noViaturas: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffeaa7',
  },
  noViaturasText: {
    color: '#856404',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default PMTaskAssignmentCard;
