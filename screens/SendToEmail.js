import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, 
  KeyboardAvoidingView, Platform, ScrollView, ImageBackground, Image, Linking 
} from 'react-native';
import Fundo from '../assets/fundo2.png';
import Logo from '../assets/12345.png';
import { AntDesign } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function PasswordResetRequest() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);

  const navigation = useNavigation();

  const handlePasswordReset = async () => {
    if (!email) {
      Alert.alert('Erro', 'Por favor, insira seu e-mail.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://192.168.1.114:8000/api/reset-password/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert(
          'Sucesso',
          data.message || 'E-mail de redefinição de senha enviado!',
          [
            { 
              text: 'Abrir Gmail', 
              onPress: () => {
                // Tenta abrir o app Gmail
                Linking.openURL('mailto:').catch(() => {
                  Alert.alert('Erro', 'Não foi possível abrir o aplicativo de e-mail.');
                });
              } 
            },
            { 
              text: 'OK', 
              onPress: () => navigation.navigate('NewPassword') 
            }
          ]
        );
        setEmail('');
      } else {
        Alert.alert('Erro', data.error || 'Falha ao enviar o e-mail.');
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

          <Text style={styles.title}>Recuperar Senha</Text>

          <TextInput
            placeholder="Digite seu e-mail"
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

          <TouchableOpacity
            style={[
              styles.button, 
              loading && { backgroundColor: '#a0a0a0' }
            ]}
            onPress={handlePasswordReset}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View style={styles.buttonContent}>
                <Text style={styles.buttonText}>Enviar</Text>
                <AntDesign name="arrowright" size={20} color="#fff" style={{ marginLeft: 8 }} />
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 20 }}>
            <Text style={styles.registerLink}>Voltar</Text>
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
  registerLink: {
    fontSize: 14,
    color: '#8B0000',
    fontWeight: 'bold',
  },
});
