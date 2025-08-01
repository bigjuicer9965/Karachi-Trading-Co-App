import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export default function Reports() {
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch('http://192.168.206.253:5000/reports')
      .then((res) => res.json())
      .then((data) => {
        setInventory(data.inventory);
        setOrders(data.orders);
      })
      .catch((err) => {
        console.error('Error loading reports:', err);
        Alert.alert('Error', 'Failed to load reports.');
      });
  }, []);

  const downloadReports = async () => {
    try {
      let csv = 'Inventory Report\nName,Quantity,Price\n';
      inventory.forEach(item => {
        csv += `${item.item_name},${item.quantity},${item.price}\n`;
      });

      csv += '\nOrders Report\nProduct,Quantity,Total Price,Status\n';
      orders.forEach(order => {
        csv += `${order.item_name},${order.quantity},${order.total_price},${order.status}\n`;
      });

      const fileUri = FileSystem.documentDirectory + 'reports.csv';
      await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert('Done', 'Report saved to: ' + fileUri);
      }
    } catch (error) {
      console.error('Error creating report file:', error);
      Alert.alert('Error', 'Could not generate report.');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity style={styles.downloadButton} onPress={downloadReports}>
        <Text style={styles.downloadButtonText}>📥 Download Reports</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Inventory Report</Text>
      {inventory.map(item => (
        <View key={item.id} style={styles.card}>
          <Text style={styles.item}>Name: {item.item_name}</Text>
          <Text style={styles.item}>Quantity: {item.quantity}</Text>
          <Text style={styles.item}>Price: ${item.price.toFixed(2)}</Text>
          {item.quantity < 6 && (
            <Text style={styles.lowStock}>⚠ Low Stock</Text>
          )}
        </View>
      ))}

      <Text style={styles.title}>Orders Report</Text>
      {orders.map(order => (
        <View key={order.id} style={styles.card}>
          <Text style={styles.item}>Product: {order.item_name}</Text>
          <Text style={styles.item}>Quantity: {order.quantity}</Text>
          <Text style={styles.item}>Total Price: ${order.total_price.toFixed(2)}</Text>
          <Text style={styles.item}>Status: {order.status}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 16,
  },
  card: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: '#f9f9f9',
  },
  item: {
    fontSize: 16,
    marginBottom: 4,
  },
  lowStock: {
    color: '#d9534f',
    fontWeight: 'bold',
    marginTop: 4,
  },
  downloadButton: {
    backgroundColor: '#28a745',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: 'center',
  },
  downloadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
