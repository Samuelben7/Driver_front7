import React, { useState, useCallback } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, 
  KeyboardAvoidingView, Platform, ScrollView, Linking, ImageBackground, Image 
} from 'react-native';
import Logo from '../assets/12345.png';
import Fundo from '../assets/fundo2.png';
import { AntDesign } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';  // <-- Importa a navegação
import * as Device from 'expo-device';
import * as Application from 'expo-application';
import axios from 'axios';



export default function Cadastro() {
  const navigation = useNavigation();  // <-- Hook de navegação

  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);

  const openEmailApp = useCallback(() => {
    Linking.openURL('mailto:');
  }, []);

  async function enviarInfoDispositivo(userId) {
    const deviceId = Application.androidId || Application.installationId;
  
    const info = {
      user_id: userId,
      device_id: deviceId,
      userAgent: Device.modelName,
      osName: Device.osName,
      osVersion: Device.osVersion,
      brand: Device.brand,
    };
  
    try {
      await axios.post('http://192.168.1.114:8000/api/device-info/', info);
    } catch (err) {
      console.log('Erro ao enviar info do dispositivo', err);
    }
  }  


  const handleCadastro = async () => {
    if (!email || !cpf || !password) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://192.168.1.114:8000/api/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, cpf, password, type: 'motoboy' }),
      });

      const data = await response.json();

      if (response.ok) {
        const userId = data.id || data.user_id; 
        await enviarInfoDispositivo(userId); 
      
        Alert.alert(
          'Sucesso',
          data.message || 'Cadastro realizado! Verifique seu email para ativar a conta.',
          [
            { text: 'Abrir Email', onPress: () => openEmailApp() },
            { text: 'Ir para Login', onPress: () => navigation.navigate('Login') },
          ],
          { cancelable: true }
        );
        setEmail('');
        setCpf('');
        setPassword('');    
      } else {
        Alert.alert('Erro', data.error || 'Falha no cadastro.');
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível conectar à API.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : null}
    >
      <ImageBackground 
        source={Fundo} 
        style={styles.backgroundImage}
        imageStyle={{
          opacity: 0.1,
          transform: [
            { scale: 3 },
            { rotate: '60deg' }
          ]
        }} 
        resizeMode="contain"
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          
          <View style={styles.logoContainer}>
            <Image source={Logo} style={styles.logoImage} resizeMode="contain" />
          </View>

          <Text style={styles.title}>Crie sua conta para começar</Text>

          <TextInput
            placeholder="Email"
            style={[
              styles.input,
              focusedInput === 'email' && styles.inputFocused
            ]}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            placeholderTextColor="#888"
            onFocus={() => setFocusedInput('email')}
            onBlur={() => setFocusedInput(null)}
          />
          <TextInput
            placeholder="CPF"
            style={[
              styles.input,
              focusedInput === 'cpf' && styles.inputFocused
            ]}
            keyboardType="numeric"
            value={cpf}
            onChangeText={setCpf}
            placeholderTextColor="#888"
            maxLength={11}
            onFocus={() => setFocusedInput('cpf')}
            onBlur={() => setFocusedInput(null)}
          />
          <TextInput
            placeholder="Senha"
            style={[
              styles.input,
              focusedInput === 'password' && styles.inputFocused
            ]}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholderTextColor="#888"
            onFocus={() => setFocusedInput('password')}
            onBlur={() => setFocusedInput(null)}
          />

          <TouchableOpacity
            style={[
              styles.button, 
              loading && { backgroundColor: '#a0a0a0' }
            ]}
            onPress={handleCadastro}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View style={styles.buttonContent}>
                <Text style={styles.buttonText}>Cadastrar</Text>
                <AntDesign name="arrowright" size={20} color="#fff" style={{ marginLeft: 8 }} />
              </View>
            )}
          </TouchableOpacity>

          {/* Link para ir direto ao login se já tiver conta */}
          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            style={{ marginTop: 20 }}
          >
            <Text style={{ color: '#8B0000', fontWeight: '600' }}>
              Já tem uma conta? Faça Login
            </Text>
          </TouchableOpacity>

        </ScrollView>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  container: {
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
  logoContainer: {
    marginBottom: 20,
    alignItems: 'center',
  },
  logoImage: {
    width: 180,
    height: 180,
    borderRadius: 20,
  },
  title: {
    fontSize: 20,
    color: '#001f3f',
    marginBottom: 24,
    fontFamily: 'System',
    textAlign: 'center',
  },
  input: {
    width: '100%',
    height: 45,
    borderBottomWidth: 1,
    borderBottomColor: '#001f3f',
    backgroundColor: 'transparent',
    paddingHorizontal: 8,
    fontSize: 16,
    marginBottom: 20,
    color: '#001f3f',
    fontFamily: 'System',
  },
  inputFocused: {
    borderBottomColor: '#8B0000',
  },
  button: {
    backgroundColor: '#8B0000',
    width: '100%',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    shadowColor: '#8B0000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'System',
  },
});
