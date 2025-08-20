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
  { 
    id: '1', 
    policial: 'João Silva',
    tipo: 'FÉRIAS',
    motivo: 'Férias regulamentares',
    inicio: '2025-08-01',
    termino: '2025-08-30'
  },
  { 
    id: '2', 
    policial: 'Maria Santos',
    tipo: 'Licença Médica',
    motivo: 'Tratamento de saúde',
    inicio: '2025-08-15',
    termino: '2025-08-22'
  },
  { 
    id: '3', 
    policial: 'Pedro Costa',
    tipo: 'Curso',
    motivo: 'Curso de especialização',
    inicio: '2025-09-01',
    termino: '2025-09-15'
  }
];

const AfastamentoItem = ({ item, onEdit, onDelete, onDetalhesClick }) => (
  <Card style={styles.card}>
    <View style={styles.cardContent}>
      <Text style={styles.cardTitle}>Policial</Text>
      <Text style={styles.cardText}>{item.policial}</Text>
      <Text style={styles.cardTitle}>Tipo</Text>
      <Text style={styles.cardText}>{item.tipo}</Text>
      <Text style={styles.cardTitle}>Período</Text>
      <Text style={styles.cardText}>{new Date(item.inicio).toLocaleDateString('pt-BR')} - {new Date(item.termino).toLocaleDateString('pt-BR')}</Text>
    </View> 
    <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.iconButton} onPress={() => onEdit(item)}>
            <Ionicons name="pencil" size={20} color={Colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={() => onDelete(item.id)}>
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
    navigation.navigate('CadastrarAfastamento');
  };

  const handleEditAfastamento = (afastamento) => {
    navigation.navigate('CadastrarAfastamento', { afastamentoData: afastamento });
  };

  const handleDeleteAfastamento = (id) => {
    // Aqui você implementaria a lógica de deleção
    console.log('Deletar afastamento:', id);
  };

  const handleDetalhes = (id) => {
    console.log(`Navigate to details for Afastamento ID: ${id}`);
    // navigation.navigate('AfastamentoDetail', { afastamentoId: id });
  };

  const renderItem = ({ item }) => (
    <AfastamentoItem 
      item={item} 
      onEdit={handleEditAfastamento}
      onDelete={handleDeleteAfastamento}
      onDetalhesClick={handleDetalhes}
    />
  );

  // React.useLayoutEffect(() => {
  //   navigation.setOptions({
  //     headerRight: () => (
  //       <TouchableOpacity onPress={handleAddAfastamento} style={{ marginRight: Metrics.spacingMedium }}>
  //         <Ionicons name="add-circle-outline" size={28} color={Colors.textOnPrimary} />
  //       </TouchableOpacity>
  //     ),
  //   });
  // }, [navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.searchBar}>
              <Ionicons name="search" size={20} color={Colors.textHint} style={styles.searchIcon} />
              <Text style={styles.searchText}>Pesquisar nome do afastamento</Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={handleAddAfastamento}>
            <Ionicons name="add" size={30} color={Colors.buttonText} />
          </TouchableOpacity>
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
  cardContent: {
    flex: 1, // Takes available space
    marginRight: Metrics.spacingSmall, // Space before actions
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Metrics.spacingMedium,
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
  addButton: {
    backgroundColor: Colors.buttonBackground,
    borderRadius: Metrics.cornerRadiusSmall,
    padding: Metrics.spacingSmall,
    marginLeft: Metrics.spacingSmall,
    justifyContent: 'center',
    alignItems: 'center',
    height: 45,
    width: 45,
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

