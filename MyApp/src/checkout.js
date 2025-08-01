import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TextInput, Button, Alert } from 'react-native';

const API_URL = 'http://192.168.206.253:5000';  // Replace with your backend URL

export default function Checkout({ route, navigation }) {
  const { equipment } = route.params;
  const [userName, setUserName] = useState('');

  const submitCheckout = async () => {
    if (!userName.trim()) {
      Alert.alert('Validation', 'Please enter your name');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          equipment_id: equipment.id,
          user_name: userName,
        }),
      });

      if (response.ok) {
        Alert.alert('Success', 'Checkout successful', [
          { text: 'OK', onPress: () => navigation.navigate('Equipments') },
        ]);
      } else {
        const errorText = await response.text();
        Alert.alert('Error', errorText || 'Checkout failed');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Checkout Equipment</Text>
      <Text style={styles.equipmentName}>{equipment.name}</Text>
      <Text>Status: {equipment.status}</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your name"
        value={userName}
        onChangeText={setUserName}
      />
      <Button title="Submit Request" onPress={submitCheckout} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  equipmentName: { fontWeight: 'bold', fontSize: 20, marginBottom: 8 },
  input: { borderColor: '#888', borderWidth: 1, padding: 8, marginVertical: 12, borderRadius: 6 },
});
