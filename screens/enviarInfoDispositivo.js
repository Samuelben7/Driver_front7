
import * as Device from 'expo-device';
import * as Application from 'expo-application';
import axios from 'axios';

export async function enviarInfoDispositivo(userId) {
  const deviceId = Application.androidId || Application.installationId;

  if (!deviceId) {
    console.warn('❌ Device ID está vazio! Não foi possível identificar o dispositivo.');
    return;
  }


  const info = {
    user_id: userId,
    device_id: deviceId,
    userAgent: Device.modelName || 'Desconhecido',
    osName: Device.osName || 'Desconhecido',
    osVersion: Device.osVersion || 'Desconhecido',
    brand: Device.brand || 'Desconhecida',
  };

  try {
    await axios.post('http://192.168.1.114:8000/api/device-info/', info);
  } catch (err) {
    console.log('Erro ao enviar info do dispositivo:', err.message);
  }
}
