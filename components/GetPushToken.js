// GetPushToken.js - VERSÃO ATUALIZADA PARA USAR O PUSHNOTIFICATIONSERVICE
import AsyncStorage from '@react-native-async-storage/async-storage';
import PushNotificationService from './PushNotificationService';

export const salvarPushToken = async (accessToken, tipoUsuario) => {
  try {
    console.log('=== INICIANDO SALVAMENTO DE PUSH TOKEN ===');
    console.log('Tipo de usuário:', tipoUsuario);
    
    // Só salvar para motoboys
    if (tipoUsuario !== 'motoboy') {
      console.log('Usuário não é motoboy, pulando push token');
      return;
    }
    
    // Obter o push token do serviço
    let pushToken = PushNotificationService.getToken();
    
    // Se não tiver token ainda, tentar inicializar
    if (!pushToken) {
      console.log('Push token não encontrado, inicializando...');
      pushToken = await PushNotificationService.initialize();
    }
    
    if (!pushToken) {
      console.warn('Não foi possível obter push token');
      return;
    }
    
    console.log('Push token obtido:', pushToken.substring(0, 20) + '...');
    
    // Enviar para o servidor
    const success = await PushNotificationService.sendTokenToServer(pushToken, accessToken);
    
    if (success) {
      console.log('✅ Push token salvo com sucesso no servidor');
      
      // Salvar localmente também
      await AsyncStorage.setItem('push_token_registered', 'true');
      await AsyncStorage.setItem('push_token', pushToken);
      
    } else {
      console.error('❌ Falha ao salvar push token no servidor');
    }
    
  } catch (error) {
    console.error('Erro ao salvar push token:', error);
  }
};