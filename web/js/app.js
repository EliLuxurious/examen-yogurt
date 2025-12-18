// --- SISTEMA DE PESTAÑAS ---
function mostrarTab(tabId) {
    // 1. Ocultar todas las secciones
    const secciones = document.querySelectorAll('.tab-content');
    secciones.forEach(sec => sec.classList.remove('active'));

    // 2. Desactivar links del menú
    const links = document.querySelectorAll('.nav-links a');
    links.forEach(link => link.classList.remove('active'));

    // 3. Mostrar la sección deseada
    document.getElementById(tabId).classList.add('active');
    
    // 4. Si es catálogo, cargar datos automáticamente
    if (tabId === 'catalogo') cargarCatalogo();
}

// --- VARIABLES GLOBALES PARA COMPRA ---
let productoSeleccionado = null;

// --- API CATÁLOGO ---
async function cargarCatalogo() {
    try {
        const res = await fetch('/api/catalogo/productos');
        const productos = await res.json();
        const contenedor = document.getElementById('lista-productos');
        contenedor.innerHTML = '';

        productos.forEach(p => {
            // 1. AQUI ESTÁ LA MAGIA: Elegimos la imagen según el nombre
            let imagenUrl = 'img/YG-ORI960G-1.webp'; // Imagen por defecto

            // Convertimos el nombre a minúsculas para buscar palabras clave
            const nombre = p.nombre.toLowerCase();

            if (nombre.includes('fresa')) {
                imagenUrl = 'img/500G_avena-mixberries_2.webp'; // Tu imagen específica
            } else if (nombre.includes('griego')) {
                imagenUrl = 'img/500G_avena-mangopasion_2.webp'; // Ejemplo para otros
            } else if (nombre.includes('natural')) {
                imagenUrl = 'img/FRESA_500G_2x_c3917cab-91df-4c24-8ae8-32980b562280.webp'; // Ejemplo para otros
            }

            // 2. Creamos la tarjeta
            const card = document.createElement('div');
            card.className = 'producto-card';
            
            // Fíjate que en el src ahora usamos la variable 'imagenUrl'
            card.innerHTML = `
                <div class="img-container" style="height: 150px; display: flex; align-items: center; justify-content: center; overflow: hidden; margin-bottom: 10px;">
                    <img src="${imagenUrl}" alt="${p.nombre}" style="max-height: 100%; max-width: 100%;">
                </div>
                <h3>${p.nombre}</h3>
                <p>Stock: ${p.stock}</p>
                <p class="price">$${p.precio}</p>
                <button onclick="prepararCompra(${p.id}, '${p.nombre}', ${p.precio})">COMPRAR</button>
            `;
            contenedor.appendChild(card);
        });
    } catch (e) {
        document.getElementById('lista-productos').innerHTML = '<p>Error conectando con el servidor.</p>';
        console.error(e);
    }
}
// --- LÓGICA DE COMPRA ---
function prepararCompra(id, nombre, precio) {
    productoSeleccionado = { id, nombre, precio };
    
    // Actualizar visualmente
    document.getElementById('prod-sel-nombre').innerText = nombre;
    document.getElementById('prod-sel-precio').innerText = `$${precio}`;
    document.getElementById('prod-sel-id').value = id;

    // Llevar al usuario a la pestaña de pedidos
    mostrarTab('pedidos');
}

// ... (código anterior igual)

async function confirmarCompra() {
    // ... (validaciones de cliente y dirección igual que antes) ...
    const cliente = document.getElementById('cliente').value;
    const direccion = document.getElementById('direccion').value;
    
    // Validación de seguridad
    if (!productoSeleccionado || !productoSeleccionado.id) {
        alert("Selecciona un producto primero");
        return;
    }

    const pedido = {
        cliente: cliente,
        id_producto: productoSeleccionado.id,
        cantidad: 1,
        precio_unitario: productoSeleccionado.precio
    };

    try {
        // 1. Crear Pedido (Ventas)
        const resVenta = await fetch('/api/ventas/crear_pedido', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(pedido)
        });
        const dataVenta = await resVenta.json();

        // 2. Crear Envío (Logística) - CAMBIO AQUI
        // Ahora enviamos el NOMBRE del producto (productoSeleccionado.nombre)
        await fetch('/api/logistica/crear_envio', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ 
                id_pedido: dataVenta.id_pedido, 
                direccion: direccion,
                productos: productoSeleccionado.nombre // <--- ¡AQUÍ ESTÁ LA CLAVE!
            })
        });

        document.getElementById('resumen-compra').innerHTML = `
            <div style="background:#d4edda; color:#155724; padding:10px; border-radius:5px; margin-top:10px;">
                ✅ ¡Pedido #${dataVenta.id_pedido} confirmado!<br>
                Guardalo para rastrear tu <strong>${productoSeleccionado.nombre}</strong>
            </div>
        `;
    } catch (e) {
        alert("Error procesando la compra.");
        console.error(e);
    }
}

async function rastrearPedido() {
    const id = document.getElementById('input-rastreo').value;
    const resultadoDiv = document.getElementById('resultado-rastreo');
    
    if(!id) return;

    try {
        const res = await fetch(`/api/logistica/rastrear/${id}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        
        // CAMBIO AQUI: Mostramos data.productos en lugar de solo el estado
        resultadoDiv.innerHTML = `
            <div style="background:white; padding:15px; border-radius:10px; border-left: 5px solid #ff5722;">
                <p><strong>📦 Producto:</strong> ${data.productos}</p>
                <p><strong>📍 Estado:</strong> ${data.estado}</p>
                <p><strong>🏠 Destino:</strong> ${data.direccion}</p>
            </div>
        `;
    } catch (e) {
        resultadoDiv.innerHTML = `<p style="color:red;">Pedido no encontrado.</p>`;
    }
}