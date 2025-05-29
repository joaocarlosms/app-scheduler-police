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

const HomeScreen = ({ navigation }) => { // Receive navigation prop
  // const navigation = useNavigation(); // Use hook if not passed as prop

  const menuItems = [
    { title: 'CRIAR ESCALA DE SERVIÇO', screen: 'PreencherEscala' },
    { title: 'VISUALIZAR ESCALAS', screen: 'EscalaList' }, // Assuming EscalaListScreen exists
    { title: 'GERENCIAR PELOTÕES', screen: 'PelotaoList' },
    { title: 'GERENCIAR PÁTIOS', screen: 'PatioList' },
    { title: 'GERENCIAR VTRS', screen: 'ViaturaList' },
    { title: 'GERENCIAR MISSÕES', screen: 'MissaoList' },
    { title: 'GERENCIAR AFASTAMENTOS', screen: 'AfastamentoList' },
  ];

  const handleNavigation = (screen) => {
    console.log(`Navigating to ${screen}...`);
    if (screen) {
      navigation.navigate(screen);
    } else {
      console.warn('Screen name is missing for this button.');
    }
  };

  const handleLogout = () => {
    console.log('Logout pressed');
    // In a real app, clear auth state and navigate to Login
    // navigation.replace('Login');
  };

  // Add header configuration directly in AppNavigator for now
  // React Navigation options can configure the header title and actions (like logout)

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>GERENCIAMENTO ESCALA DE SERVIÇO PM-SP</Text>

        {menuItems.map((item, index) => (
          <Button
            key={index}
            title={item.title}
            onPress={() => handleNavigation(item.screen)}
            style={styles.menuButton}
          />
        ))}

        {/* Placeholder for Logout - usually in header */}
        {/* <Button title="Logout" onPress={handleLogout} type="danger" style={styles.logoutButton} /> */}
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
  // logoutButton: {
  //   marginTop: Metrics.spacingLarge,
  //   backgroundColor: Colors.danger, // Example override
  // },
});

export default HomeScreen;

