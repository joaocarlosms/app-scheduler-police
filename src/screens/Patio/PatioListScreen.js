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
const mockPatios = [
  { id: '1', nome: 'Pátio Central', codigo: 'PC-01', localizacao: 'Zona Norte', status: 'Disponível' },
  { id: '2', nome: 'Pátio Leste', codigo: 'PL-02', localizacao: 'Zona Leste', status: 'Lotado' },
  { id: '3', nome: 'Pátio Sul', codigo: 'PS-03', localizacao: 'Zona Sul', status: 'Disponível' },
];

const PatioItem = ({ item, onDetalhesClick }) => (
  <Card style={styles.card}>
    <View style={styles.cardHeader}>
      <Text style={styles.cardTitle}>{item.nome}</Text>
      <Text style={styles.cardSubtitle}>{item.codigo}</Text>
    </View>
    <Text style={styles.cardText}>Localização: {item.localizacao}</Text>
    <Text style={styles.cardText}>Status: {item.status}</Text>
    <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.iconButton} onPress={() => console.log('Edit Patio', item.id)}>
            <Ionicons name="pencil" size={20} color={Colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={() => console.log('Delete Patio', item.id)}>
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

const PatioListScreen = ({ navigation }) => {
  const handleAddPatio = () => {
    console.log('Navigate to CadastrarPatio');
    // navigation.navigate('CadastrarPatio'); // Uncomment when screen exists
  };

  const handleDetalhes = (id) => {
    console.log(`Navigate to details for Patio ID: ${id}`);
    // navigation.navigate('PatioDetail', { patioId: id });
  };

  const renderItem = ({ item }) => (
    <PatioItem item={item} onDetalhesClick={handleDetalhes} />
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleAddPatio} style={{ marginRight: Metrics.spacingMedium }}>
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
            <Text style={styles.searchText}>Pesquisar nome do Pátio...</Text>
        </View>

        <FlatList
          data={mockPatios}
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
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  cardSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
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

export default PatioListScreen;

