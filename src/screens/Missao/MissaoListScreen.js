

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

const mockMissoes = [
  { id: '1', nome: 'Operação Centro Seguro', dataInicio: '01/06/2025', dataTermino: '30/06/2025'},
  { id: '2', nome: 'Operação Bairro Tranquilo', dataInicio: '15/07/2025', dataTermino: '15/08/2025'},
  { id: '3', nome: 'Operação Verão', dataInicio: '01/12/2025', dataTermino: '28/02/2026'}
];

const MissaoItem = ({ item, onEdit, onDelete }) => (
  <View style={styles.card}>
    <View style={styles.cardContent}>
      <Text style={styles.cardText}><Text style={styles.boldText}>Nome:</Text> {item.nome}</Text>
      <Text style={styles.cardText}>
        <Text style={styles.boldText}>Data de Início:</Text> {item.dataInicio}
      </Text>
      <Text style={styles.cardText}>
        <Text style={styles.boldText}>Data de Término:</Text> {item.dataTermino}
      </Text>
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

const MissaoListScreen = ({ navigation }) => {
  const [searchText, setSearchText] = useState('');

  const handleAddMissao = () => {
    navigation.navigate('CadastrarMissao');
  };

  const handleEditMissao = (missao) => {
    navigation.navigate('CadastrarMissao', { missaoData: missao });
  };

  const handleDeleteMissao = (id) => {
    // Aqui você implementaria a lógica de deleção
    console.log('Deletar missão:', id);
  };

  // Filter logic based on searchText (simple example)
  const filteredMissoes = mockMissoes.filter(missao => 
    missao.nome.toLowerCase().includes(searchText.toLowerCase())
  );

  const renderItem = ({ item }) => (
    <MissaoItem 
      item={item}
      onEdit={handleEditMissao}
      onDelete={handleDeleteMissao}
    />
  );

  // Note: The top header (Back arrow, Bell, User, Settings icons) 
  // is typically handled by the navigation library (e.g., React Navigation).
  // You would configure this in your navigator setup.

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Escala de Missões:</Text>

        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <TextInput 
              style={styles.searchInput}
              placeholder="Pesquisar nome da missão"
              placeholderTextColor={Colors.textHint}
              value={searchText}
              onChangeText={setSearchText}
            />
            <Ionicons name="search" size={20} color={Colors.textHint} style={styles.searchIcon} />
          </View>
          <TouchableOpacity style={styles.addButton} onPress={handleAddMissao}>
            <Ionicons name="add" size={30} color={Colors.buttonText} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={filteredMissoes}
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

export default MissaoListScreen;

