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
const mockViaturas = [
  { id: '1', prefixo: 'VTR-112', tipo: 'Sedan', status: 'Disponível' },
  { id: '2', prefixo: 'VTR-237', tipo: 'SUV', status: 'Em Serviço' },
  { id: '3', prefixo: 'VTR-114', tipo: 'Moto', status: 'Disponível' },
  { id: '4', prefixo: 'VTR-120', tipo: 'Caminhonete', status: 'Manutenção' },
];

const getStatusColor = (status) => {
  switch (status) {
    case 'Disponível':
      return Colors.success;
    case 'Manutenção':
      return Colors.danger;
    case 'Em Serviço':
      return Colors.primary;
    default:
      return Colors.textSecondary;
  }
};

const ViaturaItem = ({ item, onDetalhesClick }) => (
  <Card style={styles.card}>
    <View style={styles.cardHeader}>
      <Text style={styles.cardTitle}>{item.prefixo}</Text>
      <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
        {item.status}
      </Text>
    </View>
    <Text style={styles.cardText}>Tipo: {item.tipo}</Text>
    <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.iconButton} onPress={() => console.log('Edit Viatura', item.id)}>
            <Ionicons name="pencil" size={20} color={Colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={() => console.log('Delete Viatura', item.id)}>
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

const ViaturaListScreen = ({ navigation }) => {
  const handleAddViatura = () => {
    console.log('Navigate to CadastrarViatura');
    // navigation.navigate('CadastrarViatura'); // Uncomment when screen exists
  };

  const handleDetalhes = (id) => {
    console.log(`Navigate to details for Viatura ID: ${id}`);
    // navigation.navigate('ViaturaDetail', { viaturaId: id });
  };

  const renderItem = ({ item }) => (
    <ViaturaItem item={item} onDetalhesClick={handleDetalhes} />
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleAddViatura} style={{ marginRight: Metrics.spacingMedium }}>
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
            <Text style={styles.searchText}>Pesquisar prefixo da VTR...</Text>
        </View>

        <FlatList
          data={mockViaturas}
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
  },
  statusText: {
    fontSize: 14,
    fontWeight: 'bold',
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

export default ViaturaListScreen;

