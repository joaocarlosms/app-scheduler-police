import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Colors } from '../../theme/colors'; 
import { Ionicons } from '@expo/vector-icons'; // Assuming Expo for icons

const Metrics = {
  spacingSmall: 8,
  spacingMedium: 16,
  spacingLarge: 24,
  cornerRadiusSmall: 4,
  cornerRadiusMedium: 8,
  borderWidth: 1,
};

const mockVTRS = [
  {
    id: '1',
    prefixo: 'VTR-001',
    status: 'Manutenção',
    inicio: '21/01/2025',
    termino: '30/01/2025',
  },
  { id: '2', prefixo: 'VTR-002', status: 'Disponível' },
  { id: '3', prefixo: 'VTR-003', status: 'Em Serviço' },
  { id: '4', prefixo: 'VTR-004', status: 'Disponível' }
];

const getStatusColor = (status) => {
  if (status === 'Manutenção') {
    return Colors.statusAway;
  }
  if (status === 'Disponível') {
    return Colors.statusAvailable;
  }
  if(status === 'Em Serviço')
  return Colors.statusOnService;
};

const PatioItem = ({ item, onEdit, onDelete }) => (
  <View style={styles.card}>
    <View style={styles.cardContent}>
      <Text style={styles.cardText}><Text style={styles.boldText}>Prefixo:</Text> {item.prefixo}</Text>
      <Text style={styles.cardText}>
        <Text style={styles.boldText}>Status:</Text> 
        <Text style={{ color: getStatusColor(item.status) }}> {item.status}</Text>
      </Text>
      {item.status === 'Manutenção' && item.inicio && item.termino && (
        <Text style={[styles.cardText, styles.dateText]}>
          início - {item.inicio} término - {item.termino}
        </Text>
      )}
    </View>
    <View style={styles.cardActions}>
      <TouchableOpacity style={styles.iconButton} onPress={() => onEdit(item)}>
        <Ionicons name="pencil" size={24} color={Colors.primary} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.iconButton} onPress={() => onDelete(item.id)}>
        <Ionicons name="trash" size={24} color={Colors.danger} />
      </TouchableOpacity>
    </View>
  </View>
);

const PatioListScreen = ({ navigation }) => {
  const [searchText, setSearchText] = useState('');

  const handleAddViatura = () => {
    navigation.navigate('CadastrarPatio');
  };

  const handleEditViatura = (viatura) => {
    navigation.navigate('CadastrarPatio', { vtrData: viatura });
  };

  const handleDeleteViatura = (id) => {
    // Aqui você implementaria a lógica de deleção
    console.log('Deletar viatura:', id);
  };

  // Filter logic based on searchText (simple example)
  const filteredVTRS = mockVTRS.filter(vtr => 
    vtr.prefixo.toLowerCase().includes(searchText.toLowerCase())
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
        {/* Add Title */} 
        <Text style={styles.title}>Escala do Pátio:</Text>

        {/* Search Bar and Add Button */} 
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <TextInput 
              style={styles.searchInput}
              placeholder="Pesquisar prefixo da VTR"
              placeholderTextColor={Colors.textHint}
              value={searchText}
              onChangeText={setSearchText}
            />
            <Ionicons name="search" size={20} color={Colors.textHint} style={styles.searchIcon} />
          </View>
          <TouchableOpacity style={styles.addButton} onPress={handleAddViatura}>
            <Ionicons name="add" size={30} color={Colors.buttonText} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={filteredVTRS} //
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
    paddingTop: Metrics.spacingMedium, // Adjust as needed if header is custom
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Metrics.spacingMedium,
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
    backgroundColor: Colors.buttonBackground,
    borderRadius: Metrics.cornerRadiusSmall,
    padding: Metrics.spacingSmall,
    marginLeft: Metrics.spacingSmall,
    justifyContent: 'center',
    alignItems: 'center',
    height: 45, // Match search bar height
    width: 45, // Make it square
  },
  listContainer: {
    paddingBottom: Metrics.spacingLarge,
  },
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius: Metrics.cornerRadiusMedium,
    borderWidth: Metrics.borderWidth,
    borderColor: Colors.border,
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