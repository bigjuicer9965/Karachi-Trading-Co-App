import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Inventory from './Inventory';
import Orders from './Orders';
import AddOrder from './AddOrder'; // Import the AddOrder page
import './App.css'; // Import the CSS file

function App() {
  return (
    <Router>
      <div className="app-container">
        <h1 className="app-title">Dashboard</h1>
        <nav className="nav-links">
          <Link to="/inventory">
            <button className="nav-button">Inventory</button>
          </Link>
          <Link to="/orders">
            <button className="nav-button">Orders</button>
          </Link>
          <Link to="/add-order">
            <button className="nav-button">Add Order</button>
          </Link>
        </nav>
        <Routes>
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/add-order" element={<AddOrder />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

