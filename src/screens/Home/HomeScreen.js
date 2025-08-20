import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import Button from '../../components/common/Button';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';

// Placeholder for navigation hook
// import { useNavigation } from '@react-navigation/native';

const HomeScreen = ({ navigation }) => {

  const menuItems = [
    { title: 'CRIAR ESCALA DE SERVIÇO', screen: 'PreencherEscala' },
    { title: 'VISUALIZAR ESCALAS', screen: 'EscalaServico' },
    { title: 'GERENCIAR PELOTÕES', screen: 'PelotaoList' },
    { title: 'GERENCIAR PÁTIOS', screen: 'PatioList' },
    { title: 'GERENCIAR MISSÕES', screen: 'MissaoList' },
    { title: 'GERENCIAR AFASTAMENTOS', screen: 'AfastamentoList' },
  ];

  const handleNavigation = (screen) => {
    console.log(`Navigating to ${screen}...`);
    if (!screen) {
      console.warn('Screen name is missing for this button.');
      return;
    }
    
    try {
      navigation.navigate(screen);
    } catch (error) {
      console.error(`Error navigating to ${screen}:`, error);
    }
  };

  const handleLogout = () => {
    console.log('Logout pressed');
    navigation.replace('Login');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>GERENCIAMENTO ESCALA DE SERVIÇO</Text>

        {menuItems.map((item, index) => (
          <Button
            key={index}
            title={item.title}
            onPress={() => handleNavigation(item.screen)}
            style={styles.menuButton}
          />
        ))}

        <Button title="SAIR" onPress={handleLogout} type="danger" style={styles.logoutButton} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Metrics.spacingLarge,
    paddingVertical: Metrics.spacingXLarge,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Metrics.spacingXLarge,
  },
  menuButton: {
    marginVertical: Metrics.spacingSmall,
  },
  logoutButton: {
    marginTop: Metrics.spacingLarge,
    backgroundColor: Colors.danger,
  },
});

export default HomeScreen;

