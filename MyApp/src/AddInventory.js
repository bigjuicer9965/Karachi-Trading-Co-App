import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';

const AddInventory = () => {
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('electronics');

  const handleAdd = () => {
    fetch('http://192.168.206.253:5000/addInventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        item_name: itemName,
        quantity: parseInt(quantity),
        price: parseFloat(price),
        category: category
      })
    })
      .then(res => res.json())
      .then(data => {
        Alert.alert('Success', 'Inventory item added!');
        setItemName('');
        setQuantity('');
        setPrice('');
        setCategory('electronics');
      })
      .catch(err => {
        console.error(err);
        Alert.alert('Error', 'Failed to add item');
      });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Add Inventory Item</Text>
      <TextInput
        style={styles.input}
        placeholder="Item Name"
        value={itemName}
        onChangeText={setItemName}
      />
      <TextInput
        style={styles.input}
        placeholder="Quantity"
        keyboardType="numeric"
        value={quantity}
        onChangeText={setQuantity}
      />
      <TextInput
        style={styles.input}
        placeholder="Price"
        keyboardType="numeric"
        value={price}
        onChangeText={setPrice}
      />
      <Picker
        selectedValue={category}
        style={styles.picker}
        onValueChange={(itemValue) => setCategory(itemValue)}
      >
        <Picker.Item label="Electronics" value="electronics" />
        <Picker.Item label="Furniture" value="furniture" />
        <Picker.Item label="Stationery" value="stationery" />
        <Picker.Item label="Kitchenware" value="kitchenware" />
        <Picker.Item label="Food" value="food" />
      </Picker>
      <Button title="Add Inventory" onPress={handleAdd} />
    </ScrollView>
  );
};

export default AddInventory;

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 24, marginBottom: 20, textAlign: 'center' },
  input: {
    borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 15, borderRadius: 5
  },
  picker: {
    height: 50,
    marginBottom: 20
  }
});
