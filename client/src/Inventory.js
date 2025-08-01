import React, { useEffect, useState } from 'react';
import './App.css'; // Import the CSS file for styling

function Inventory() {
  const [inventoryData, setInventoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://192.168.0.103:5000/inventory')
      .then((response) => response.json())
      .then((data) => {
        setInventoryData(data);  // The data should be an array of objects
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching inventory:', error);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading inventory...</p>;

  return (
    <div className="inventory-container">
      <h2>Inventory</h2>
      <table className="inventory-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Quantity</th>
          </tr>
        </thead>
        <tbody>
          {inventoryData.map((item) => (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.name}</td>
              <td>{item.quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Inventory;