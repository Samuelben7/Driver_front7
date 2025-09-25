import React, { useLayoutEffect, useEffect, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Alert,
  ActivityIndicator, Image, ScrollView, Dimensions,
  Platform, StatusBar
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

import Logo from '../assets/12345.png';

const { width, height } = Dimensions.get('window');

export default function PerfilMotoboy({ navigation }) {
  const [foto, setFoto] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const image = await AsyncStorage.getItem('@profile_image');
        const userDataString = await AsyncStorage.getItem('@user_data');

        if (image) setFoto(image);
        if (userDataString) {
          const data = JSON.parse(userDataString);
          setUserData(data);
        }
      } catch (error) {
        console.log('Erro ao carregar dados:', error);
      }
    };
    carregarDados();
  }, []);

  const pedirPermissaoGaleria = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Permita acesso à galeria para selecionar foto.');
      return false;
    }
    return true;
  };

  const pedirPermissaoCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Permita acesso à câmera para tirar foto.');
      return false;
    }
    return true;
  };

  const selecionarOuTirarFoto = async () => {
    Alert.alert(
      "Atualizar foto do perfil",
      "Como você gostaria de adicionar sua foto?",
      [
        {
          text: "📷 Câmera",
          onPress: async () => {
            const permitido = await pedirPermissaoCamera();
            if (!permitido) return;

            const result = await ImagePicker.launchCameraAsync({
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.8,
            });

            if (!result.canceled) {
              const manipResult = await ImageManipulator.manipulateAsync(
                result.assets[0].uri,
                [{ resize: { width: 400, height: 400 } }],
                { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
              );
              setFoto(manipResult.uri);
              salvarFoto(manipResult.uri);
            }
          }
        },
        {
          text: "🖼️ Galeria",
          onPress: async () => {
            const permitido = await pedirPermissaoGaleria();
            if (!permitido) return;

            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.8,
            });

            if (!result.canceled) {
              const manipResult = await ImageManipulator.manipulateAsync(
                result.assets[0].uri,
                [{ resize: { width: 400, height: 400 } }],
                { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
              );
              setFoto(manipResult.uri);
              salvarFoto(manipResult.uri);
            }
          }
        },
        { text: "Cancelar", style: "cancel" }
      ]
    );
  };

  const salvarFoto = async (uri) => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('@token_access');
      const formData = new FormData();
      formData.append('foto_perfil', {
        uri: uri,
        name: 'profile.jpg',
        type: 'image/jpeg',
      });

      const response = await fetch('http://192.168.1.114:8000/api/motoboys/profile/', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();
      if (response.ok) {
        const prevUserData = JSON.parse(await AsyncStorage.getItem('@user_data'));
        const updatedUserData = {
          ...prevUserData,
          foto_perfil: uri,
        };
        await AsyncStorage.setItem('@user_data', JSON.stringify(updatedUserData));
        await AsyncStorage.setItem('@profile_image', uri);
        setUserData(updatedUserData);
        Alert.alert('✅ Sucesso', 'Foto de perfil atualizada com sucesso!');
      } else {
        console.log(data);
        Alert.alert('❌ Erro', data.detail || 'Não foi possível atualizar a foto.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('❌ Erro', 'Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const formatarData = (dataISO) => {
    if (!dataISO) return 'Recente';
    const data = new Date(dataISO);
    const agora = new Date();
    const diffAnos = agora.getFullYear() - data.getFullYear();
    
    if (diffAnos === 0) return 'Este ano';
    if (diffAnos === 1) return 'Há 1 ano';
    return `Há ${diffAnos} anos`;
  };

  const renderStars = (avaliacao) => {
    const nota = Math.round(avaliacao || 0);
    const estrelas = [];
    for (let i = 0; i < 5; i++) {
      estrelas.push(
        <Text key={i} style={[styles.star, { color: i < nota ? '#FFD700' : '#E0E0E0' }]}>
          ★
        </Text>
      );
    }
    return estrelas;
  };

  const getStatusColor = (avaliacao) => {
    if (avaliacao >= 4.5) return '#4CAF50';
    if (avaliacao >= 4.0) return '#FF9800';
    return '#F44336';
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      {/* Header com Gradiente */}
      <LinearGradient
        colors={['#1a1a1a', '#2d2d2d', '#404040']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Meu Perfil</Text>
        
        <TouchableOpacity 
          style={styles.editButton}
          onPress={() => console.log('Editar perfil')}
        >
          <Text style={styles.editButtonText}>✏️</Text>
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Foto de Perfil Section */}
        <View style={styles.profileSection}>
          <View style={styles.photoContainer}>
            <TouchableOpacity 
              onPress={selecionarOuTirarFoto}
              style={styles.photoTouchable}
              activeOpacity={0.8}
            >
              {foto ? (
                <Image source={{ uri: foto }} style={styles.profilePhoto} />
              ) : (
                <View style={styles.placeholderPhoto}>
                  <Text style={styles.placeholderText}>📷</Text>
                  <Text style={styles.placeholderSubtext}>Adicionar foto</Text>
                </View>
              )}
              
              {/* Badge de câmera */}
              <View style={styles.cameraButton}>
                <Text style={styles.cameraIcon}>📷</Text>
              </View>
            </TouchableOpacity>

            {loading && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color="#fff" />
              </View>
            )}
          </View>
        </View>

        {/* Info do Usuário */}
        {userData && (
          <>
            {/* Nome e Status */}
            <View style={styles.userInfoSection}>
              <Text style={styles.userName}>{userData.nome}</Text>
              <View style={styles.statusBadge}>
                <View style={[styles.statusDot, { backgroundColor: userData.status_ativo ? '#4CAF50' : '#F44336' }]} />
                <Text style={styles.statusText}>
                  {userData.status_ativo ? 'Ativo' : 'Inativo'}
                </Text>
              </View>
            </View>

            {/* Avaliações */}
            <View style={styles.ratingSection}>
              <View style={styles.ratingCard}>
                <View style={styles.ratingHeader}>
                  <Text style={styles.ratingTitle}>Avaliação Geral</Text>
                  <View style={[styles.ratingBadge, { backgroundColor: getStatusColor(userData.avaliacao) }]}>
                    <Text style={styles.ratingScore}>
                      {userData.avaliacao ? userData.avaliacao.toFixed(1) : '0.0'}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.starsContainer}>
                  {renderStars(userData.avaliacao)}
                </View>
                
                <Text style={styles.ratingSubtext}>
                  Baseado em {userData.numero_avaliacoes || 0} avaliações
                </Text>
              </View>
            </View>

            {/* Estatísticas */}
            <View style={styles.statsSection}>
              <Text style={styles.sectionTitle}>Estatísticas</Text>
              
              <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>{userData.numero_entregas || 0}</Text>
                  <Text style={styles.statLabel}>Entregas</Text>
                  <Text style={styles.statSubtext}>realizadas</Text>
                </View>
                
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>{formatarData(userData.data_cadastro)}</Text>
                  <Text style={styles.statLabel}>Membro</Text>
                  <Text style={styles.statSubtext}>desde</Text>
                </View>
                
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>
                    {userData.avaliacao ? Math.round(userData.avaliacao * 20) : 0}%
                  </Text>
                  <Text style={styles.statLabel}>Satisfação</Text>
                  <Text style={styles.statSubtext}>dos clientes</Text>
                </View>
              </View>
            </View>

            {/* Badges/Conquistas */}
            <View style={styles.achievementsSection}>
              <Text style={styles.sectionTitle}>Conquistas</Text>
              
              <View style={styles.badgesContainer}>
                {userData.numero_entregas >= 10 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeIcon}>🏆</Text>
                    <Text style={styles.badgeText}>Veterano</Text>
                  </View>
                )}
                
                {userData.avaliacao >= 4.5 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeIcon}>⭐</Text>
                    <Text style={styles.badgeText}>5 Estrelas</Text>
                  </View>
                )}
                
                {userData.status_ativo && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeIcon}>🚀</Text>
                    <Text style={styles.badgeText}>Ativo</Text>
                  </View>
                )}
                
                <View style={styles.badge}>
                  <Text style={styles.badgeIcon}>🛡️</Text>
                  <Text style={styles.badgeText}>Verificado</Text>
                </View>
              </View>
            </View>
          </>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Image source={Logo} style={styles.footerLogo} />
          <Text style={styles.footerText}>MyDriver Partner</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    height: Platform.OS === 'ios' ? 100 : 80,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButtonText: {
    fontSize: 18,
  },
  scrollView: {
    flex: 1,
  },
  profileSection: {
    alignItems: 'center',
    paddingTop: 30,
    paddingBottom: 20,
  },
  photoContainer: {
    position: 'relative',
  },
  photoTouchable: {
    position: 'relative',
  },
  profilePhoto: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 4,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  placeholderPhoto: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#e9ecef',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#dee2e6',
    borderStyle: 'dashed',
  },
  placeholderText: {
    fontSize: 40,
    marginBottom: 5,
  },
  placeholderSubtext: {
    color: '#6c757d',
    fontSize: 12,
    fontWeight: '500',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  cameraIcon: {
    fontSize: 16,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 75,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfoSection: {
    alignItems: 'center',
    marginBottom: 25,
  },
  userName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#212529',
    marginBottom: 8,
    textAlign: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    color: '#4CAF50',
    fontWeight: '600',
    fontSize: 12,
  },
  ratingSection: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  ratingCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  ratingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  ratingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
  },
  ratingBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  ratingScore: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  star: {
    fontSize: 24,
    marginRight: 4,
  },
  ratingSubtext: {
    color: '#6c757d',
    fontSize: 14,
  },
  statsSection: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 2,
  },
  statSubtext: {
    fontSize: 12,
    color: '#6c757d',
  },
  achievementsSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  badge: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    width: (width - 60) / 2,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  badgeIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#495057',
  },
  footer: {
    alignItems: 'center',
    padding: 30,
    marginBottom: 20,
  },
  footerLogo: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
    marginBottom: 10,
    opacity: 0.7,
  },
  footerText: {
    color: '#6c757d',
    fontSize: 14,
    fontWeight: '500',
  },
});