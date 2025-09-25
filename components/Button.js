import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ConnectButton({ backendUrl, isNightMode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const isMounted = useRef(true);

  useEffect(() => {
    return () => { isMounted.current = false; };
  }, []);

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.95, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  };

  const handleConnect = async () => {
    setLoading(true);
    const newState = !isConnected;

    try {
      const token = await AsyncStorage.getItem('@token_access');

      const response = await fetch(`${backendUrl}/api/motoboys/profile/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status_ativo: newState }),
      });

      if (!response.ok) {
        alert('Erro ao conectar. Tente novamente.');
        setLoading(false);
        return;
      }

      if (isMounted.current) setIsConnected(newState);

      if (newState) startPulse();
      else pulseAnim.setValue(1);

    } catch (error) {
      console.error(error);
      alert('Erro de conexão com o servidor');
    } finally {
      if (isMounted.current) setLoading(false);
    }
  };

  const backgroundColor = isNightMode ? '#800000' : '#001f3f';

  return (
    <View style={styles.container}>
      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <TouchableOpacity
          style={[styles.button, { backgroundColor }]}
          onPress={handleConnect}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.buttonText}>
              {isConnected ? 'Procurando...' : 'Conectar'}
            </Text>
          )}
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', marginVertical: 0 },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 50,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    minWidth: 150,  // largura mínima para não ultrapassar laterais
  },
  buttonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
