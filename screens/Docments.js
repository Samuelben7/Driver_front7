import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

export default function UploadDocumentsScreen() {
  const navigation = useNavigation();
  const [cnh, setCnh] = useState(null);
  const [crlv, setCrlv] = useState(null);
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const getToken = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('@token_access');
        if (storedToken) setToken(storedToken);
      } catch (error) {
        console.log('Erro ao recuperar token:', error);
      }
    };
    getToken();
  }, []);

  const pickFile = async (type) => {
    try {
      console.log(`Selecionando arquivo para: ${type}`);
      
      // Configuração específica para cada tipo de documento
      const pickerOptions = {
        type: type === 'cnh' ? 
          ['application/pdf', 'image/*'] : // CNH pode ser PDF ou imagem
          ['application/pdf'], // CRLV só PDF
        copyToCacheDirectory: true,
        multiple: false,
      };

      const result = await DocumentPicker.getDocumentAsync(pickerOptions);
      
      console.log('Resultado do picker:', result);

      // Verificação mais robusta do resultado
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        
        console.log('Arquivo selecionado:', file);

        // Validação do arquivo
        if (!file.uri || !file.name) {
          Alert.alert('Erro', 'Arquivo inválido selecionado.');
          return;
        }

        const fileData = {
          uri: file.uri,
          name: file.name,
          type: file.mimeType || 'application/octet-stream',
          size: file.size,
        };

        if (type === 'cnh') {
          setCnh(fileData);
          Alert.alert('Sucesso', `CNH selecionada: ${file.name}`);
        }
        
        if (type === 'crlv') {
          setCrlv(fileData);
          Alert.alert('Sucesso', `CRLV selecionado: ${file.name}`);
        }
      } else if (result.canceled) {
        console.log('Seleção cancelada pelo usuário');
      } else {
        // Fallback para versões mais antigas do expo-document-picker
        if (result.type === 'success' && result.uri) {
          const fileData = {
            uri: result.uri,
            name: result.name,
            type: result.mimeType || 'application/octet-stream',
            size: result.size,
          };

          if (type === 'cnh') {
            setCnh(fileData);
            Alert.alert('Sucesso', `CNH selecionada: ${result.name}`);
          }
          
          if (type === 'crlv') {
            setCrlv(fileData);
            Alert.alert('Sucesso', `CRLV selecionado: ${result.name}`);
          }
        } else {
          Alert.alert('Atenção', 'Nenhum arquivo foi selecionado.');
        }
      }
    } catch (err) {
      console.error('Erro ao selecionar arquivo:', err);
      Alert.alert('Erro', `Não foi possível selecionar o arquivo: ${err.message}`);
    }
  };

  const handleUpload = async () => {
    if (!cnh || !crlv) {
      Alert.alert('Atenção', 'Escolha ambos os arquivos antes de enviar.');
      return;
    }

    if (!token) {
      Alert.alert('Erro', 'Token não encontrado. Faça login novamente.');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      
      // Anexar CNH
      formData.append('foto_cnh', {
        uri: cnh.uri,
        name: cnh.name,
        type: cnh.type,
      });

      // Anexar CRLV
      formData.append('crlv_pdf', {
        uri: crlv.uri,
        name: crlv.name,
        type: crlv.type,
      });

      console.log('Enviando documentos...');

      const response = await fetch('http://192.168.1.114:8000/api/motoboys/profile/', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          // Remover Content-Type para multipart/form-data - o FormData define automaticamente
        },
        body: formData,
      });

      console.log('Status da resposta:', response.status);

      if (response.ok) {
        Alert.alert('Sucesso', 'Documentos enviados com sucesso!', [
          { text: 'OK', onPress: () => navigation.navigate('Analizing') }
        ]);
      } else {
        const errorData = await response.json();
        console.log('Erro da API:', errorData);
        Alert.alert('Erro', 'Não foi possível enviar os documentos. Tente novamente.');
      }
    } catch (err) {
      console.error('Erro no upload:', err);
      Alert.alert('Erro', 'Falha ao conectar com o servidor. Verifique sua conexão.');
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enviar Documentos</Text>
      <Text style={styles.subtitle}>Selecione os documentos necessários</Text>

      {/* Botão CNH */}
      <TouchableOpacity style={styles.button} onPress={() => pickFile('cnh')}>
        <Text style={styles.buttonText}>📄 Escolher CNH (PDF/Imagem)</Text>
      </TouchableOpacity>
      {cnh && (
        <View style={styles.fileContainer}>
          <Text style={styles.fileInfo}>✅ CNH: {cnh.name}</Text>
          <Text style={styles.fileMeta}>
            Tipo: {cnh.type} | Tamanho: {formatFileSize(cnh.size)}
          </Text>
        </View>
      )}

      {/* Botão CRLV */}
      <TouchableOpacity style={styles.button} onPress={() => pickFile('crlv')}>
        <Text style={styles.buttonText}>🚗 Escolher CRLV (PDF)</Text>
      </TouchableOpacity>
      {crlv && (
        <View style={styles.fileContainer}>
          <Text style={styles.fileInfo}>✅ CRLV: {crlv.name}</Text>
          <Text style={styles.fileMeta}>
            Tipo: {crlv.type} | Tamanho: {formatFileSize(crlv.size)}
          </Text>
        </View>
      )}

      {/* Botão Enviar */}
      <TouchableOpacity
        style={[styles.uploadButton, (!cnh || !crlv || loading) && styles.disabledButton]}
        onPress={handleUpload}
        disabled={!cnh || !crlv || loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>🚀 Enviar Documentos</Text>
        )}
      </TouchableOpacity>

      {/* Instruções */}
      <View style={styles.instructionsContainer}>
        <Text style={styles.instructionsTitle}>📋 Instruções:</Text>
        <Text style={styles.instructionsText}>• CNH: Aceita PDF ou imagem</Text>
        <Text style={styles.instructionsText}>• CRLV: Apenas PDF</Text>
        <Text style={styles.instructionsText}>• Certifique-se de que os documentos estejam legíveis</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    justifyContent: 'center', 
    backgroundColor: '#f5f5f5' 
  },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginBottom: 10, 
    textAlign: 'center', 
    color: '#001f3f' 
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  button: { 
    padding: 15, 
    backgroundColor: '#007AFF', 
    borderRadius: 10, 
    marginVertical: 10, 
    alignItems: 'center', 
    shadowColor: '#007AFF', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 3, 
    elevation: 3 
  },
  uploadButton: { 
    padding: 18, 
    backgroundColor: '#8B0000', 
    borderRadius: 10, 
    marginVertical: 20, 
    alignItems: 'center', 
    shadowColor: '#8B0000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 5, 
    elevation: 5 
  },
  disabledButton: {
    backgroundColor: '#ccc',
    shadowColor: '#ccc',
  },
  buttonText: { 
    color: '#fff', 
    fontWeight: '700', 
    fontSize: 16 
  },
  fileContainer: {
    backgroundColor: '#e8f5e8',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  fileInfo: { 
    fontSize: 14, 
    color: '#2e7d32', 
    fontWeight: '600',
    marginBottom: 5,
  },
  fileMeta: {
    fontSize: 12,
    color: '#666',
  },
  instructionsContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  instructionsText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
});