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
import { ViaturaService } from '../../services/ViaturaService';
import { useMaintenanceChecker } from '../../hooks/useMaintenanceChecker';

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
    case 'disponivel':
      return Colors.statusAvailable || '#4CAF50';
    case 'em_servico':
      return Colors.statusOnService || '#e59e31';
    case 'manutencao':
      return Colors.statusAway || '#E53935';
    case 'baixada':
      return Colors.textSecondary || '#757575';
    default:
      return Colors.textSecondary || '#757575';
  }
};

const getStatusText = (status) => {
  switch (status) {
    case 'disponivel':
      return 'Disponível';
    case 'em_servico':
      return 'Em Serviço';
    case 'manutencao':
      return 'Em Manutenção';
    case 'baixada':
      return 'Baixada';
    default:
      return status;
  }
};

const PatioItem = ({ item, onEdit, onDelete }) => (
  <View style={styles.card}>
    <View style={styles.cardContent}>
      <Text style={styles.cardText}>
        <Text style={styles.boldText}>Prefixo:</Text> {item.prefixo}
      </Text>
      <Text style={styles.cardText}>
        <Text style={styles.boldText}>Placa:</Text> {item.placa}
      </Text>
      <Text style={[styles.cardText, { color: getStatusColor(item.status) }]}>
        <Text style={styles.boldText}>Status:</Text> {getStatusText(item.status)}
      </Text>
      {item.emManutencao && item.manutencao && (
        <>
          <Text style={styles.cardText}>
            <Text style={styles.boldText}>Tipo:</Text> {item.manutencao.tipo?.replace(/_/g, ' ')}
          </Text>
          <Text style={styles.dateText}>
            {formatDate(item.manutencao.dataInicio)} - {formatDate(item.manutencao.dataFim)}
          </Text>
        </>
      )}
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

const PatioListScreen = ({ navigation }) => {
  const [searchText, setSearchText] = useState('');
  const [viaturas, setViaturas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Hook para verificação automática de manutenções
  const { maintenancesEndingSoon, checkMaintenances } = useMaintenanceChecker();

  const loadViaturas = async () => {
    try {
      setLoading(true);
      const data = await ViaturaService.getAllViaturas();
      setViaturas(data);
    } catch (error) {
      console.error('Erro ao carregar viaturas:', error);
      Alert.alert('Erro', 'Não foi possível carregar a lista de viaturas.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadViaturas();
    setRefreshing(false);
  };

  useEffect(() => {
    loadViaturas();

    const unsubscribe = navigation.addListener('focus', () => {
      loadViaturas();
    });

    return unsubscribe;
  }, [navigation]);

  // Mostrar alerta quando há manutenções terminando em breve
  useEffect(() => {
    if (maintenancesEndingSoon.length > 0) {
      const message = maintenancesEndingSoon.length === 1 
        ? `A viatura ${maintenancesEndingSoon[0].prefixo} tem manutenção terminando em breve.`
        : `${maintenancesEndingSoon.length} viaturas têm manutenção terminando em breve.`;
      
      Alert.alert(
        '⚠️ Manutenções Terminando',
        message,
        [
          { text: 'OK', style: 'default' },
          { 
            text: 'Ver Detalhes', 
            onPress: () => {
              console.log('Manutenções terminando:', maintenancesEndingSoon);
            }
          }
        ]
      );
    }
  }, [maintenancesEndingSoon]);

  const handleAddViatura = () => {
    navigation.navigate('CadastrarPatio');
  };

  const handleEditViatura = (viatura) => {
    navigation.navigate('CadastrarPatio', { vtrData: viatura });
  };

  const handleDeleteViatura = (viatura) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Deseja realmente excluir a viatura ${viatura.prefixo}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            try {
              await ViaturaService.deleteViatura(viatura.id);
              loadViaturas();
              Alert.alert('Sucesso', 'Viatura excluída com sucesso!');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir a viatura.');
            }
          }
        },
      ]
    );
  };

  const handleCheckMaintenances = async () => {
    try {
      await checkMaintenances();
      loadViaturas(); // Recarregar após verificação
      Alert.alert('Sucesso', 'Verificação de manutenções realizada!');
    } catch (error) {
      Alert.alert('Erro', 'Erro ao verificar manutenções.');
    }
  };

  // Filter logic based on searchText
  const filteredVTRS = viaturas.filter(vtr => 
    vtr.prefixo.toLowerCase().includes(searchText.toLowerCase()) ||
    vtr.placa.toLowerCase().includes(searchText.toLowerCase())
  );

  const renderItem = ({ item }) => (
    <PatioItem 
      item={item} 
      onEdit={handleEditViatura}
      onDelete={handleDeleteViatura}
    />
  );

  // Note: The top header (Back arrow, Bell, User, Settings icons) 
  // is typically handled by the navigation library (e.g., React Navigation).
  // You would configure this in your navigator setup.

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header com título e botões */}
        <View style={styles.header}>
          <Text style={styles.title}>Pátio de Viaturas</Text>
          <View style={styles.headerButtons}>
            <TouchableOpacity 
              style={styles.checkButton} 
              onPress={handleCheckMaintenances}
            >
              <Ionicons name="refresh" size={20} color={Colors.textOnPrimary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.addButton} onPress={handleAddViatura}>
              <Ionicons name="add" size={24} color={Colors.textOnPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Banner de aviso para manutenções terminando */}
        {maintenancesEndingSoon.length > 0 && (
          <View style={styles.warningBanner}>
            <Ionicons name="warning" size={20} color={Colors.statusAway} />
            <Text style={styles.warningText}>
              {maintenancesEndingSoon.length} manutenção(ões) terminando em breve
            </Text>
          </View>
        )}

        {/* Search Bar */} 
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <TextInput 
              style={styles.searchInput}
              placeholder="Pesquisar prefixo ou placa da VTR"
              placeholderTextColor={Colors.textHint}
              value={searchText}
              onChangeText={setSearchText}
            />
            <Ionicons name="search" size={20} color={Colors.textHint} style={styles.searchIcon} />
          </View>
        </View>

        <FlatList
          data={filteredVTRS}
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Metrics.spacingMedium,
  },
  headerButtons: {
    flexDirection: 'row',
  },
  checkButton: {
    backgroundColor: Colors.primary,
    borderRadius: Metrics.cornerRadiusSmall,
    padding: 8,
    marginRight: 8,
  },
  addButton: {
    backgroundColor: Colors.primary,
    borderRadius: Metrics.cornerRadiusSmall,
    padding: 8,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3CD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: Colors.statusAway,
  },
  warningText: {
    marginLeft: 8,
    color: '#856404',
    fontWeight: '500',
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
    height: 45,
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
    padding: 8,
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
    padding: Metrics.spacingSmall / 2, // Smaller padding around icons
  },
});

export default PatioListScreen;