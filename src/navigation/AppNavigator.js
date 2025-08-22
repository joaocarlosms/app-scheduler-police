import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from '../screens/Auth/LoginScreen';
import HomeScreen from '../screens/Home/HomeScreen';
import PreencherEscalaScreen from '../screens/Escala/PreencherEscalaScreen';
import PelotaoListScreen from '../screens/Pelotao/PelotaoListScreen';
import PatioListScreen from '../screens/Patio/PatioListScreen';
import CadastrarPatioScreen from '../screens/Patio/CadastrarPatioScreen';
// import CadastrarViaturaScreen from '../screens/Viatura/CadastrarViaturaScreen';
import MissaoListScreen from '../screens/Missao/MissaoListScreen';
import CadastrarMissaoScreen from '../screens/Missao/CadastrarMissaoScreen';
import AfastamentoListScreen from '../screens/Afastamento/AfastamentoListScreen';
import CadastrarAfastamentoScreen from '../screens/Afastamento/CadastrarAfastamentoScreen';
import EscalaServicoScreen from '../screens/EscalaServico/EscalaServicoScreen';
import PreviewEscalaScreen from '../screens/Escala/PreviewEscalaScreen';
import CadastrarPMScreen from '../screens/PM/CadastrarPMScreen';
import { PMListScreen } from '../screens/PM/PMListScreen';
import { CadastrarPelotaoScreen } from '../screens/Pelotao/CadastrarPelotaoScreen';

import { Colors } from '../theme/colors';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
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
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: false }} 
        />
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
          name="EscalaServico" 
          component={EscalaServicoScreen} 
          options={{ title: 'Escala de Serviço' }} 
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
          name="EditarPelotao" 
          component={CadastrarPelotaoScreen} 
          options={{ title: 'Editar Pelotão' }} 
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
        {/* <Stack.Screen 
          name="ViaturaList" 
          component={ViaturaListScreen} 
          options={{ title: 'Viaturas' }} 
        />
        <Stack.Screen 
          name="CadastrarViatura" 
          component={CadastrarViaturaScreen} 
          options={{ title: 'Cadastrar Viatura' }} 
        /> */}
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
        <Stack.Screen 
          name="PreviewEscala"
          component={PreviewEscalaScreen}
          options={{ title: 'Pré-visualização da Escala' }}
        />
        <Stack.Screen 
          name="PMList"
          component={PMListScreen}
          options={{ title: 'Policiais Militares' }}
        />
        <Stack.Screen 
          name="CadastrarPM"
          component={CadastrarPMScreen}
          options={{ title: 'Cadastrar PM' }}
        />
        <Stack.Screen 
          name="EditarPM"
          component={CadastrarPMScreen}
          options={{ title: 'Editar PM' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;

