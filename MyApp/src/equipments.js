import React, { useEffect, useState } from 'react';
import { FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, Alert } from 'react-native';

const API_URL = 'http://192.168.206.253:5000';  // Replace with your backend URL

export default function Equipments({ navigation }) {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEquipment = async () => {
    try {
      const response = await fetch(`${API_URL}/equipment`);
      const data = await response.json();
      setEquipment(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load equipment');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, []);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.item, item.status !== 'Available' && styles.disabledItem]}
      disabled={item.status !== 'Available'}
      onPress={() => navigation.navigate('Checkout', { equipment: item })}
    >
      <Text style={styles.title}>{item.name}</Text>
      <Text>Status: {item.status}</Text>
      {item.status !== 'Available' && <Text style={styles.unavailableText}>Unavailable</Text>}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Equipment List</Text>
      {loading ? (
        <Text>Loading...</Text>
      ) : (
        <FlatList
          data={equipment}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          refreshing={loading}
          onRefresh={fetchEquipment}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  item: { backgroundColor: '#f0f0f0', padding: 12, marginVertical: 8, borderRadius: 8 },
  disabledItem: { backgroundColor: '#ddd' },
  title: { fontSize: 18 },
  unavailableText: { color: 'red', marginTop: 4 },
});
