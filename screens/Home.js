// App.js
import React, { useEffect, useRef, useState } from "react";
import ValueShow from '../components/ValueShow';
import CortinaResumo from '../components/CortinaGanhos';
import MenuButton from '../components/MenuButton';
import SideMenu from '../components/SideMenu';
import Button from '../components/Button';
import { StyleSheet, View, ActivityIndicator, TouchableOpacity, Animated } from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";

export default function Home({ navigation }) {
  const mapRef = useRef(null);
  const [location, setLocation] = useState(null);
  const [heading, setHeading] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isNightMode, setIsNightMode] = useState(false);
  const [cortinaAberta, setCortinaAberta] = useState(false); // controla cortina
  const [menuOpen, setMenuOpen] = useState(false); // controla menu lateral

  const rotationAnim = useRef(new Animated.Value(0)).current;

  const nightStyle = [
    { featureType: "all", elementType: "labels.text.fill", stylers: [{ color: "#ffffff" }] },
    { featureType: "all", elementType: "labels.text.stroke", stylers: [{ color: "#000000" }, { lightness: 13 }] },
    { featureType: "administrative", elementType: "geometry.fill", stylers: [{ color: "#000000" }] },
    { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#144b53" }, { lightness: 14 }, { weight: 1.4 }] },
    { featureType: "landscape", elementType: "all", stylers: [{ color: "#08304b" }] },
    { featureType: "poi", elementType: "geometry", stylers: [{ color: "#0c4152" }, { lightness: 5 }] },
    { featureType: "road.highway", elementType: "geometry.fill", stylers: [{ color: "#000000" }] },
    { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#0b434f" }, { lightness: 25 }] },
    { featureType: "road.arterial", elementType: "geometry.fill", stylers: [{ color: "#000000" }] },
    { featureType: "road.arterial", elementType: "geometry.stroke", stylers: [{ color: "#0b3d51" }, { lightness: 16 }] },
    { featureType: "road.local", elementType: "geometry", stylers: [{ color: "#000000" }] },
    { featureType: "transit", elementType: "all", stylers: [{ color: "#146474" }] },
    { featureType: "water", elementType: "all", stylers: [{ color: "#021019" }] }
  ];

  const dayStyle = [
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#d0d0d0" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#333333" }] },
    { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#f2f2f2" }] },
    { featureType: "poi", elementType: "all", stylers: [{ visibility: "off" }] },
    { featureType: "water", elementType: "geometry.fill", stylers: [{ color: "#b3d1ff" }] }
  ];

  useEffect(() => {
    let sub = null;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        alert("Permissão de localização negada.");
        setLoading(false);
        return;
      }

      sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.BestForNavigation, timeInterval: 1000, distanceInterval: 0.5 },
        (loc) => {
          setLocation({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          });

          const newHeading = loc.coords.heading ?? 0;
          Animated.timing(rotationAnim, {
            toValue: newHeading,
            duration: 300,
            useNativeDriver: true,
          }).start();

          setHeading(newHeading);
          setLoading(false);
        }
      );
    })();

    return () => { if (sub) sub.remove(); };
  }, []);

  const toggleMapStyle = () => setIsNightMode(prev => !prev);

  const focusLocation = () => {
    if (mapRef.current && location) {
      mapRef.current.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 500);
    }
  };

  const seeWholeCity = () => {
    if (mapRef.current && location) {
      mapRef.current.animateToRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.5,
        longitudeDelta: 0.5,
      }, 500);
    }
  };

  if (loading || !location) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#001f3f" />
      </View>
    );
  }

  const rotationInterpolate = rotationAnim.interpolate({
    inputRange: [0, 360],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        customMapStyle={isNightMode ? nightStyle : dayStyle}
        showsUserLocation={false}
        toolbarEnabled={false}
      >
        <Marker
          coordinate={{ latitude: location.latitude, longitude: location.longitude }}
          flat
        >
          <Animated.Image
            source={isNightMode ? require('../assets/seta-noite3.png') : require('../assets/seta-dia1.png')}
            style={{ width: 40, height: 40, transform: [{ rotate: rotationInterpolate }] }}
          />
        </Marker>
      </MapView>

      {/* BOTÃO DO MENU (oculto quando menuOpen) */}
      {!menuOpen && (
        <MenuButton onPress={() => setMenuOpen(true)} />
      )}

      {/* MENU LATERAL */}
      <SideMenu
        menuOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        navigation={navigation}
        profileImage={null} // depois você passa a imagem real
        userData={null}     // depois passa os dados reais
      />

      {/* Saldo no topo central */}
      <View style={styles.saldoContainer}>
        <ValueShow
          onPress={() => setCortinaAberta(true)}
          isNightMode={isNightMode}
        />
      </View>

      {/* CortinaResumo */}
      {cortinaAberta && (
        <CortinaResumo
          onClose={() => setCortinaAberta(false)}
          navigation={navigation}
        />
      )}

      {/* Botões à direita */}
      <View style={styles.buttonsContainer}>
        <TouchableOpacity style={[styles.actionButton, isNightMode ? styles.nightTheme : styles.dayTheme]} onPress={toggleMapStyle}>
          <Ionicons name={isNightMode ? "moon" : "sunny"} size={24} color={isNightMode ? "#fff" : "#000"} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={focusLocation}>
          <Ionicons name="locate" size={24} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={seeWholeCity}>
          <Ionicons name="map" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={{ position: 'absolute', bottom: 50, left: 0, right: 0, alignItems: 'center' }}>
        <Button backendUrl="http://192.168.1.114:8000" isNightMode={isNightMode}/>
      </View>
    </View>

  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },

  buttonsContainer: {
    position: "absolute",
    right: 20,
    bottom: 100,
    alignItems: "center",
    justifyContent: "space-between",
    height: 150,
  },

  actionButton: {
    backgroundColor: "#001f3f",
    padding: 12,
    borderRadius: 30,
    marginBottom: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  nightTheme: {
    borderColor: "#0ff",
    borderWidth: 2,
    backgroundColor: "#000"
  },
  dayTheme: {
    borderColor: "#000",
    borderWidth: 2,
    backgroundColor: "#fff"
  },
  saldoContainer: {
    position: 'absolute',
    top: 50, // topo central
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
});
