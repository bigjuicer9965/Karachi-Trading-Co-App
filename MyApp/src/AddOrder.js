import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { RadioButton } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';

const BASE_URL = 'http://192.168.206.253:5000';

export default function AddOrder() {
  const [inventoryId, setInventoryId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [status, setStatus] = useState('Delivered');
  const [inventory, setInventory] = useState([]);

  // ✅ Corrected endpoint
  useEffect(() => {
    fetch(`${BASE_URL}/inventory`)
      .then((res) => res.json())
      .then((data) => {
        setInventory(data);
      })
      .catch((err) => {
        console.error('Error fetching inventory:', err);
        Alert.alert('Error', 'Unable to load inventory.');
      });
  }, []);

  const handleSubmit = () => {
    if (!inventoryId || !quantity.trim() || isNaN(quantity) || quantity <= 0) {
      Alert.alert('Validation', 'Please select a product and provide a valid quantity.');
      return;
    }

    fetch(`${BASE_URL}/newOrder`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inventory_id: parseInt(inventoryId),
        quantity: parseInt(quantity),
        status,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to add order.');
        }
        Alert.alert('Success', 'Order added successfully!');
        setInventoryId('');
        setQuantity('');
        setStatus('Delivered');
      })
      .catch((err) => {
        console.error('Error submitting order:', err.message);
        Alert.alert('Error', err.message);
      });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add New Order</Text>

      <Text style={styles.label}>Select Product:</Text>
      <Picker
        selectedValue={inventoryId}
        onValueChange={(itemValue) => setInventoryId(itemValue)}
        style={styles.input}
      >
        <Picker.Item label="Select a product" value="" />
        {inventory.map((item) => (
          <Picker.Item key={item.id} label={item.item_name} value={item.id} />
        ))}
      </Picker>

      <TextInput
        style={styles.input}
        placeholder="Quantity"
        value={quantity}
        onChangeText={setQuantity}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Status:</Text>
      <View style={styles.radioGroup}>
        {['Pending', 'Shipped', 'Delivered', 'Cancelled'].map((option) => (
          <View key={option} style={styles.radioItem}>
            <RadioButton
              value={option}
              status={status === option ? 'checked' : 'unchecked'}
              onPress={() => setStatus(option)}
            />
            <Text>{option}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Add Order</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
    flex: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  label: {
    fontSize: 18,
    marginBottom: 8,
    fontWeight: '500',
  },
  radioGroup: {
    marginBottom: 24,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  button: {
    backgroundColor: '#007bff',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
  },
});
