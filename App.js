import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import EscalaServicoScreen from './src/screens/EscalaServico/EscalaServicoScreen';
// import AppNavigator  from './src/navigation/AppNavigator'


export default function App() {
  return (
    <>
      <StatusBar style='auto' />
      <EscalaServicoScreen/>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
