import React, { useState, useEffect } from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

export default function SaldoDiaButton({ onPress, isNightMode }) {
  const [saldoDia, setSaldoDia] = useState('0.0');
  const [loading, setLoading] = useState(true);

  // Função para buscar o saldo
  const fetchSaldo = async () => {
    try {
      const token = await AsyncStorage.getItem('@token_access');
      if (!token) {
        Alert.alert('Erro', 'Token de acesso não encontrado');
        setLoading(false);
        return;
      }

      const response = await axios.get('http://192.168.1.114:8000/api/motoboys/saldo_resumido/', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 200) {
        const { saldo_dia, saldo_semana, saldo_mes } = response.data;

        setSaldoDia(saldo_dia.toFixed(2));

        // Salva os saldos no AsyncStorage para reutilizar depois
        await AsyncStorage.multiSet([
          ['@saldo_dia', saldo_dia.toString()],
          ['@saldo_semana', saldo_semana.toString()],
          ['@saldo_mes', saldo_mes.toString()],
        ]);
      } else {
        Alert.alert('Erro', 'Não foi possível carregar o saldo');
      }
    } catch (error) {
      console.log('Erro ao buscar saldo:', error.message);
      Alert.alert('Erro', 'Falha ao conectar com o servidor');
    } finally {
      setLoading(false);
    }
  };

  // Chama a função ao montar o componente
  if (loading) fetchSaldo();

  const buttonColor = isNightMode ? '#800000' : '#001f3f';

  return (
    <TouchableOpacity
    style={[styles.button, { backgroundColor: buttonColor }]}
    onPress={onPress}
    activeOpacity={0.8}
    disabled={loading}
    >
       {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.text}>
          R$ {saldoDia}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#000', // botão preto
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  text: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
});
