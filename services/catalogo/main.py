import sqlite3
import os
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
DB_PATH = '/app/data/catalogo.db'

def init_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS productos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT,
            precio REAL,
            stock INTEGER
        )
    ''')
    # Datos de prueba si está vacía
    cursor.execute('SELECT count(*) FROM productos')
    if cursor.fetchone()[0] == 0:
        data = [('Avena Mix berries', 12.40, 100), ('Avena Mango pasión', 12.40, 50), ('Yogurt Griego Fresa', 9.50, 80)]
        cursor.executemany('INSERT INTO productos (nombre, precio, stock) VALUES (?, ?, ?)', data)
        conn.commit()
    conn.close()

init_db()

@app.route('/productos', methods=['GET'])
def listar():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM productos')
    rows = cursor.fetchall()
    conn.close()
    return jsonify([dict(row) for row in rows])

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)