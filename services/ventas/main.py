import sqlite3
import os
import random
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
DB_PATH = '/app/data/ventas.db'

def init_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS pedidos (
            id INTEGER PRIMARY KEY,
            cliente TEXT,
            id_producto INTEGER,
            cantidad INTEGER,
            total REAL
        )
    ''')
    conn.commit()
    conn.close()

init_db()

@app.route('/crear_pedido', methods=['POST'])
def crear():
    data = request.json
    id_pedido = random.randint(1000, 9999)
    # En un sistema real, aquí consultaríamos el precio al servicio catálogo
    # Para simplificar, asumimos un precio fijo o que viene del front
    total = data['cantidad'] * data.get('precio_unitario', 0)
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('INSERT INTO pedidos VALUES (?, ?, ?, ?, ?)', 
                   (id_pedido, data['cliente'], data['id_producto'], data['cantidad'], total))
    conn.commit()
    conn.close()
    
    return jsonify({"mensaje": "Pedido Creado", "id_pedido": id_pedido, "total": total})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)