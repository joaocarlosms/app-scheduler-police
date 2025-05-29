import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { Ionicons } from '@expo/vector-icons';

// Mock data based on Figma
const mockAfastamentos = [
  { id: '1', nome: 'Sgt. Pereira', motivo: 'Férias', dataInicio: '01/06/2025', dataTermino: '30/06/2025', status: 'Aprovado' },
  { id: '2', nome: 'Cb. Almeida', motivo: 'Licença Médica', dataInicio: '15/05/2025', dataTermino: '30/05/2025', status: 'Aprovado' },
  { id: '3', nome: 'Ten. Rodrigues', motivo: 'Curso', dataInicio: '10/07/2025', dataTermino: '20/07/2025', status: 'Pendente' },
  { id: '4', nome: 'Sd. Ferreira', motivo: 'Licença Paternidade', dataInicio: '05/06/2025', dataTermino: '25/06/2025', status: 'Aprovado' },
];

const getStatusColor = (status) => {
  switch (status) {
    case 'Aprovado':
      return Colors.success;
    case 'Pendente':
      return Colors.primary;
    case 'Negado':
      return Colors.danger;
    default:
      return Colors.textSecondary;
  }
};

const AfastamentoItem = ({ item, onDetalhesClick }) => (
  <Card style={styles.card}>
    <View style={styles.cardHeader}>
      <Text style={styles.cardTitle}>{item.nome}</Text>
      <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
        {item.status}
      </Text>
    </View>
    <Text style={styles.cardText}>Motivo: {item.motivo}</Text>
    <Text style={styles.cardText}>Período: {item.dataInicio} a {item.dataTermino}</Text>
    <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.iconButton} onPress={() => console.log('Edit Afastamento', item.id)}>
            <Ionicons name="pencil" size={20} color={Colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={() => console.log('Delete Afastamento', item.id)}>
            <Ionicons name="trash" size={20} color={Colors.danger} />
        </TouchableOpacity>
        <Button
            title="Detalhes"
            onPress={() => onDetalhesClick(item.id)}
            style={styles.detailsButton}
            textStyle={styles.detailsButtonText}
            type="primary"
        />
    </View>
  </Card>
);

const AfastamentoListScreen = ({ navigation }) => {
  const handleAddAfastamento = () => {
    console.log('Navigate to CadastrarAfastamento');
    // navigation.navigate('CadastrarAfastamento'); // Uncomment when screen exists
  };

  const handleDetalhes = (id) => {
    console.log(`Navigate to details for Afastamento ID: ${id}`);
    // navigation.navigate('AfastamentoDetail', { afastamentoId: id });
  };

  const renderItem = ({ item }) => (
    <AfastamentoItem item={item} onDetalhesClick={handleDetalhes} />
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleAddAfastamento} style={{ marginRight: Metrics.spacingMedium }}>
          <Ionicons name="add-circle-outline" size={28} color={Colors.textOnPrimary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Search bar placeholder */}
        <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color={Colors.textHint} style={styles.searchIcon} />
            <Text style={styles.searchText}>Pesquisar nome...</Text>
        </View>

        <FlatList
          data={mockAfastamentos}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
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
    paddingTop: Metrics.spacingMedium,
  },
  listContainer: {
    paddingBottom: Metrics.spacingLarge,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBackground,
    borderRadius: Metrics.cornerRadiusMedium,
    paddingHorizontal: Metrics.spacingMedium,
    paddingVertical: Metrics.spacingSmall + 2,
    marginBottom: Metrics.spacingMedium,
  },
  searchIcon: {
      marginRight: Metrics.spacingSmall,
  },
  searchText: {
      color: Colors.textHint,
      fontSize: 14,
  },
  card: {
    marginBottom: Metrics.spacingMedium,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Metrics.spacingSmall,
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    flexShrink: 1,
    marginRight: Metrics.spacingSmall,
  },
  statusText: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  cardText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Metrics.spacingXSmall,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: Metrics.spacingSmall,
  },
  iconButton: {
      padding: Metrics.spacingSmall,
      marginLeft: Metrics.spacingSmall,
  },
  detailsButton: {
    height: 36,
    paddingHorizontal: Metrics.spacingMedium,
    width: 'auto',
    marginLeft: Metrics.spacingSmall,
  },
  detailsButtonText: {
    fontSize: 12,
  },
});

export default AfastamentoListScreen;

