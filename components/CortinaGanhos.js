import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  View,
  Text,
  StyleSheet,
  PanResponder,
  TouchableWithoutFeedback,
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CortinaResumo({ onClose, navigation }) {
  const slideY = useRef(new Animated.Value(-400)).current;
  const [ganhos, setGanhos] = useState(null);
  const [loading, setLoading] = useState(true);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => gesture.dy < -10,
      onPanResponderMove: (_, gesture) => {
        if (gesture.dy < 0) slideY.setValue(gesture.dy);
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy < -100) {
          Animated.timing(slideY, {
            toValue: -400,
            duration: 300,
            useNativeDriver: true,
          }).start(() => onClose());
        } else {
          Animated.spring(slideY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  useEffect(() => {
    Animated.timing(slideY, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();

    const buscarGanhos = async () => {
      try {
        setLoading(true);

        // Pega os valores salvos no AsyncStorage
        const values = await AsyncStorage.multiGet([
          '@saldo_dia',
          '@saldo_semana',
          '@saldo_mes',
        ]);

        const ganhosObj = {
          ganhos_dia: parseFloat(values[0][1]) || 0,
          ganhos_semana: parseFloat(values[1][1]) || 0,
          ganhos_mes: parseFloat(values[2][1]) || 0,
        };

        setGanhos(ganhosObj);
      } catch (error) {
        console.error('Erro ao buscar ganhos do AsyncStorage:', error);
      } finally {
        setLoading(false);
      }
    };

    buscarGanhos();
  }, []);

  return (
    <TouchableWithoutFeedback onPress={onClose}>
      <View style={styles.overlay}>
        <Animated.View
          style={[styles.cortina, { transform: [{ translateY: slideY }] }]}
          {...panResponder.panHandlers}
        >
          <View style={styles.handle} />

          <Text style={styles.title}>Resumo de Ganhos</Text>

          {loading ? (
            <ActivityIndicator color="#fff" size="large" style={{ marginTop: 20 }} />
          ) : (
            <>
              <View style={styles.graficoContainer}>
                <View style={[styles.bloco, { backgroundColor: '#007AFF' }]}>
                  <Text style={styles.blocoTitulo}>Dia</Text>
                  <Text style={styles.blocoValor}>R$ {ganhos?.ganhos_dia.toFixed(2)}</Text>
                </View>
                <View style={[styles.bloco, { backgroundColor: '#34C759' }]}>
                  <Text style={styles.blocoTitulo}>Semana</Text>
                  <Text style={styles.blocoValor}>R$ {ganhos?.ganhos_semana.toFixed(2)}</Text>
                </View>
                <View style={[styles.bloco, { backgroundColor: '#FF9500' }]}>
                  <Text style={styles.blocoTitulo}>Mês</Text>
                  <Text style={styles.blocoValor}>R$ {ganhos?.ganhos_mes.toFixed(2)}</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.botao}
                onPress={() => {
                  onClose();
                  navigation.navigate('Corridas');
                }}
              >
                <Text style={styles.botaoTexto}>Histórico de Corridas</Text>
              </TouchableOpacity>
            </>
          )}
        </Animated.View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    zIndex: 999,
  },
  cortina: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: '#333',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    padding: 20,
  },
  handle: {
    width: 50,
    height: 5,
    backgroundColor: '#999',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 15,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  graficoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  bloco: {
    flex: 1,
    marginHorizontal: 5,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  blocoTitulo: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 8,
    fontWeight: 'bold',
  },
  blocoValor: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botao: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 25,
    alignSelf: 'center',
  },
  botaoTexto: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
