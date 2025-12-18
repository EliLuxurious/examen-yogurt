# Sistema de Yogures

Sistema de gestión de catálogo y ventas de yogures con arquitectura de microservicios usando Docker.

## 📋 Requisitos Previos

- **Docker Desktop** instalado y ejecutándose
- **Docker Compose** (incluido en Docker Desktop)
- Puerto 8080 disponible

## 🚀 Inicio Rápido

### 1. Clonar/Navegar al Proyecto

```bash
cd sistema-yogures
```

### 2. Ejecutar el Sistema

```bash
docker-compose up
```

**Opciones:**
- `docker-compose up` - Ejecutar en primer plano (ver logs en tiempo real)
- `docker-compose up -d` - Ejecutar en segundo plano (modo daemon)

### 3. Acceder a la Aplicación

Abre tu navegador en: **http://localhost:8080**

## 📦 Estructura del Proyecto

```
sistema-yogures/
├── docker-compose.yml              # Orquestación de servicios Docker
├── README.md                       # Este archivo
├── infrastructure/
│   └── gateway/
│       └── nginx.conf              # Configuración del proxy reverso Nginx
├── services/
│   ├── catalogo/                   # Microservicio de catálogo
│   │   ├── Dockerfile              # Imagen Docker Python 3.9
│   │   ├── main.py                 # Aplicación Flask/FastAPI
│   │   └── requirements.txt        # Dependencias Python
│   ├── ventas/                     # Microservicio de ventas
│   │   ├── Dockerfile              # Imagen Docker Python 3.9
│   │   ├── main.py                 # Aplicación Flask/FastAPI
│   │   └── requirements.txt        # Dependencias Python
│   └── logistica/                  # Microservicio de logística
│       ├── Dockerfile              # Imagen Docker Python 3.9
│       ├── main.py                 # Aplicación Flask/FastAPI
│       └── requirements.txt        # Dependencias Python
└── web/
    └── frontend/                   # Frontend web
        ├── Dockerfile              # Imagen Docker Nginx Alpine
        ├── index.html              # Página principal HTML
        ├── css/
        │   └── styles.css           # Estilos CSS
        └── js/
            └── app.js              # Lógica JavaScript
```

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────┐
│                  Cliente Web (Navegador)                │
└────────────────────┬────────────────────────────────────┘
                     │ http://localhost:8080
                     ▼
         ┌───────────────────────┐
         │   NGINX Gateway       │
         │  (Proxy Reverso)      │
         │   Puerto: 8080        │
         └────┬────────────┬──────┘
              │            │
         ┌────▼──┐    ┌────▼───┐
         │/       │    │/api/*  │
         ▼        ▼    ▼        ▼
    ┌──────────┐  ┌─────────────────┐
    │ Frontend │  │  Servicios      │
    │(Nginx)   │  │  (Python)       │
    └──────────┘  └─┬──────────┬────┘
                    │          │
                 ┌──▼──┐    ┌──▼──┐
                 │API  │    │API  │
                 │Cat. │    │Vent.│
                 └─────┘    └─────┘
```

| Componente | Tecnología | Puerto Interno | Acceso |
|-----------|-----------|-----------------|--------|
| **Gateway (Nginx)** | Nginx Alpine | 80 → 8080 | http://localhost:8080 |
| **Frontend** | Nginx Alpine | 80 (interno) | Vía Gateway |
| **API Catálogo** | Python 3.9 | 5000 (interno) | /api/catalogo |
| **API Ventas** | Python 3.9 | 5000 (interno) | /api/ventas |

## 🛠️ Comandos Útiles

### Ejecutar el sistema
```bash
docker-compose up
```

### Ejecutar en segundo plano
```bash
docker-compose up -d
```

### Ver logs
```bash
docker-compose logs -f
```

### Ver logs de un servicio específico
```bash
docker-compose logs -f catalogo
docker-compose logs -f ventas
docker-compose logs -f frontend
```

### Detener el sistema
```bash
docker-compose down
```

### Reconstruir las imágenes
```bash
docker-compose up --build
```

### Eliminar volúmenes (limpiar datos)
```bash
docker-compose down -v
```

## 📝 Servicios

### 🏪 Catálogo
- **Ruta:** [services/catalogo](services/catalogo)
- **Tecnología:** Python 3.9 + Flask/FastAPI
- **Puerto Interno:** 5000
- **Propósito:** Gestión de productos de yogur (listar, crear, actualizar, eliminar)
- **Endpoint:** `/api/catalogo/*`

### 💳 Ventas
- **Ruta:** [services/ventas](services/ventas)
- **Tecnología:** Python 3.9 + Flask/FastAPI
- **Puerto Interno:** 5000
- **Propósito:** Gestión de pedidos y transacciones de venta
- **Endpoint:** `/api/ventas/*`

### 🚚 Logística
- **Ruta:** services/logistica
- **Tecnología:** Python 3.9 + Flask/FastAPI
- **Puerto Interno:** 5000
- **Propósito:** Gestión de envíos y rastreo de pedidos
- **Endpoint:** `/api/logistica/*`

### �️ Frontend
- **Ruta:** [web/frontend](web/frontend)
- **Tecnología:** HTML5 + CSS3 + JavaScript
- **Servidor:** Nginx Alpine
- **Propósito:** Interfaz de usuario web
- **Acceso:** `http://localhost:8080`
- **Assets:** CSS en `css/` y JavaScript en `js/`

## 🔧 Configuración

### Nginx (Gateway)
- **Archivo:** [infrastructure/gateway/nginx.conf](infrastructure/gateway/nginx.conf)
- **Función:** Proxy reverso que enruta las solicitudes a los servicios
- **Rutas configuradas:**
  - `/` → Frontend
  - `/api/catalogo/*` → Servicio Catálogo
  - `/api/ventas/*` → Servicio Ventas
  - `/api/logistica/*` → Servicio Logística

### Docker Compose
- **Servicios:** Catalogo, Ventas, Frontend, Gateway
- **Networking:** Los servicios se comunican por nombre de contenedor dentro de la red Docker
- **Volúmenes:** (Opcional) Configurables en docker-compose.yml

### Variables de Entorno
Para añadir variables de entorno:

**Opción 1: Archivo .env**
```bash
echo "FLASK_ENV=production" > .env
echo "DB_HOST=localhost" >> .env
```

**Opción 2: docker-compose.yml**
```yaml
services:
  catalogo:
    environment:
      - FLASK_ENV=production
      - DB_HOST=localhost
```

## 🐛 Solución de Problemas

### ❌ Error: "Puerto 8080 ya está en uso"
```bash
# Cambiar a otro puerto en docker-compose.yml
# Modificar: ports: - "8080:80" → ports: - "8081:80"
```

### ❌ Error: "The Dockerfile cannot be empty"
```bash
# Verificar que todos los Dockerfiles tienen contenido
# Reconstruir las imágenes
docker-compose down -v
docker-compose up --build
```

### ❌ Los servicios no se conectan entre sí
```bash
# Verificar que los nombres de servicio en nginx.conf coinciden con docker-compose.yml
# Reiniciar los servicios
docker-compose restart
```

### ❌ Ver logs de error detallados
```bash
# Logs de todos los servicios
docker-compose logs -f

# Logs de un servicio específico
docker-compose logs -f catalogo
docker-compose logs -f ventas
docker-compose logs -f frontend
docker-compose logs -f logistica
docker-compose logs -f gateway
```

### 🧹 Limpiar completamente el proyecto
```bash
# Detener y eliminar todo
docker-compose down -v

# Eliminar imágenes
docker rmi $(docker images -q)

# Limpiar el sistema
docker system prune -a --volumes

# Reconstruir desde cero
docker-compose up --build
```

## 📧 Información Adicional

### Requisitos Cumplidos ✅
- ✅ Arquitectura de microservicios
- ✅ Contenedores Docker
- ✅ Orquestación con Docker Compose
- ✅ Gateway con Nginx
- ✅ APIs en Python
- ✅ Frontend HTML5

### Próximos Pasos (Desarrollo Futuro)
- [ ] Base de datos (PostgreSQL/MySQL)
- [ ] Autenticación y autorización
- [ ] Tests automatizados
- [ ] CI/CD Pipeline
- [ ] Documentación Swagger/OpenAPI
- [ ] Métricas y monitoring
- [ ] Logging centralizado

---

**Última actualización:** 17 de Diciembre de 2025  
**Versión:** 1.0.0  
**Estado:** 🚀 En producción
