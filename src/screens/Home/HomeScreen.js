import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import Button from '../../components/common/Button';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';
import { Ionicons } from '@expo/vector-icons';
import { useSystemChecker } from '../../hooks/useSystemChecker';

// Placeholder for navigation hook
// import { useNavigation } from '@react-navigation/native';

const HomeScreen = ({ navigation }) => {
  // Hook para verificação automática do sistema
  const { 
    maintenancesEndingSoon, 
    afastamentosEndingSoon, 
    totalAlerts, 
    checkAllSystems,
    isChecking 
  } = useSystemChecker();

  const menuItems = [
    { title: 'CRIAR ESCALA DE SERVIÇO', screen: 'PreencherEscala' },
    { title: 'VISUALIZAR ESCALAS', screen: 'EscalaServico' },
    { title: 'GERENCIAR PELOTÕES', screen: 'PelotaoList' },
    { title: 'GERENCIAR PÁTIOS', screen: 'PatioList' },
    { title: 'GERENCIAR MISSÕES', screen: 'MissaoList' },
    { title: 'GERENCIAR AFASTAMENTOS', screen: 'AfastamentoList' },
  ];

  // Mostrar alertas quando houver notificações
  useEffect(() => {
    if (totalAlerts > 0) {
      const alerts = [];
      
      if (maintenancesEndingSoon.length > 0) {
        alerts.push(`${maintenancesEndingSoon.length} manutenção(ões) de viatura terminando em breve`);
      }
      
      if (afastamentosEndingSoon.length > 0) {
        alerts.push(`${afastamentosEndingSoon.length} afastamento(s) de PM terminando em breve`);
      }
      
      Alert.alert(
        '⚠️ Alertas do Sistema',
        alerts.join('\n\n'),
        [
          { text: 'OK', style: 'default' },
          { 
            text: 'Ver Detalhes', 
            onPress: () => {
              console.log('Manutenções:', maintenancesEndingSoon);
              console.log('Afastamentos:', afastamentosEndingSoon);
            }
          }
        ]
      );
    }
  }, [totalAlerts, maintenancesEndingSoon, afastamentosEndingSoon]);

  const handleSystemCheck = async () => {
    try {
      await checkAllSystems();
      Alert.alert('Sucesso', 'Verificação completa do sistema realizada!');
    } catch (error) {
      Alert.alert('Erro', 'Erro ao verificar sistema.');
    }
  };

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
        {/* Header com título e alertas */}
        <View style={styles.header}>
          <Text style={styles.title}>GERENCIAMENTO ESCALA DE SERVIÇO</Text>
          
          {/* Indicador de alertas */}
          {totalAlerts > 0 && (
            <View style={styles.alertIndicator}>
              <Ionicons name="warning" size={20} color={Colors.warning || '#FF9800'} />
              <Text style={styles.alertText}>{totalAlerts} alerta(s)</Text>
            </View>
          )}
          
          {/* Botão de verificação manual */}
          <TouchableOpacity 
            style={styles.checkButton}
            onPress={handleSystemCheck}
            disabled={isChecking}
          >
            <Ionicons 
              name={isChecking ? "refresh" : "checkmark-circle"} 
              size={24} 
              color={Colors.textOnPrimary || '#FFFFFF'} 
            />
            <Text style={styles.checkButtonText}>
              {isChecking ? 'Verificando...' : 'Verificar Sistema'}
            </Text>
          </TouchableOpacity>
        </View>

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
  header: {
    width: '100%',
    alignItems: 'center',
    marginBottom: Metrics.spacingXLarge,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Metrics.spacingMedium,
  },
  alertIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3CD',
    padding: 8,
    borderRadius: 8,
    marginBottom: Metrics.spacingMedium,
    borderLeftWidth: 4,
    borderLeftColor: Colors.warning || '#FF9800',
  },
  alertText: {
    marginLeft: 8,
    color: '#856404',
    fontWeight: '500',
  },
  checkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    padding: 12,
    borderRadius: 8,
    marginBottom: Metrics.spacingMedium,
  },
  checkButtonText: {
    marginLeft: 8,
    color: Colors.textOnPrimary || '#FFFFFF',
    fontWeight: '500',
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

