
// services/PushNotificationService.js
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

class PushNotificationService {
  constructor() {
    this.expoPushToken = null;
    this.notificationListener = null;
    this.responseListener = null;
  }

  async initialize() {
    try {
      console.log('Inicializando serviço de push notifications...');
      
      // Configurar como as notificações devem ser apresentadas
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        }),
      });

      // Registrar para push notifications
      const token = await this.registerForPushNotificationsAsync();
      
      if (token) {
        this.expoPushToken = token;
        console.log('Push token obtido:', token);
        
        // Salvar token localmente
        await AsyncStorage.setItem('push_token', token);
        
        return token;
      } else {
        console.warn('Não foi possível obter push token');
        return null;
      }
      
    } catch (error) {
      console.error('Erro ao inicializar push notifications:', error);
      return null;
    }
  }

  async registerForPushNotificationsAsync() {
    let token;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
        sound: 'default',
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        console.warn('Falha ao obter permissão para push notifications!');
        return null;
      }
      
      try {
        const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
        
        if (!projectId) {
          console.warn('Project ID não encontrado, usando método alternativo...');
        }
        
        token = await Notifications.getExpoPushTokenAsync({
          projectId: projectId,
        });
        
        console.log('Token gerado:', token.data);
        return token.data;
        
      } catch (error) {
        console.error('Erro ao obter token:', error);
        return null;
      }
      
    } else {
      console.warn('Deve usar dispositivo físico para push notifications');
      return null;
    }
  }

  setupListeners(navigation = null) {
    // Listener para notificações recebidas enquanto app está em foreground
    this.notificationListener = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notificação recebida:', notification);
      this.handleNotificationReceived(notification);
    });

    // Listener para quando usuário toca na notificação
    this.responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notificação tocada:', response);
      this.handleNotificationResponse(response, navigation);
    });

    return {
      notificationListener: this.notificationListener,
      responseListener: this.responseListener
    };
  }

  handleNotificationReceived(notification) {
    const { title, body, data } = notification.request.content;
    
    // Aqui você pode adicionar lógica personalizada
    console.log(`Notificação: ${title} - ${body}`);
    
    if (data?.type) {
      switch (data.type) {
        case 'documents_approved':
          console.log('Documentos aprovados!');
          break;
        case 'documents_rejected':
          console.log('Documentos rejeitados');
          break;
        default:
          console.log('Tipo de notificação:', data.type);
      }
    }
  }

  handleNotificationResponse(response, navigation = null) {
    const { data } = response.notification.request.content;
    
    if (!navigation) {
      console.log('Navigation não disponível para redirecionamento');
      return;
    }

    // Redirecionar baseado no tipo de notificação
    if (data?.type) {
      switch (data.type) {
        case 'documents_approved':
          // Redirecionar para home ou tela de sucesso
          navigation.navigate('Home');
          break;
          
        case 'documents_rejected':
          // Redirecionar para tela de documentos
          navigation.navigate('Docments');
          break;
          
        default:
          console.log('Tipo de notificação não mapeado:', data.type);
      }
    }
  }

  async sendTokenToServer(token, userToken = null) {
    try {
      const API_URL = 'http://192.168.1.114:8000'; 
      
      if (!userToken) {
        userToken = await AsyncStorage.getItem('@token_access');
      }
      
      if (!userToken) {
        console.warn('Token de autenticação não encontrado');
        return false;
      }

      const response = await fetch(`${API_URL}/api/register-push-token/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          push_token: token,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Push token registrado no servidor:', result);
        return true;
      } else {
        console.error('Erro ao registrar push token:', response.status);
        return false;
      }
      
    } catch (error) {
      console.error('Erro ao enviar token para servidor:', error);
      return false;
    }
  }

  async removeTokenFromServer(userToken = null) {
    try {
      const API_URL = 'http://192.168.1.114:8000'; // Substitua pela sua URL
      
      if (!userToken) {
        userToken = await AsyncStorage.getItem('@token_access');
      }
      
      if (!userToken) {
        console.warn('Token de autenticação não encontrado');
        return false;
      }

      const response = await fetch(`${API_URL}/api/remove-push-token/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${userToken}`,
        },
      });

      if (response.ok) {
        console.log('Push token removido do servidor');
        return true;
      } else {
        console.error('Erro ao remover push token:', response.status);
        return false;
      }
      
    } catch (error) {
      console.error('Erro ao remover token do servidor:', error);
      return false;
    }
  }

  cleanup() {
    if (this.notificationListener) {
      Notifications.removeNotificationSubscription(this.notificationListener);
    }
    if (this.responseListener) {
      Notifications.removeNotificationSubscription(this.responseListener);
    }
  }

  getToken() {
    return this.expoPushToken;
  }
}

export default new PushNotificationService();