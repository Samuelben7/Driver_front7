// App.js - VERSÃO ATUALIZADA
import React, { useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppState, Platform } from 'react-native';

import SplashScreenMotorista from './screens/Inicial';
import Login from './screens/Login';
import Analizing from './screens/Analizing';
import Home from './screens/Home';
import Cadastro from './screens/Cadastro';
import SendToEmail from './screens/SendToEmail';
import Perfil from './screens/Perfil';
import Docments from './screens/Docments';

import PushNotificationService from './components/PushNotificationService';

const Stack = createNativeStackNavigator();

export default function App() {
  const navigationRef = useRef();
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    // Inicializar notificações push
    initializePushNotifications();

    // Listener para mudanças no estado do app
    const subscription = AppState.addEventListener('change', nextAppState => {
      appState.current = nextAppState;
      console.log('AppState:', nextAppState);
    });

    return () => {
      // Cleanup
      subscription?.remove();
      PushNotificationService.cleanup();
    };
  }, []);

  const initializePushNotifications = async () => {
    try {
      console.log('Inicializando push notifications...');
      
      // Inicializar o serviço
      const token = await PushNotificationService.initialize();
      
      if (token) {
        // Configurar listeners
        PushNotificationService.setupListeners(navigationRef.current);
        
        console.log('Push notifications configuradas com sucesso!');
      } else {
        console.warn('Falha ao configurar push notifications');
      }
      
    } catch (error) {
      console.error('Erro ao inicializar push notifications:', error);
    }
  };

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashScreenMotorista} />
        <Stack.Screen name="Cadastro" component={Cadastro} />
        <Stack.Screen name="Docments" component={Docments} />
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Perfil" component={Perfil} />
        <Stack.Screen name="SendToEmail" component={SendToEmail} />
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Analizing" component={Analizing} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}