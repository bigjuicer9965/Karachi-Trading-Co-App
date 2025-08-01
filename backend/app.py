from flask import Flask, request, jsonify
from flask_cors import CORS
import psycopg2
import psycopg2.extras
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Database connection helper
def get_db_connection():
    try:
        conn = psycopg2.connect(
            host="localhost",
            database="karachi-trading-co",
            user="postgres",
            password=os.getenv('DB_PASSWORD')
        )
        return conn
    except Exception as e:
        print(f"Database connection failed: {e}")
        raise

# GET /equipment - list all equipment
@app.route('/equipment', methods=['GET'])
def get_equipment():
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
        cur.execute('SELECT * FROM equipment ORDER BY id')
        rows = cur.fetchall()
        equipment_list = [dict(row) for row in rows]
        cur.close()
        conn.close()
        return jsonify(equipment_list)
    except Exception as e:
        print(f"Error fetching equipment: {e}")
        return jsonify({'error': 'Server error'}), 500

# POST /checkout - submit checkout request
@app.route('/checkout', methods=['POST'])
def submit_checkout():
    data = request.get_json()
    equipment_id = data.get('equipment_id')
    user_name = data.get('user_name')

    if not equipment_id or not user_name:
        return jsonify({'error': 'Missing parameters'}), 400

    try:
        conn = get_db_connection()
        cur = conn.cursor()

        # Start transaction
        conn.autocommit = False

        # Lock the row for update to prevent race conditions
        cur.execute('SELECT status FROM equipment WHERE id = %s FOR UPDATE', (equipment_id,))
        row = cur.fetchone()

        if row is None:
            conn.rollback()
            cur.close()
            conn.close()
            return jsonify({'error': 'Equipment not found'}), 404

        status = row[0]
        if status != 'Available':
            conn.rollback()
            cur.close()
            conn.close()
            return jsonify({'error': 'Equipment not available'}), 409

        # Insert checkout record
        cur.execute(
            'INSERT INTO checkout (equipment_id, user_name, date_requested) VALUES (%s, %s, NOW())',
            (equipment_id, user_name)
        )

        # Update equipment status
        cur.execute(
            'UPDATE equipment SET status = %s WHERE id = %s',
            ('Checked Out', equipment_id)
        )

        # Commit transaction
        conn.commit()
        cur.close()
        conn.close()
        return jsonify({'message': 'Checkout successful'}), 200

    except Exception as e:
        print(f"Error processing checkout: {e}")
        try:
            conn.rollback()
        except:
            pass
        return jsonify({'error': 'Server error'}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
