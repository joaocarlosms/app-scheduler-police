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
import Button from '../../components/common/Button'; // Reusing the common button for details
import { Ionicons } from '@expo/vector-icons'; // Assuming Expo for icons

// Mock data based on Figma
const mockPelotoes = [
  { id: '1', nome: 'Pelotão Alpha', codigo: 'PM-001', responsavel: 'Cap. Silva', status: 'Ativo' },
  { id: '2', nome: 'Pelotão Bravo', codigo: 'PM-002', responsavel: 'Ten. Oliveira', status: 'Ativo' },
  { id: '3', nome: 'Pelotão Charlie', codigo: 'PM-003', responsavel: 'Sgt. Santos', status: 'Inativo' },
];

const PelotaoItem = ({ item, onDetalhesClick }) => (
  <Card style={styles.card}>
    <View style={styles.cardHeader}>
      <Text style={styles.cardTitle}>{item.nome}</Text>
      <Text style={styles.cardSubtitle}>{item.codigo}</Text>
    </View>
    <Text style={styles.cardText}>Responsável: {item.responsavel}</Text>
    <Text style={styles.cardText}>Status: {item.status}</Text>
    <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.iconButton} onPress={() => console.log('Edit Pelotao', item.id)}>
            <Ionicons name="pencil" size={20} color={Colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={() => console.log('Delete Pelotao', item.id)}>
            <Ionicons name="trash" size={20} color={Colors.danger} />
        </TouchableOpacity>
        <Button
            title="Detalhes"
            onPress={() => onDetalhesClick(item.id)}
            style={styles.detailsButton}
            textStyle={styles.detailsButtonText}
            type="primary" // Or a custom type for smaller buttons
        />
    </View>
  </Card>
);

const PelotaoListScreen = ({ navigation }) => {
  const handleAddPelotao = () => {
    navigation.navigate('CadastrarPelotao');
  };

  const handleDetalhes = (id) => {
    console.log(`Navigate to details for Pelotao ID: ${id}`);
    // navigation.navigate('PelotaoDetail', { pelotaoId: id });
  };

  const renderItem = ({ item }) => (
    <PelotaoItem item={item} onDetalhesClick={handleDetalhes} />
  );

  // Configure header options in AppNavigator to add the '+' button
  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleAddPelotao} style={{ marginRight: Metrics.spacingMedium }}>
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
            <Text style={styles.searchText}>Pesquisar nome do PM...</Text>
        </View>

        <FlatList
          data={mockPelotoes}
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
    paddingHorizontal: Metrics.spacingMedium, // Adjusted padding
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
    height: 36, // Smaller button
    paddingHorizontal: Metrics.spacingMedium,
    width: 'auto', // Adjust width automatically
    marginLeft: Metrics.spacingSmall,
  },
  detailsButtonText: {
    fontSize: 12,
  },
});

export default PelotaoListScreen;

