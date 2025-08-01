from flask import Flask, request, jsonify 
from flask_cors import CORS 
import psycopg2 
import os 
from dotenv import load_dotenv 
 
# Load environment variables 
load_dotenv() 
 
app = Flask(__name__) 
CORS(app) 


# Connect to PostgreSQL 
def get_db_connection():
    try:
        conn = psycopg2.connect(
            host="localhost",
            database="karachi-trading-co",
            user="postgres",
            password=os.getenv('DB_PASSWORD')
        )
        print("Database connection successful")
        return conn
    except Exception as e:
        print(f"Database connection failed: {e}")
        raise 
 
 
@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('SELECT * FROM users WHERE username = %s AND password = %s', (username, password))
    user = cur.fetchone()
    cur.close()
    conn.close()

    if user:
        return jsonify({'success': True, 'role': user[3]})
    else:
        return jsonify({'success': False, 'message': 'Invalid credentials'}), 401

@app.route('/') 
def home(): 
    return "Karachi Trading Co API is working!" 
 
@app.route('/inventory', methods=['GET'])
def get_inventory():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('SELECT * FROM inventory;')
    rows = cur.fetchall()
    
    # Convert rows to a dictionary with column names as keys
    columns = [desc[0] for desc in cur.description]  # Get column names
    inventory_list = [dict(zip(columns, row)) for row in rows]  # Zip columns and row values into a dictionary
    
    cur.close()
    conn.close()
    
    return jsonify(inventory_list)

@app.route('/orders', methods=['GET'])
def get_orders():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('SELECT * FROM orders;')
    rows = cur.fetchall()

    # Get column names from the cursor description
    columns = [desc[0] for desc in cur.description]
    
    # Convert rows into a list of dictionaries
    orders_list = [dict(zip(columns, row)) for row in rows]
    
    cur.close()
    conn.close()
    
    return jsonify(orders_list)

@app.route('/addInventory', methods=['POST'])
def add_inventory():
    data = request.get_json()
    item_name = data.get('item_name')
    quantity = data.get('quantity')
    price = data.get('price')
    category = data.get('category')

    # Validate required fields
    if None in (item_name, quantity, price, category):
        return jsonify({'error': 'Missing required fields'}), 400

    if category not in ['electronics', 'furniture', 'stationery', 'kitchenware', 'food']:
        return jsonify({'error': 'Invalid category'}), 400

    conn = get_db_connection()
    cur = conn.cursor()

    try:
        cur.execute('''
            INSERT INTO inventory (item_name, quantity, price, category)
            VALUES (%s, %s, %s, %s);
        ''', (item_name, quantity, price, category))
        conn.commit()
    except Exception as e:
        conn.rollback()
        return jsonify({'error': 'Failed to add inventory item', 'details': str(e)}), 500
    finally:
        cur.close()
        conn.close()

    return jsonify({'message': 'Inventory item added successfully'}), 201

@app.route('/updateInventory', methods=['PUT'])
def update_inventory():
    data = request.get_json()
    item_id = data.get('id')
    added_quantity = data.get('added_quantity')  # changed from 'quantity' to 'added_quantity'
    price = data.get('price')
    category = data.get('category')

    if item_id is None:
        return jsonify({'error': 'Missing inventory ID'}), 400

    if category and category not in ['electronics', 'furniture', 'stationery', 'kitchenware', 'food']:
        return jsonify({'error': 'Invalid category'}), 400

    conn = get_db_connection()
    cur = conn.cursor()

    try:
        # Check if item exists
        cur.execute('SELECT quantity FROM inventory WHERE id = %s;', (item_id,))
        result = cur.fetchone()
        if not result:
            return jsonify({'error': 'Item not found'}), 404

        updates = []
        values = []

        if added_quantity is not None:
            updates.append('quantity = quantity + %s')
            values.append(added_quantity)

        if price is not None:
            updates.append('price = %s')
            values.append(price)

        if category is not None:
            updates.append('category = %s')
            values.append(category)

        if not updates:
            return jsonify({'error': 'No fields to update'}), 400

        values.append(item_id)
        update_query = f'UPDATE inventory SET {", ".join(updates)} WHERE id = %s;'

        cur.execute(update_query, values)
        conn.commit()
    except Exception as e:
        conn.rollback()
        return jsonify({'error': 'Failed to update inventory', 'details': str(e)}), 500
    finally:
        cur.close()
        conn.close()

    return jsonify({'message': 'Inventory item updated successfully'}), 200


@app.route('/newOrder', methods=['POST'])
def add_order():
    data = request.get_json()
    inventory_id = data.get('inventory_id')  # Assuming inventory_id is passed
    quantity = data.get('quantity')
    status = data.get('status')

    if not inventory_id or not quantity or not status:
        return jsonify({'error': 'Missing inventory_id, quantity, or status'}), 400

    # Connect to the database
    conn = get_db_connection()
    cur = conn.cursor()

    # Check if enough stock is available in the inventory
    cur.execute("SELECT quantity FROM inventory WHERE id = %s", (inventory_id,))
    inventory_item = cur.fetchone()

    if not inventory_item:
        return jsonify({'error': 'Inventory item not found'}), 404

    available_stock = inventory_item[0]
    
    if available_stock < quantity:
        return jsonify({'error': 'Not enough stock available'}), 400

    # Calculate the total price of the order
    cur.execute("SELECT price FROM inventory WHERE id = %s", (inventory_id,))
    price = cur.fetchone()[0]
    total_price = price * quantity

    # Insert the new order into the orders table
    cur.execute("""
        INSERT INTO orders (inventory_id, quantity, status, total_price)
        VALUES (%s, %s, %s, %s)
    """, (inventory_id, quantity, status, total_price))

    # Update the stock in the inventory table
    new_stock = available_stock - quantity
    cur.execute("UPDATE inventory SET quantity = %s WHERE id = %s", (new_stock, inventory_id))

    # Commit the transaction
    conn.commit()

    # Close the cursor and connection
    cur.close()
    conn.close()

    return jsonify({'message': 'Order added and inventory updated successfully'}), 201



if __name__ == "__main__": 
    app.run(host="0.0.0.0", port=5000, debug=True)