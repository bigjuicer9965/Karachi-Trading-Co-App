import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';

export default function Inventory() {
  const [inventoryData, setInventoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://192.168.206.253:5000/inventory')
      .then((response) => response.json())
      .then((data) => {
        setInventoryData(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching inventory:', error);
        setLoading(false);
      });
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.row}>
      <Text style={styles.cell}>{String(item.id)}</Text>
      <Text style={styles.cell}>{String(item.item_name)}</Text>
      <Text style={styles.cell}>{String(item.quantity)}</Text>
      <Text style={styles.cell}>{String(item.price)}</Text>
      <Text style={styles.cell}>{String(item.category)}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Inventory</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#007bff" />
      ) : (
        <>
          <View style={styles.headerRow}>
            <Text style={[styles.cell, styles.header]}>ID</Text>
            <Text style={[styles.cell, styles.header]}>Name</Text>
            <Text style={[styles.cell, styles.header]}>Qty</Text>
            <Text style={[styles.cell, styles.header]}>Price $</Text>
            <Text style={[styles.cell, styles.header]}>Category</Text>
          </View>
          <FlatList
            data={inventoryData}
            keyExtractor={(item) => item.id?.toString() ?? Math.random().toString()}
            renderItem={renderItem}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#000',
    backgroundColor: '#f0f0f0',
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  cell: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
  },
  header: {
    fontWeight: 'bold',
  },
});
