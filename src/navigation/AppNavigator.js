import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from '../screens/Auth/LoginScreen';
import HomeScreen from '../screens/Home/HomeScreen';
import PreencherEscalaScreen from '../screens/Escala/PreencherEscalaScreen';
import PelotaoListScreen from '../screens/Pelotao/PelotaoListScreen';
import CadastrarPelotaoScreen from '../screens/Pelotao/CadastrarPelotaoScreen';
import PatioListScreen from '../screens/Patio/PatioListScreen';
import CadastrarPatioScreen from '../screens/Patio/CadastrarPatioScreen'; // Placeholder
import ViaturaListScreen from '../screens/Viatura/ViaturaListScreen';
import CadastrarViaturaScreen from '../screens/Viatura/CadastrarViaturaScreen'; // Placeholder
import MissaoListScreen from '../screens/Missao/MissaoListScreen';
import CadastrarMissaoScreen from '../screens/Missao/CadastrarMissaoScreen'; // Placeholder
import AfastamentoListScreen from '../screens/Afastamento/AfastamentoListScreen';
import CadastrarAfastamentoScreen from '../screens/Afastamento/CadastrarAfastamentoScreen'; // Placeholder

import { Colors } from '../theme/colors';

const Stack = createStackNavigator();

// Placeholder for Auth state logic
const isAuthenticated = false; // Replace with actual auth state logic later

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={isAuthenticated ? "Home" : "Login"}
        screenOptions={{
          headerStyle: {
            backgroundColor: Colors.primaryDark,
          },
          headerTintColor: Colors.textOnPrimary,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          headerBackTitleVisible: false,
        }}
      >
        {isAuthenticated ? (
          <>
            <Stack.Screen 
              name="Home" 
              component={HomeScreen} 
              options={{ title: 'Início' }} 
            />
            <Stack.Screen 
              name="PreencherEscala" 
              component={PreencherEscalaScreen} 
              options={{ title: 'Preencher Escala' }} 
            />
            <Stack.Screen 
              name="PelotaoList" 
              component={PelotaoListScreen} 
              options={{ title: 'Pelotões' }} 
            />
            <Stack.Screen 
              name="CadastrarPelotao" 
              component={CadastrarPelotaoScreen} 
              options={{ title: 'Cadastrar Pelotão' }} 
            />
            <Stack.Screen 
              name="PatioList"
              component={PatioListScreen} 
              options={{ title: 'Pátios' }}
            />
            <Stack.Screen 
              name="CadastrarPatio"
              component={CadastrarPatioScreen} 
              options={{ title: 'Cadastrar Pátio' }} 
            />
            <Stack.Screen 
              name="ViaturaList" 
              component={ViaturaListScreen} 
              options={{ title: 'Viaturas' }} 
            />
            <Stack.Screen 
              name="CadastrarViatura" 
              component={CadastrarViaturaScreen} 
              options={{ title: 'Cadastrar Viatura' }} 
            />
            <Stack.Screen 
              name="MissaoList" 
              component={MissaoListScreen} 
              options={{ title: 'Missões' }} 
            />
            <Stack.Screen 
              name="CadastrarMissao" 
              component={CadastrarMissaoScreen} 
              options={{ title: 'Cadastrar Missão' }} 
            />
            <Stack.Screen 
              name="AfastamentoList" 
              component={AfastamentoListScreen} 
              options={{ title: 'Afastamentos' }} 
            />
            <Stack.Screen 
              name="CadastrarAfastamento" 
              component={CadastrarAfastamentoScreen} 
              options={{ title: 'Cadastrar Afastamento' }} 
            />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          // Add ForgotPasswordScreen etc. here if needed
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;

