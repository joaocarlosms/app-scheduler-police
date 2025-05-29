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
const mockMissoes = [
  { id: '1', nome: 'Operação Centro Seguro', dataInicio: '01/06/2025', dataTermino: '30/06/2025', status: 'Em Andamento' },
  { id: '2', nome: 'Operação Bairro Tranquilo', dataInicio: '15/07/2025', dataTermino: '15/08/2025', status: 'Planejada' },
  { id: '3', nome: 'Operação Verão', dataInicio: '01/12/2025', dataTermino: '28/02/2026', status: 'Planejada' },
];

const getStatusColor = (status) => {
  switch (status) {
    case 'Em Andamento':
      return Colors.primary;
    case 'Planejada':
      return Colors.success;
    case 'Concluída':
      return Colors.textSecondary;
    default:
      return Colors.textPrimary;
  }
};

const MissaoItem = ({ item, onDetalhesClick }) => (
  <Card style={styles.card}>
    <View style={styles.cardHeader}>
      <Text style={styles.cardTitle}>{item.nome}</Text>
      <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
        {item.status}
      </Text>
    </View>
    <Text style={styles.cardText}>Período: {item.dataInicio} a {item.dataTermino}</Text>
    {/* Add description if available in data */}
    <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.iconButton} onPress={() => console.log('Edit Missao', item.id)}>
            <Ionicons name="pencil" size={20} color={Colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={() => console.log('Delete Missao', item.id)}>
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

const MissaoListScreen = ({ navigation }) => {
  const handleAddMissao = () => {
    console.log('Navigate to CadastrarMissao');
    // navigation.navigate('CadastrarMissao'); // Uncomment when screen exists
  };

  const handleDetalhes = (id) => {
    console.log(`Navigate to details for Missao ID: ${id}`);
    // navigation.navigate('MissaoDetail', { missaoId: id });
  };

  const renderItem = ({ item }) => (
    <MissaoItem item={item} onDetalhesClick={handleDetalhes} />
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleAddMissao} style={{ marginRight: Metrics.spacingMedium }}>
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
            <Text style={styles.searchText}>Pesquisar nome da Missão...</Text>
        </View>

        <FlatList
          data={mockMissoes}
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
    flexShrink: 1, // Allow title to shrink if status is long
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

export default MissaoListScreen;

