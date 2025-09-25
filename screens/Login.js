// screens/Login.js - VERSÃO ATUALIZADA COM PUSH NOTIFICATIONS
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Linking,
  ImageBackground,
  Image
} from 'react-native';
import Logo from '../assets/12345.png';
import Fundo from '../assets/fundo2.png';
import { AntDesign } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';

// Imports dos utils
import { enviarInfoDispositivo } from './enviarInfoDispositivo';
import { salvarPushToken } from '../components/GetPushToken'; 
import PushNotificationService from '../components/PushNotificationService';

export default function Login() {
  const [emailOrCpf, setEmailOrCpf] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);

  const navigation = useNavigation();

  useEffect(() => {
    const checkToken = async () => {
      try {
        const token = await AsyncStorage.getItem('@token_access');
        if (token) {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Home' }],
          });
        }
      } catch (error) {
        console.error('Erro ao verificar token:', error);
      }
    };
    checkToken();
  }, []);

  const openEmailApp = useCallback(() => {
    Linking.openURL('mailto:');
  }, []);

  const handleLogin = async () => {
    if (!emailOrCpf || !password) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://192.168.1.114:8000/api/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: emailOrCpf, password }),
      });

      const data = await response.json();

      if (response.ok) {
        const { access, refresh, user_data } = data;
        const loginDate = new Date().toISOString();

        const fotoPerfil = user_data?.foto_perfil || null;

        if (fotoPerfil) {
          const imagePath = `${FileSystem.documentDirectory}user_profile.png`;
          try {
            const downloadResult = await FileSystem.downloadAsync(fotoPerfil, imagePath);
            if (downloadResult.status === 200) {
              await AsyncStorage.setItem('@profile_image', downloadResult.uri);
            } else {
              await AsyncStorage.removeItem('@profile_image');
            }
          } catch (err) {
            await AsyncStorage.removeItem('@profile_image');
          }
        } else {
          await AsyncStorage.removeItem('@profile_image');
        }

        const userToStore = {
          id: user_data.id,
          nome: user_data.nome || '',
          numero: user_data.numero || '',
          cpf: user_data.cpf || '',
          tipo_usuario: user_data.tipo_usuario || '',
          foto_perfil: user_data.foto_perfil || null,
          foto_cnh: user_data.foto_cnh || null,
          status_ativo: user_data.status_ativo ?? null,
          restrict: user_data.restrict ?? null, 
        };

        await AsyncStorage.multiSet([
          ['@token_access', access],
          ['@token_refresh', refresh],
          ['@login_date', loginDate],
          ['@user_data', JSON.stringify(userToStore)],
        ]);

        console.log('=== LOGIN REALIZADO COM SUCESSO ===');
        console.log('User ID:', user_data.id);
        console.log('Tipo usuário:', user_data.tipo_usuario);
        console.log('Restrict:', user_data.restrict);

        // Enviar info do dispositivo
        enviarInfoDispositivo(user_data.id);

        // *** CONFIGURAR PUSH NOTIFICATIONS APÓS LOGIN ***
        if (user_data.tipo_usuario === 'motoboy') {
          try {
            console.log('Configurando push notifications para motoboy...');
            
            // Garantir que o push service esteja inicializado
            let pushToken = PushNotificationService.getToken();
            if (!pushToken) {
              pushToken = await PushNotificationService.initialize();
            }
            
            if (pushToken) {
              // Configurar listeners se ainda não estiverem configurados
              PushNotificationService.setupListeners(navigation);
              
              // Enviar token para servidor
              const success = await PushNotificationService.sendTokenToServer(pushToken, access);
              
              if (success) {
                console.log('✅ Push notifications configuradas após login');
                await AsyncStorage.setItem('push_token_registered', 'true');
              } else {
                console.warn('⚠️ Falha ao registrar push token no servidor');
              }
            } else {
              console.warn('⚠️ Não foi possível obter push token');
            }
            
          } catch (pushError) {
            console.error('Erro ao configurar push notifications:', pushError);
          }
        }

        // Navegação baseada no restrict
        if (user_data.tipo_usuario === 'motoboy' && user_data.restrict === true) {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Docments' }],
          });
        } else {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Home' }],
          });
        }

        setEmailOrCpf('');
        setPassword('');
      } else {
        Alert.alert('Erro', data.error || 'Falha no login.');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao conectar à API: ' + error.message);
      console.log('ERRO DETALHADO:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : null}
    >
      <ImageBackground
        source={Fundo}
        style={styles.backgroundImage}
        imageStyle={{
          opacity: 0.1,
          transform: [{ scale: 3 }, { rotate: '60deg' }],
        }}
        resizeMode="contain"
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logoContainer}>
            <Image source={Logo} style={styles.logoImage} resizeMode="contain" />
          </View>

          <Text style={styles.title}>Entre na sua conta</Text>

          <TextInput
            placeholder="Digite seu email ou CPF"
            style={[
              styles.input,
              focusedInput === 'emailOrCpf' && styles.inputFocused,
            ]}
            keyboardType="default"
            autoCapitalize="none"
            value={emailOrCpf}
            onChangeText={setEmailOrCpf}
            placeholderTextColor="#888"
            onFocus={() => setFocusedInput('emailOrCpf')}
            onBlur={() => setFocusedInput(null)}
          />

          <TextInput
            placeholder="Senha"
            style={[
              styles.input,
              focusedInput === 'password' && styles.inputFocused,
            ]}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholderTextColor="#888"
            onFocus={() => setFocusedInput('password')}
            onBlur={() => setFocusedInput(null)}
          />

          <TouchableOpacity onPress={() => navigation.navigate('SendToEmail')}>
            <Text style={styles.forgotPasswordText}>Esqueci a senha</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, loading && { backgroundColor: '#a0a0a0' }]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View style={styles.buttonContent}>
                <Text style={styles.buttonText}>Entrar</Text>
                <AntDesign
                  name="arrowright"
                  size={20}
                  color="#fff"
                  style={{ marginLeft: 8 }}
                />
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>Não tem conta?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Cadastro')}>
              <Text style={styles.registerLink}> Faça seu cadastro</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  backgroundImage: { flex: 1, backgroundColor: '#F8F8F8' },
  container: { padding: 30, alignItems: 'center', justifyContent: 'center', flexGrow: 1 },
  logoContainer: { marginBottom: 20, alignItems: 'center' },
  logoImage: { width: 180, height: 180, borderRadius: 20 },
  profileImage: { width: 100, height: 100, borderRadius: 50, marginBottom: 20, borderWidth: 1, borderColor: '#001f3f' },
  title: { fontSize: 20, color: '#001f3f', marginBottom: 24, fontFamily: 'System', textAlign: 'center' },
  input: { width: '100%', height: 45, borderBottomWidth: 1, borderBottomColor: '#001f3f', backgroundColor: 'transparent', paddingHorizontal: 8, fontSize: 16, marginBottom: 20, color: '#001f3f', fontFamily: 'System' },
  inputFocused: { borderBottomColor: '#8B0000' },
  forgotPasswordText: { alignSelf: 'flex-end', color: '#8B0000', fontWeight: 'bold', marginBottom: 15, fontSize: 14 },
  button: { backgroundColor: '#8B0000', width: '100%', paddingVertical: 15, borderRadius: 8, alignItems: 'center', marginTop: 10, flexDirection: 'row', justifyContent: 'center', shadowColor: '#8B0000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 5 },
  buttonContent: { flexDirection: 'row', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700', fontFamily: 'System' },
  registerContainer: { flexDirection: 'row', marginTop: 20 },
  registerText: { fontSize: 14, color: '#001f3f' },
  registerLink: { fontSize: 14, color: '#8B0000', fontWeight: 'bold' },
});