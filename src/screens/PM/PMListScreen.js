import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Alert
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { Ionicons } from '@expo/vector-icons';
import { PolicialService } from '../../services/PolicialService';
import { AuthService } from '../../services/AuthService';

export const PMListScreen = ({ navigation }) => {
  const [pms, setPMs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadPMs = async () => {
    try {
      setLoading(true);
      const data = await PolicialService.getAllPMs();
      setPMs(data);
    } catch (error) {
      console.error('Erro ao carregar PMs:', error);
      Alert.alert('Erro', 'Não foi possível carregar a lista de policiais');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadPMs();

    const unsubscribe = navigation.addListener('focus', () => {
      loadPMs();
    });

    return unsubscribe;
  }, [navigation]);

  const handleDelete = async (pmId) => {
    try {
      Alert.alert(
        'Confirmar exclusão',
        'Tem certeza que deseja excluir este policial?',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Excluir',
            style: 'destructive',
            onPress: async () => {
              await PolicialService.deletePM(pmId);
              await loadPMs();
              Alert.alert('Sucesso', 'Policial excluído com sucesso!');
            }
          }
        ]
      );
    } catch (error) {
      console.error('Erro ao excluir policial:', error);
      Alert.alert('Erro', 'Não foi possível excluir o policial');
    }
  };

  const renderItem = ({ item }) => (
    <Card style={styles.card}>
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.pmName}>{item.nome}</Text>
          <Text style={styles.graduacao}>{item.graduacao}</Text>
        </View>

        <Text style={styles.nomeGuerra}>Nome de Guerra: {item.nomeGuerra}</Text>

        {item.possuiAfastamento && (
          <View style={styles.afastamentoContainer}>
            <Text style={styles.afastamentoTitle}>Afastamento:</Text>
            <Text style={styles.afastamentoText}>
              {item.afastamento.tipo} - {new Date(item.afastamento.dataInicio).toLocaleDateString()} a{' '}
              {new Date(item.afastamento.dataFim).toLocaleDateString()}
            </Text>
          </View>
        )}

        {AuthService.isAdmin() && (
          <View style={styles.actions}>
            <TouchableOpacity
              onPress={() => navigation.navigate('EditarPM', { pmData: item })}
              style={styles.actionButton}
            >
              <Text>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleDelete(item.id)}
              style={[styles.actionButton, styles.deleteButton]}
            >
              <Text style={styles.deleteText}>Excluir</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color={Colors.textHint} style={styles.searchIcon} />
            <Text style={styles.searchText}>Pesquisar policial</Text>
          </View>
          {AuthService.isAdmin() && (
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => navigation.navigate('CadastrarPM')}
            >
              <Ionicons name="add" size={30} color={Colors.buttonText} />
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          data={pms}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          refreshing={refreshing}
          onRefresh={loadPMs}
          contentContainerStyle={styles.listContainer}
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Metrics.spacingMedium,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBackground,
    borderRadius: Metrics.cornerRadiusMedium,
    paddingHorizontal: Metrics.spacingMedium,
    paddingVertical: Metrics.spacingSmall,
  },
  searchIcon: {
    marginRight: Metrics.spacingSmall,
  },
  searchText: {
    color: Colors.textHint,
    fontSize: 14,
  },
  addButton: {
    backgroundColor: Colors.buttonBackground,
    borderRadius: Metrics.cornerRadiusSmall,
    padding: Metrics.spacingSmall,
    marginLeft: Metrics.spacingSmall,
    height: 45,
    width: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingBottom: Metrics.spacingLarge,
  },
  card: {
    marginBottom: Metrics.spacingMedium,
  },
  cardContent: {
    padding: Metrics.spacingMedium,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Metrics.spacingSmall,
  },
  pmName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  graduacao: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  nomeGuerra: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Metrics.spacingSmall,
  },
  afastamentoContainer: {
    marginTop: Metrics.spacingSmall,
    padding: Metrics.spacingSmall,
    backgroundColor: Colors.warning + '20',
    borderRadius: Metrics.cornerRadiusSmall,
  },
  afastamentoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.warning,
    marginBottom: 4,
  },
  afastamentoText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: Metrics.spacingMedium,
  },
  actionButton: {
    padding: Metrics.spacingSmall,
    marginLeft: Metrics.spacingSmall,
  },
  deleteButton: {
    backgroundColor: Colors.danger + '20',
    borderRadius: Metrics.cornerRadiusSmall,
  },
  deleteText: {
    color: Colors.danger,
  },
});
