import React, { useEffect } from 'react';
import { View, Text, Image, StyleSheet, StatusBar } from 'react-native';
import Logo from '../assets/777.png';  // sua logo

export default function SplashScreenMotorista({ navigation }) {

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Login');  // ou a tela inicial desejada
    }, 5500);  // Tempo de exibição: 2.5s

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#001f3f" barStyle="light-content" />
      
      {/* Imagem sobrepondo o fundo com opacidade */}

      <Image source={Logo} style={styles.logo} resizeMode="contain" />

      <Text style={styles.text}>Motorista</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#001f3f',  // Azul marinho
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.2,  // ajuste a opacidade conforme quiser
  },
  logo: {
    width: 180,
    height: 180,
    borderRadius: 20,
  },
  text: {
    marginTop: 30,  // Aproximadamente 1 polegada
    fontSize: 26,
    color: '#ffffff',
    fontWeight: 'bold',
    fontFamily: 'System',
  },
});
