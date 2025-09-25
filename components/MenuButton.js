import React from 'react';
import { TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Feather } from '@expo/vector-icons';

export default function MenuButton({ onPress, menuOpen }) {
  if (menuOpen) return null; // não aparece quando cortina aberta

  return (
    <TouchableOpacity
      style={styles.menuButton}
      onPress={onPress}
      activeOpacity={0.6} // efeito de clique
    >
      <Feather name="menu" size={30} color="#fff" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  menuButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    backgroundColor: '#333',
    padding: 10,
    borderRadius: 20,
    zIndex: 30,
  },
});
