import React, { useRef, useEffect, useState } from 'react';
import {
  Animated,
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SideMenu({ menuOpen, onClose, navigation }) {
  const slideAnim = useRef(new Animated.Value(-250)).current;
  const [visible, setVisible] = useState(false);
  const [userData, setUserData] = useState(null);
  const [profileImage, setProfileImage] = useState(null);

  // Buscar dados do AsyncStorage
  useEffect(() => {
    const getUserData = async () => {
      try {
        const userDataString = await AsyncStorage.getItem('@user_data');
        const profileImageUri = await AsyncStorage.getItem('@profile_image');

        if (userDataString) setUserData(JSON.parse(userDataString));
        if (profileImageUri) setProfileImage(profileImageUri);
      } catch (error) {
        console.log('Erro ao buscar dados do AsyncStorage', error);
      }
    };

    getUserData();
  }, []);

  // Animação de abrir/fechar menu
  useEffect(() => {
    if (menuOpen) setVisible(true);

    Animated.timing(slideAnim, {
      toValue: menuOpen ? 0 : -250,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      if (!menuOpen) setVisible(false);
    });
  }, [menuOpen]);

  const handleLogout = async () => {
    try {
      const refreshToken = await AsyncStorage.getItem('@token_refresh');
      const accessToken = await AsyncStorage.getItem('@token_access');
      if (refreshToken && accessToken) {
        await fetch('http://192.168.1.114:8000/api/logout/', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`, 
          },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
      }

      // Limpa tudo do AsyncStorage
      await AsyncStorage.clear();

      // Redireciona para o Login
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (error) {
      Alert.alert('Erro', 'Falha ao deslogar. Tente novamente.');
      console.log('Erro no logout:', error);
    }
  };

  if (!visible) return null;

  return (
    <>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay} />
      </TouchableWithoutFeedback>

      <Animated.View style={[styles.sideMenu, { transform: [{ translateX: slideAnim }] }]}>
        <View style={styles.profileContainer}>
          <Image 
            source={{ uri: profileImage || 'https://via.placeholder.com/150' }} 
            style={styles.profileImage} 
          />
          <Text style={styles.profileName}>
            {userData ? (userData.nome || 'Usuário') : 'Usuário'}
          </Text>
        </View>

        {['Perfil', 'Carteira', 'Suporte', 'Denuncie', 'Tempo dirigindo', 'Preferências', 'Veículo'].map(item => (
          <TouchableOpacity
            key={item}
            style={styles.menuItem}
            onPress={() => {
              if (item === 'Perfil') navigation.navigate('Perfil');
              onClose();
            }}
          >
            <Text style={styles.menuItemText}>{item}</Text>
          </TouchableOpacity>
        ))}

        {/* Botão de Logout */}
        <TouchableOpacity
          style={[styles.menuItem, { borderTopWidth: 1, borderTopColor: '#555' }]}
          onPress={handleLogout}
        >
          <Text style={[styles.menuItemText, { color: '#ff4d4d' }]}>Deslogar</Text>
        </TouchableOpacity>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  sideMenu: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 250,
    backgroundColor: '#333',
    paddingTop: 60,
    zIndex: 20,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    zIndex: 15,
  },
  profileContainer: { alignItems: 'center', marginBottom: 20 },
  profileImage: { width: 160, height: 160, borderRadius: 80, backgroundColor: '#fff' },
  profileName: { color: '#fff', marginTop: 10 },
  menuItem: { padding: 15 },
  menuItemText: { color: '#fff', fontSize: 16 },
});
