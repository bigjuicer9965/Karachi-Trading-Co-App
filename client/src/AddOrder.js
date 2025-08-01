import React, { useState } from 'react';
import './App.css';

function AddOrder() {
  const [productName, setProductName] = useState('');
  const [status, setStatus] = useState('Delivered');

  const handleSubmit = (e) => {
    e.preventDefault();
    fetch('http://192.168.0.103:5000/newOrder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_name: productName, status }),
    })
      .then((res) => res.json())
      .then((data) => {
        alert('Order added successfully!');
        setProductName('');
        setStatus('Delivered');
      })
      .catch((err) => {
        console.error('Error:', err);
        alert('Failed to add order.');
      });
  };

  return (
    <div className="add-order-container">
      <h2>Add New Order</h2>
      <form className="add-order-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Product Name"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          required
        />

        <div className="status-slider">
          <label>
            <input
              type="radio"
              name="status"
              value="Delivered"
              checked={status === 'Delivered'}
              onChange={(e) => setStatus(e.target.value)}
            />
            Delivered
          </label>
          <label>
            <input
              type="radio"
              name="status"
              value="Processing"
              checked={status === 'Processing'}
              onChange={(e) => setStatus(e.target.value)}
            />
            Processing
          </label>
          <label>
            <input
              type="radio"
              name="status"
              value="Awaiting Payment"
              checked={status === 'Awaiting Payment'}
              onChange={(e) => setStatus(e.target.value)}
            />
            Awaiting Payment
          </label>
        </div>

        <button type="submit">Add Order</button>
      </form>
    </div>
  );
}

export default AddOrder;

