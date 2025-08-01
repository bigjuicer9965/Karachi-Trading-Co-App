import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Button,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

export default function UpdateOrder() {
  const [ordersData, setOrdersData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [editedStatus, setEditedStatus] = useState('');

  useEffect(() => {
    fetch('http://192.168.100.24:5000/orders')
      .then((res) => res.json())
      .then((data) => {
        setOrdersData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching orders:', err);
        setLoading(false);
      });
  }, []);

  const startEdit = (order) => {
    setEditingOrderId(order.id);
    setEditedStatus(order.status);
  };

  const cancelEdit = () => {
    setEditingOrderId(null);
    setEditedStatus('');
  };

  const saveEdit = () => {
    fetch(`http://192.168.206.253:5000/orders/${editingOrderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: editedStatus,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to update order');
        return res.json();
      })
      .then(() => {
        Alert.alert('Success', 'Order status updated');
        // Refresh the list
        return fetch('http://192.168.100.24:5000/orders');
      })
      .then((res) => res.json())
      .then((data) => {
        setOrdersData(data);
        cancelEdit();
      })
      .catch((err) => {
        console.error('Error updating order:', err);
        Alert.alert('Error', 'Failed to update order');
      });
  };

  const renderItem = ({ item }) => (
    <View style={styles.row}>
      <Text style={styles.cell}>{item.id}</Text>
      <Text style={styles.cell}>{item.item_name}</Text>
      <Text style={styles.cell}>{item.quantity}</Text>
      <Text style={styles.cell}>${item.total_price}</Text>
      {editingOrderId === item.id ? (
        <>
          <View style={[styles.cell, { flex: 1 }]}>
            <Picker
                selectedValue={editedStatus}
                onValueChange={(itemValue) => setEditedStatus(itemValue)}
                style={styles.input}
                >
                <Picker.Item label="Pending" value="Pending" />
                <Picker.Item label="Shipped" value="Shipped" />
                <Picker.Item label="Delivered" value="Delivered" />
                <Picker.Item label="Cancelled" value="Cancelled" />
            </Picker>

          </View>
          <View style={styles.actionButtons}>
            <Button title="Save" onPress={saveEdit} />
            <Button title="Cancel" color="gray" onPress={cancelEdit} />
          </View>
        </>
      ) : (
        <>
          <Text style={styles.cell}>{item.status}</Text>
          <Button title="Edit" onPress={() => startEdit(item)} />
        </>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Update Orders</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#007bff" />
      ) : (
        <>
          <View style={styles.headerRow}>
            <Text style={[styles.cell, styles.header]}>ID</Text>
            <Text style={[styles.cell, styles.header]}>Item</Text>
            <Text style={[styles.cell, styles.header]}>Qty</Text>
            <Text style={[styles.cell, styles.header]}>Price</Text>
            <Text style={[styles.cell, styles.header]}>Status</Text>
            <Text style={[styles.cell, styles.header]}>Actions</Text>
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
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    borderBottomWidth: 2,
    paddingVertical: 6,
    backgroundColor: '#eaeaea',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: '#ccc',
    flexWrap: 'wrap',
  },
  cell: {
    flex: 1,
    fontSize: 14,
    textAlign: 'center',
  },
  header: {
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-around',
    marginLeft: 4,
  },
});
