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

const mockPelotoes = [
  {
    id: '1',
    nome: 'João',
    graduacao: 'TEN PM',
    status: 'Férias',
    inicio: '21/01/2025',
    termino: '15/02/2025',
  },
  { id: '2', nome: 'Otávio', graduacao: 'SGT', status: 'À disposição' },
  { id: '3', nome: 'Roger', graduacao: 'SD', status: 'À disposição' },
  { id: '4', nome: 'Roger', graduacao: 'SD', status: 'À disposição' }, // Added another Roger to match prototype
];

const getStatusColor = (status) => {
  if (status === 'Férias') {
    return Colors.statusAway;
  }
  if (status === 'À disposição') {
    return Colors.statusAvailable;
  }
  return Colors.textSecondary;
};

const PelotaoItem = ({ item }) => (
  <View style={styles.card}>
    <View style={styles.cardContent}>
      <Text style={styles.cardText}><Text style={styles.boldText}>Nome:</Text> {item.nome}</Text>
      <Text style={styles.cardText}><Text style={styles.boldText}>Posto/Grad:</Text> {item.graduacao}</Text>
      <Text style={styles.cardText}>
        <Text style={styles.boldText}>Status:</Text> 
        <Text style={{ color: getStatusColor(item.status) }}> {item.status}</Text>
      </Text>
      {item.status === 'Férias' && item.inicio && item.termino && (
        <Text style={[styles.cardText, styles.dateText]}>
          início - {item.inicio} término - {item.termino}
        </Text>
      )}
    </View>
    <View style={styles.cardActions}>
      <TouchableOpacity 
        style={styles.iconButton} 
        onPress={() => navigation.navigate('CadastrarPM', { pmId: item.id, pmData: item })}
      >
        <Ionicons name="pencil" size={24} color={Colors.primary} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.iconButton} onPress={() => console.log('Delete Pelotao', item.id)}>
        <Ionicons name="trash" size={24} color={Colors.danger} />
      </TouchableOpacity>
    </View>
  </View>
);

const PelotaoListScreen = ({ navigation }) => {
  const [searchText, setSearchText] = useState('');

  const handleAddPelotao = () => {
    navigation.navigate('CadastrarPM');
  };

  // Filter logic based on searchText (simple example)
  const filteredPelotoes = mockPelotoes.filter(pm => 
    pm.nome.toLowerCase().includes(searchText.toLowerCase())
  );

  const renderItem = ({ item }) => (
    <PelotaoItem item={item} />
  );

  // Note: The top header (Back arrow, Bell, User, Settings icons) 
  // is typically handled by the navigation library (e.g., React Navigation).
  // You would configure this in your navigator setup.

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Add Title */} 
        <Text style={styles.title}>Lista de Policiais Militares</Text>

        {/* Search Bar and Add Button */} 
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
          <TouchableOpacity style={styles.addButton} onPress={handleAddPelotao}>
            <Ionicons name="add" size={30} color={Colors.buttonText} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={filteredPelotoes} // Use filtered data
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

export default PelotaoListScreen;