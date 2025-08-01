import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';

const UpdateInventory = () => {
  const [inventoryItems, setInventoryItems] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [addedQuantity, setAddedQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    fetch('http://192.168.206.253:5000/inventory')
      .then(res => res.json())
      .then(data => setInventoryItems(data))
      .catch(err => {
        console.error('Error fetching inventory:', err);
        Alert.alert('Error', 'Could not load inventory items');
      });
  }, []);

  const handleUpdate = () => {
    if (!selectedId) {
      Alert.alert('Error', 'Please select an item to update');
      return;
    }

    const body = { id: parseInt(selectedId) };
    if (addedQuantity !== '') body.added_quantity = parseInt(addedQuantity);
    if (price !== '') body.price = parseFloat(price);
    if (category) body.category = category;

    fetch('http://192.168.100.24:5000/updateInventory', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
      .then(res => res.json())
      .then(data => {
        Alert.alert('Success', 'Inventory updated successfully');
        setSelectedId('');
        setAddedQuantity('');
        setPrice('');
        setCategory('');
      })
      .catch(err => {
        console.error(err);
        Alert.alert('Error', 'Failed to update item');
      });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Update Inventory</Text>

      <Picker
        selectedValue={selectedId}
        style={styles.picker}
        onValueChange={(itemValue) => setSelectedId(itemValue)}
      >
        <Picker.Item label="Select Item ID" value="" />
        {inventoryItems.map(item => (
          <Picker.Item key={item.id} label={`${item.item_name} (ID: ${item.id})`} value={item.id.toString()} />
        ))}
      </Picker>

      <TextInput
        style={styles.input}
        placeholder="Add Quantity"
        keyboardType="numeric"
        value={addedQuantity}
        onChangeText={setAddedQuantity}
      />

      <TextInput
        style={styles.input}
        placeholder="New Price (optional)"
        keyboardType="numeric"
        value={price}
        onChangeText={setPrice}
      />

      <Picker
        selectedValue={category}
        style={styles.picker}
        onValueChange={(itemValue) => setCategory(itemValue)}
      >
        <Picker.Item label="Select Category (optional)" value="" />
        <Picker.Item label="Electronics" value="electronics" />
        <Picker.Item label="Furniture" value="furniture" />
        <Picker.Item label="Stationery" value="stationery" />
        <Picker.Item label="Kitchenware" value="kitchenware" />
        <Picker.Item label="Food" value="food" />
      </Picker>

      <Button title="Update Inventory" onPress={handleUpdate} />
    </ScrollView>
  );
};

export default UpdateInventory;

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 15,
    borderRadius: 5,
  },
  picker: {
    height: 50,
    marginBottom: 20,
  },
});
