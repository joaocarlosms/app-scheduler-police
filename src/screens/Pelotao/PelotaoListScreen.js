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
import { PolicialService } from '../../services/PolicialService';
import { AuthService } from '../../services/AuthService';
import { useAfastamentoChecker } from '../../hooks/useAfastamentoChecker';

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
  if (status === 'EM_AFASTAMENTO') {
    return Colors.statusAway;
  }
  if (status === 'A_DISPOSICAO') {
    return Colors.statusAvailable;
  }
  return Colors.textSecondary;
};

const getStatusText = (status) => {
  if (status === 'EM_AFASTAMENTO') {
    return 'Em Afastamento';
  }
  if (status === 'A_DISPOSICAO') {
    return 'À Disposição';
  }
  return status;
};

const PMItem = ({ item, onEdit, onDelete }) => {
  return (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <Text style={styles.cardText}>
          <Text style={styles.boldText}>Nome:</Text> {item.nome}
        </Text>
        <Text style={styles.cardText}>
          <Text style={styles.boldText}>Nome de Guerra:</Text> {item.nomeGuerra}
        </Text>
        <Text style={styles.cardText}>
          <Text style={styles.boldText}>Posto/Graduação:</Text> {item.postoGraduacao}
        </Text>
        <Text style={[styles.cardText, { color: getStatusColor(item.status) }]}>
          <Text style={styles.boldText}>Status:</Text> {getStatusText(item.status)}
        </Text>
        {item.possuiAfastamento && item.afastamento && (
          <>
            <Text style={styles.cardText}>
              <Text style={styles.boldText}>Tipo Afastamento:</Text> {item.afastamento.tipo?.replace(/_/g, ' ')}
            </Text>
            <Text style={styles.dateText}>
              {formatDate(item.afastamento.dataInicio)} - {formatDate(item.afastamento.dataFim)}
            </Text>
          </>
        )}
      </View>
      {AuthService.isAdmin() && (
        <View style={styles.cardActions}>
          <TouchableOpacity 
            style={styles.iconButton} 
            onPress={() => onEdit(item)}
          >
            <Ionicons name="pencil" size={24} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.iconButton} 
            onPress={() => onDelete(item)}
          >
            <Ionicons name="trash" size={24} color={Colors.danger} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const PelotaoListScreen = ({ navigation }) => {
  const [searchText, setSearchText] = useState('');
  const [pms, setPms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Hook para verificação automática de afastamentos
  const { afastamentosEndingSoon, checkAfastamentos } = useAfastamentoChecker();

  const loadPMs = async () => {
    try {
      setLoading(true);
      const data = await PolicialService.getAllPMs();
      setPms(data);
    } catch (error) {
      console.error('Erro ao carregar PMs:', error);
      Alert.alert('Erro', 'Não foi possível carregar a lista de PMs.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPMs();
    setRefreshing(false);
  };

  useEffect(() => {
    loadPMs();

    // Atualiza a lista quando voltar para esta tela
    const unsubscribe = navigation.addListener('focus', () => {
      loadPMs();
    });

    return unsubscribe;
  }, [navigation]);

  // Mostrar alerta quando há afastamentos terminando em breve
  useEffect(() => {
    if (afastamentosEndingSoon.length > 0) {
      const message = afastamentosEndingSoon.length === 1 
        ? `O PM ${afastamentosEndingSoon[0].pm.nomeGuerra} tem afastamento terminando em ${afastamentosEndingSoon[0].diasRestantes} dia(s).`
        : `${afastamentosEndingSoon.length} PMs têm afastamento terminando em breve.`;
      
      Alert.alert(
        '⚠️ Afastamentos Terminando',
        message,
        [
          { text: 'OK', style: 'default' },
          { 
            text: 'Ver Detalhes', 
            onPress: () => {
              console.log('Afastamentos terminando:', afastamentosEndingSoon);
            }
          }
        ]
      );
    }
  }, [afastamentosEndingSoon]);

  const handleAddPM = () => {
    navigation.navigate('CadastrarPelotao');
  };

  const handleEditPM = (pm) => {
    navigation.navigate('CadastrarPelotao', { pmData: pm });
  };

  const handleDeletePM = (pm) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Deseja realmente excluir o PM ${pm.nomeGuerra}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            try {
              await PolicialService.deletePM(pm.id);
              loadPMs(); // Recarrega a lista
              Alert.alert('Sucesso', 'PM excluído com sucesso!');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir o PM.');
            }
          }
        },
      ]
    );
  };

  const handleCheckAfastamentos = async () => {
    try {
      await checkAfastamentos();
      loadPMs(); // Recarregar após verificação
      Alert.alert('Sucesso', 'Verificação de afastamentos realizada!');
    } catch (error) {
      Alert.alert('Erro', 'Erro ao verificar afastamentos.');
    }
  };

  const filteredPMs = pms.filter(pm => 
    pm.nome.toLowerCase().includes(searchText.toLowerCase()) ||
    pm.nomeGuerra.toLowerCase().includes(searchText.toLowerCase()) ||
    pm.postoGraduacao.toLowerCase().includes(searchText.toLowerCase())
  );

  const renderItem = ({ item }) => (
    <PMItem 
      item={item} 
      onEdit={handleEditPM}
      onDelete={handleDeletePM}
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
          <Text style={styles.title}>Policiais Militares</Text>
          <View style={styles.headerButtons}>
            <TouchableOpacity 
              style={styles.checkButton} 
              onPress={handleCheckAfastamentos}
            >
              <Ionicons name="refresh" size={20} color={Colors.textOnPrimary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.addButton} onPress={handleAddPM}>
              <Ionicons name="add" size={24} color={Colors.textOnPrimary || '#FFFFFF'} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Banner de aviso para afastamentos terminando */}
        {afastamentosEndingSoon.length > 0 && (
          <View style={styles.warningBanner}>
            <Ionicons name="warning" size={20} color={Colors.statusAway} />
            <Text style={styles.warningText}>
              {afastamentosEndingSoon.length} afastamento(s) terminando em breve
            </Text>
          </View>
        )}

        {/* Search Bar */} 
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <TextInput 
              style={styles.searchInput}
              placeholder="Buscar PM por nome"
              placeholderTextColor={Colors.textHint}
              value={searchText}
              onChangeText={setSearchText}
            />
            <Ionicons name="search" size={20} color={Colors.textHint} style={styles.searchIcon} />
          </View>
        </View>

        <FlatList
          data={filteredPMs}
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
    borderColor: Colors.textHint || '#9E9E9E',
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
    padding: 8,
  },
  listContainer: {
    paddingBottom: Metrics.spacingLarge,
  },
  card: {
    backgroundColor: Colors.surface || '#F5F5F5',
    borderRadius: Metrics.cornerRadiusMedium,
    borderWidth: Metrics.borderWidth,
    borderColor: Colors.textHint || '#9E9E9E',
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

export default PelotaoListScreen;