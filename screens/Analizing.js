import React from 'react';
import { View, Text, StyleSheet, ImageBackground } from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import Fundo from '../assets/fundo2.png';

export default function AguardandoAnalise() {
  return (
    <ImageBackground
      source={Fundo}
      style={styles.backgroundImage}
      imageStyle={{ opacity: 0.1, transform: [{ scale: 3 }, { rotate: '60deg' }] }}
      resizeMode="contain"
    >
      <View style={styles.container}>
        <AntDesign name="clockcircleo" size={80} color="#001f3f" style={{ marginBottom: 20 }} />
        <Text style={styles.title}>Estamos analisando seus documentos</Text>
        <Text style={styles.subtitle}>
          Nossa equipe está revisando suas informações. 
          Você será notificado por e-mail assim que o processo for concluído.
        </Text>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: { flex: 1, backgroundColor: '#F8F8F8' },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  title: { fontSize: 22, fontWeight: '700', color: '#001f3f', textAlign: 'center', marginBottom: 15 },
  subtitle: { fontSize: 16, color: '#555', textAlign: 'center', lineHeight: 22 },
});
