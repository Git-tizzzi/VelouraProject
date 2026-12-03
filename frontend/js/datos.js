(function () {
  const API_URL = 'http://localhost:3000';
  const CLAVE_TOKEN = 'token';
  const CLAVE_USUARIO = 'usuarioLogueado';

  const PRODUCTOS_DEF = [
    {
      id: 1,
      nombre: 'Remera Chrome Hearts',
      precio: 48500,
      precioFormato: '$48.500',
      descripcion: '',
      caracteristicas: '',
      imagen: 'img/CH.jpg',
      imagenes: ['img/CH.jpg'],
      stock: 10
    },
    {
      id: 2,
      nombre: 'Pantalón True Religion BC',
      precio: 84500,
      precioFormato: '$84.500',
      descripcion: '',
      caracteristicas: '',
      imagen: 'img/TR.jpg',
      imagenes: ['img/TR.jpg'],
      stock: 5
    },
    {
      id: 3,
      nombre: 'Campera Moncler WHITE',
      precio: 220000,
      precioFormato: '$220.000',
      descripcion: '',
      caracteristicas: '',
      imagen: 'img/MCR.png',
      imagenes: ['img/MCR.png'],
      stock: 2
    }
  ];

  const USUARIOS_DEF = [
    {
      id: 1,
      nombre: 'admin',
      rol: 'Administrador',
      mail: 'admin@veloura.com',
      contraseña: '1234',
      dni: '',
      direccion: '',
      telefono: ''
    },
    {
      id: 2,
      nombre: 'vendedor',
      rol: 'Vendedor',
      mail: 'vendedor@veloura.com',
      contraseña: '1234',
      dni: '',
      direccion: '',
      telefono: ''
    }
  ];

  const leerLista = (clave, porDefecto) => {
    try {
      const guardado = JSON.parse(localStorage.getItem(clave));
      return Array.isArray(guardado) ? guardado : porDefecto;
    } catch (error) {
      return porDefecto;
    }
  };

  const guardarLista = (clave, datos) => {
    localStorage.setItem(clave, JSON.stringify(datos));
  };

  const formatearPrecio = (numero) => '$' + Number(numero || 0).toLocaleString('es-AR');

  const normalizarProducto = (producto) => {
    const imagenes = Array.isArray(producto.imagenes) && producto.imagenes.length
      ? producto.imagenes
      : (producto.imagen ? [producto.imagen] : []);

    return {
      ...producto,
      precio: Number(producto.precio) || 0,
      stock: Number(producto.stock) || 0,
      precioFormato: producto.precioFormato || formatearPrecio(producto.precio),
      descripcion: producto.descripcion || '',
      caracteristicas: producto.caracteristicas || '',
      imagen: producto.imagen || imagenes[0] || '',
      imagenes
    };
  };

  const normalizarUsuario = (usuario) => ({
    ...usuario,
    dni: usuario.dni || '',
    direccion: usuario.direccion || '',
    telefono: usuario.telefono || ''
  });

  const obtenerToken = () => localStorage.getItem(CLAVE_TOKEN);

  const decodificarToken = (token) => {
    try {
      const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
      return JSON.parse(atob(payload));
    } catch (error) {
      return null;
    }
  };

  const tokenVigente = () => {
    const token = obtenerToken();
    if (!token) return false;

    const payload = decodificarToken(token);
    if (!payload || !payload.exp) return Boolean(payload);
    return payload.exp * 1000 > Date.now();
  };

  const guardarSesion = (token, usuario) => {
    if (token) localStorage.setItem(CLAVE_TOKEN, token);
    if (usuario) localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
  };

  const cerrarSesion = () => {
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_USUARIO);
  };

  const getUsuarioLogueado = () => {
    if (!tokenVigente()) {
      cerrarSesion();
      return null;
    }

    try {
      return JSON.parse(localStorage.getItem(CLAVE_USUARIO));
    } catch (error) {
      return null;
    }
  };

  const apiFetch = async (ruta, opciones = {}) => {
    const headers = new Headers(opciones.headers || {});
    const token = obtenerToken();

    if (opciones.body && !(opciones.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }
    if (token) headers.set('Authorization', `Bearer ${token}`);

    const respuesta = await fetch(`${API_URL}${ruta}`, { ...opciones, headers });

    let datos = null;
    try {
      datos = await respuesta.json();
    } catch (error) {
      datos = null;
    }

    if (!respuesta.ok) {
      throw new Error(datos?.error || `Error ${respuesta.status}`);
    }

    return datos;
  };

  const protegerPagina = () => {
    const pagina = window.location.pathname.split('/').pop().toLowerCase();
    const rolesPorPagina = {
      'index2.html': ['admin', 'vendedor'],
      'index3.html': ['admin']
    };
    const rolesPermitidos = rolesPorPagina[pagina];
    if (!rolesPermitidos) return true;

    const usuario = getUsuarioLogueado();
    if (!usuario) {
      window.location.href = 'indexLog.html';
      return false;
    }

    if (!rolesPermitidos.includes(String(usuario.rol).toLowerCase())) {
      window.location.href = 'index1.html';
      return false;
    }

    return true;
  };

  const actualizarBotonSesion = () => {
    const boton = document.getElementById('btn-loginusr');
    if (!boton) return;

    const usuario = getUsuarioLogueado();

    if (usuario) {
      boton.textContent = 'Cerrar sesión';
      boton.onclick = () => {
        cerrarSesion();
        window.location.href = 'indexLog.html';
      };
    } else {
      boton.textContent = 'Acceder';
      boton.onclick = () => {
        window.location.href = 'indexLog.html';
      };
    }
  };

  const VelouraDB = {
    API_URL,
    apiFetch,
    obtenerToken,
    guardarSesion,
    tokenVigente,
    protegerPagina,
    PRODUCTOS_DEF,
    USUARIOS_DEF,
    formatearPrecio,

    getProductos: () => leerLista('productos', PRODUCTOS_DEF).map(normalizarProducto),
    saveProductos: (lista) => guardarLista('productos', lista.map(normalizarProducto)),
    getProducto: (id) => VelouraDB.getProductos().find(p => String(p.id) === String(id)),

    getUsuarios: () => leerLista('usuarios', USUARIOS_DEF).map(normalizarUsuario),
    saveUsuarios: (lista) => guardarLista('usuarios', lista.map(normalizarUsuario)),

    getVentas: () => leerLista('ventas', []),
    saveVentas: (lista) => guardarLista('ventas', lista),

    getUsuarioLogueado,
    iniciarSesion: (usuario, token) => guardarSesion(token, usuario),
    cerrarSesion,

    esHoy: (fechaISO) => {
      const fecha = new Date(fechaISO);
      const hoy = new Date();
      return fecha.getFullYear() === hoy.getFullYear()
        && fecha.getMonth() === hoy.getMonth()
        && fecha.getDate() === hoy.getDate();
    }
  };

  window.VelouraDB = VelouraDB;

  document.addEventListener('DOMContentLoaded', () => {
    protegerPagina();
    actualizarBotonSesion();

    document.querySelectorAll('[data-logout]').forEach((elemento) => {
      elemento.addEventListener('click', (evento) => {
        evento.preventDefault();
        VelouraDB.cerrarSesion();
        window.location.href = 'indexLog.html';
      });
    });
  });
})();
