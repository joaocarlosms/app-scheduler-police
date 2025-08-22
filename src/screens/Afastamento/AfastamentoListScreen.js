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
import { Metrics } from '../../theme/dimensions';
import { Ionicons } from '@expo/vector-icons';
import { AfastamentoService } from '../../services/AfastamentoService';

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR');
};

const getTipoText = (tipo) => {
  const tipoMap = {
    'FERIAS': 'Férias',
    'LP': 'Licença Prêmio',
    'COMPENSACAO_MENSAL': 'Compensação Mensal',
    'DS': 'Dispensa de Serviço',
    'CONVALESCENCA_MEDICA': 'Convalescença Médica',
    'LTS': 'Licença para Tratamento de Saúde',
    'DOACAO_SANGUE': 'Doação de Sangue',
    'CURSO': 'Curso',
    'EAP': 'Exercício de Apresentação Periódica',
    'PAAPM': 'PAAPM',
    'OUTROS': 'Outros'
  };
  return tipoMap[tipo] || tipo;
};

const AfastamentoItem = ({ item }) => {
  // Função para obter o nome do policial de forma inteligente
  const getNomePolicial = () => {
    // Primeiro tenta nomePolicial diretamente
    if (item.nomePolicial) {
      return item.nomePolicial;
    }
    
    // Se não tem, tenta buscar no objeto policial
    if (item.policial && item.policial.nome) {
      return item.policial.nome;
    }
    
    // Se não tem nenhum, mostra policialId como fallback
    if (item.policialId) {
      return `ID: ${item.policialId}`;
    }
    
    return 'Nome não informado';
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <Text style={styles.cardText}>
          <Text style={styles.boldText}>Policial:</Text> {getNomePolicial()}
        </Text>
        <Text style={styles.cardText}>
          <Text style={styles.boldText}>Tipo:</Text> {getTipoText(item.tipo)}
        </Text>
        <Text style={styles.dateText}>
          {formatDate(item.dataInicio)} - {formatDate(item.dataFim)}
        </Text>
      </View>
    </View>
  );
};

const AfastamentoListScreen = ({ navigation }) => {
  const [searchText, setSearchText] = useState('');
  const [afastamentos, setAfastamentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAfastamentos = async () => {
    try {
      setLoading(true);
      const data = await AfastamentoService.getAllAfastamentos();
      setAfastamentos(data);
      console.log(`📋 ${data.length} afastamentos carregados`);
    } catch (error) {
      console.error('Erro ao carregar afastamentos:', error);
      Alert.alert('Erro', 'Não foi possível carregar a lista de afastamentos.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAfastamentos();
    setRefreshing(false);
  };

  useEffect(() => {
    loadAfastamentos();

    const unsubscribe = navigation.addListener('focus', () => {
      loadAfastamentos();
    });

    return unsubscribe;
  }, [navigation]);

  // Filter logic based on searchText
  const filteredAfastamentos = afastamentos.filter(afastamento => {
    const searchLower = searchText.toLowerCase();
    
    // Busca no nomePolicial direto
    if (afastamento.nomePolicial && afastamento.nomePolicial.toLowerCase().includes(searchLower)) {
      return true;
    }
    
    // Busca no nome do policial vinculado
    if (afastamento.policial && afastamento.policial.nome && 
        afastamento.policial.nome.toLowerCase().includes(searchLower)) {
      return true;
    }
    
    // Busca no tipo do afastamento
    if (getTipoText(afastamento.tipo).toLowerCase().includes(searchLower)) {
      return true;
    }
    
    return false;
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Carregando afastamentos...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Lista de Afastamentos</Text>
          <Text style={styles.subtitle}>
            {filteredAfastamentos.length} afastamento(s) encontrado(s)
          </Text>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por policial ou tipo..."
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        <FlatList
          data={filteredAfastamentos}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <AfastamentoItem item={item} />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.flatListContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                Nenhum afastamento encontrado
              </Text>
              <Text style={styles.emptySubtext}>
                Não há afastamentos cadastrados no sistema
              </Text>
            </View>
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
    paddingTop: Metrics.spacingMedium,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  header: {
    marginBottom: Metrics.spacingMedium,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Metrics.spacingXSmall,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  searchContainer: {
    marginBottom: Metrics.spacingMedium,
  },
  searchInput: {
    backgroundColor: Colors.inputBackground,
    borderRadius: Metrics.cornerRadiusMedium,
    paddingHorizontal: Metrics.spacingMedium,
    paddingVertical: Metrics.spacingMedium,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Metrics.cornerRadiusMedium,
    padding: Metrics.spacingMedium,
    marginBottom: Metrics.spacingMedium,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardContent: {
    flex: 1,
  },
  cardText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Metrics.spacingXSmall,
  },
  boldText: {
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  dateText: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: '500',
    marginTop: Metrics.spacingXSmall,
  },
  flatListContent: {
    paddingBottom: Metrics.spacingLarge,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textSecondary,
    marginBottom: Metrics.spacingSmall,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.textHint,
    textAlign: 'center',
  },
});

export default AfastamentoListScreen;