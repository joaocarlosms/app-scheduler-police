
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { Colors } from '../../theme/colors'; 
import { Ionicons } from '@expo/vector-icons';
import { MissaoService } from '../../services/MissaoService';

const Metrics = {
  spacingSmall: 8,
  spacingMedium: 16,
  spacingLarge: 24,
  cornerRadiusSmall: 4,
  cornerRadiusMedium: 8,
  borderWidth: 1,
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR');
};

const getStatusColor = (status) => {
  switch (status) {
    case 'planejada':
      return Colors.textSecondary || '#757575';
    case 'em_andamento':
      return Colors.statusOnService || '#e59e31';
    case 'concluida':
      return Colors.statusAvailable || '#4CAF50';
    case 'cancelada':
      return Colors.statusAway || '#E53935';
    default:
      return Colors.textSecondary || '#757575';
  }
};

const getStatusText = (status) => {
  switch (status) {
    case 'planejada':
      return 'Planejada';
    case 'em_andamento':
      return 'Em Andamento';
    case 'concluida':
      return 'Concluída';
    case 'cancelada':
      return 'Cancelada';
    default:
      return status;
  }
};

const MissaoItem = ({ item, onEdit, onDelete }) => (
  <View style={styles.card}>
    <View style={styles.cardContent}>
      <Text style={styles.cardText}>
        <Text style={styles.boldText}>Nome:</Text> {item.nome}
      </Text>
      {item.descricao && (
        <Text style={styles.cardText}>
          <Text style={styles.boldText}>Descrição:</Text> {item.descricao}
        </Text>
      )}
      {item.local && (
        <Text style={styles.cardText}>
          <Text style={styles.boldText}>Local:</Text> {item.local}
        </Text>
      )}
      <Text style={[styles.cardText, { color: getStatusColor(item.status) }]}>
        <Text style={styles.boldText}>Status:</Text> {getStatusText(item.status)}
      </Text>
      <Text style={styles.dateText}>
        {formatDate(item.dataInicio || item.inicio)} - {formatDate(item.dataTermino || item.termino)}
      </Text>
    </View>
    <View style={styles.cardActions}>
      <TouchableOpacity style={styles.iconButton} onPress={() => onEdit(item)}>
        <Ionicons name="pencil" size={24} color={Colors.primary} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.iconButton} onPress={() => onDelete(item)}>
        <Ionicons name="trash" size={24} color={Colors.danger} />
      </TouchableOpacity>
    </View>
  </View>
);

const MissaoListScreen = ({ navigation }) => {
  const [searchText, setSearchText] = useState('');
  const [missoes, setMissoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadMissoes = async () => {
    try {
      setLoading(true);
      const data = await MissaoService.getAllMissoes();
      setMissoes(data);
    } catch (error) {
      console.error('Erro ao carregar missões:', error);
      Alert.alert('Erro', 'Não foi possível carregar a lista de missões.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMissoes();
    setRefreshing(false);
  };

  useEffect(() => {
    loadMissoes();

    const unsubscribe = navigation.addListener('focus', () => {
      loadMissoes();
    });

    return unsubscribe;
  }, [navigation]);

  const handleAddMissao = () => {
    navigation.navigate('CadastrarMissao');
  };

  const handleEditMissao = (missao) => {
    navigation.navigate('CadastrarMissao', { missaoData: missao });
  };

  const handleDeleteMissao = (missao) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Deseja realmente excluir a missão "${missao.nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            try {
              await MissaoService.deleteMissao(missao.id);
              loadMissoes();
              Alert.alert('Sucesso', 'Missão excluída com sucesso!');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir a missão.');
            }
          }
        },
      ]
    );
  };

  // Filter logic based on searchText
  const filteredMissoes = missoes.filter(missao => 
    missao.nome.toLowerCase().includes(searchText.toLowerCase()) ||
    (missao.descricao && missao.descricao.toLowerCase().includes(searchText.toLowerCase())) ||
    (missao.local && missao.local.toLowerCase().includes(searchText.toLowerCase()))
  );

  const renderItem = ({ item }) => (
    <MissaoItem 
      item={item}
      onEdit={handleEditMissao}
      onDelete={handleDeleteMissao}
    />
  );

  // Note: The top header (Back arrow, Bell, User, Settings icons) 
  // is typically handled by the navigation library (e.g., React Navigation).
  // You would configure this in your navigator setup.

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Lista de Missões</Text>

        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <TextInput 
              style={styles.searchInput}
              placeholder="Pesquisar nome da missão"
              placeholderTextColor={Colors.textHint}
              value={searchText}
              onChangeText={setSearchText}
            />
            <Ionicons name="search" size={20} color={Colors.textHint} style={styles.searchIcon} />
          </View>
          <TouchableOpacity style={styles.addButton} onPress={handleAddMissao}>
            <Ionicons name="add" size={30} color={Colors.textOnPrimary || '#FFFFFF'} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={filteredMissoes}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary]}
            />
          }
        />
      </View>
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
    paddingHorizontal: Metrics.spacingMedium,
    paddingTop: Metrics.spacingMedium, // Adjust as needed if header is custom
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Metrics.spacingMedium,
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: Metrics.spacingMedium,
    alignItems: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBackground,
    borderRadius: Metrics.cornerRadiusSmall,
    borderWidth: Metrics.borderWidth,
    borderColor: Colors.border,
    paddingHorizontal: Metrics.spacingSmall,
    height: 45, // Adjust height to match prototype
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.textPrimary,
    height: '100%',
  },
  searchIcon: {
    marginLeft: Metrics.spacingSmall,
  },
  addButton: {
    backgroundColor: Colors.primary,
    borderRadius: Metrics.cornerRadiusSmall,
    padding: Metrics.spacingSmall,
    marginLeft: Metrics.spacingSmall,
    justifyContent: 'center',
    alignItems: 'center',
    height: 45,
    width: 45,
  },
  listContainer: {
    paddingBottom: Metrics.spacingLarge,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Metrics.cornerRadiusMedium,
    borderWidth: Metrics.borderWidth,
    borderColor: Colors.textHint,
    marginBottom: Metrics.spacingMedium,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: Metrics.spacingMedium,
  },
  cardContent: {
    flex: 1, // Takes available space
    marginRight: Metrics.spacingSmall, // Space before actions
  },
  cardActions: {
    justifyContent: 'space-around', // Distribute icons vertically
    alignItems: 'center',
  },
  cardText: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: Metrics.spacingSmall / 2,
    lineHeight: 22, // Improve readability
  },
  boldText: {
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  dateText: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: Metrics.spacingSmall / 2,
  },
  iconButton: {
    padding: Metrics.spacingSmall / 2,
  },
});

export default MissaoListScreen;