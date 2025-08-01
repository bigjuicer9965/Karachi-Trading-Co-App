import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';

export default function Orders() {
  const [ordersData, setOrdersData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://192.168.206.253:5000/orders')
      .then((response) => response.json())
      .then((data) => {
        setOrdersData(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching orders:', error);
        setLoading(false);
      });
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.row}>
      <Text style={styles.cell}>{item.id?.toString()}</Text>
      <Text style={styles.cell}>{item.item_name}</Text>
      <Text style={styles.cell}>{item.quantity?.toString()}</Text>
      <Text style={styles.cell}>{item.total_price}</Text>
      <Text style={styles.cell}>{item.status}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Orders</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#007bff" />
      ) : (
        <>
          <View style={styles.headerRow}>
            <Text style={[styles.cell, styles.header]}>ID</Text>
            <Text style={[styles.cell, styles.header]}>Item Name</Text>
            <Text style={[styles.cell, styles.header]}>Quantity</Text>
            <Text style={[styles.cell, styles.header]}>Total Price $</Text>
            <Text style={[styles.cell, styles.header]}>Status</Text>
          </View>
          <FlatList
            data={ordersData}
            keyExtractor={(item) => item.id.toString()}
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
