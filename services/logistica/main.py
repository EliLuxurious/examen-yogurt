import sqlite3
import os
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
DB_PATH = '/app/data/logistica.db'

def init_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    # CAMBIO 1: Agregamos el campo 'productos' tipo TEXT
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS envios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            id_pedido INTEGER,
            direccion TEXT,
            productos TEXT, 
            estado TEXT
        )
    ''')
    conn.commit()
    conn.close()

init_db()

@app.route('/crear_envio', methods=['POST'])
def crear_envio():
    data = request.json
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    # CAMBIO 2: Guardamos el nombre del producto que viene del frontend
    cursor.execute('INSERT INTO envios (id_pedido, direccion, productos, estado) VALUES (?, ?, ?, ?)', 
                   (data['id_pedido'], data['direccion'], data['productos'], "En Almacén"))
    conn.commit()
    conn.close()
    return jsonify({"mensaje": "Envío programado", "estado_inicial": "En Almacén"})

@app.route('/rastrear/<int:id_pedido>', methods=['GET'])
def rastrear(id_pedido):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM envios WHERE id_pedido = ?', (id_pedido,))
    row = cursor.fetchone()
    conn.close()
    
    if row:
        return jsonify(dict(row))
    return jsonify({"estado": "No encontrado"}), 404

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)