import React, { useEffect, useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import * as Location from "expo-location";
import MapView, { Marker, Circle } from "react-native-maps"; // ✅ UPDATED

export default function MapScreen() {
  const [location, setLocation] = useState(null);

  // Mock points of interest
  const pointsOfInterest = [
    { id: 1, title: "Checkpoint A", coords: { latitude: 14.5995, longitude: 120.9842 }},
    { id: 2, title: "Checkpoint B", coords: { latitude: 14.6000, longitude: 120.9820 }},
    { id: 3, title: "Checkpoint C", coords: { latitude: 14.5980, longitude: 120.9860 }}
  ];

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied", "Location access is required.");
        return;
      }

      // Watch user location in real-time
      Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 5 },
        (loc) => {
          setLocation(loc.coords);
          checkGeofence(loc.coords);
        }
      );
    })();
  }, []);

  // Geofencing: triggers alert if within 100m of a checkpoint
  const checkGeofence = (userLoc) => {
    pointsOfInterest.forEach((point) => {
      let distance = getDistance(userLoc, point.coords);
      if (distance <= 100) {
        Alert.alert(`Entered ${point.title}`);
      }
    });
  };

  // Haversine formula helper
  const getDistance = (latLng1, latLng2) => {
    const toRad = (x) => (x * Math.PI) / 180;
    const R = 6371e3; // meters
    const φ1 = toRad(latLng1.latitude);
    const φ2 = toRad(latLng2.latitude);
    const Δφ = toRad(latLng2.latitude - latLng1.latitude);
    const Δλ = toRad(latLng2.longitude - latLng1.longitude);

    const a = Math.sin(Δφ / 2) ** 2 +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) ** 2;

    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  };

  return (
    <View style={styles.container}>
      {location && (
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          showsUserLocation
          showsCompass
          zoomEnabled
          scrollEnabled
        >
          {pointsOfInterest.map((point) => (
            <Marker
              key={point.id}
              coordinate={point.coords}
              title={point.title}
            />
          ))}

          {pointsOfInterest.map((point) => (
            <Circle
              key={point.id + "-circle"}
              center={point.coords}
              radius={100}
            />
          ))}
        </MapView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 }
});
