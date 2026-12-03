document.addEventListener('DOMContentLoaded', () => {
  const db = window.VelouraDB;
  if (!db) return;

  const tabs = document.querySelectorAll('.login-tab');
  const loginForm = document.getElementById('loginForm');
  const registroForm = document.getElementById('registroForm');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.toggle('active', t === tab));
      const activo = tab.dataset.tab;

      if (loginForm) loginForm.classList.toggle('active', activo === 'login');
      if (registroForm) registroForm.classList.toggle('active', activo === 'registro');
    });
  });

  const normalizarRol = (rol = '') => rol.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const destinoPorRol = (rol) => {
    const rolNormalizado = normalizarRol(rol);
    if (rolNormalizado.includes('admin')) return 'index3.html';
    if (rolNormalizado.includes('vendedor')) return 'index2.html';
    return 'index1.html';
  };

  const mensajeError = (error) => error?.message || 'No se pudo conectar con el servidor.';

  const guardarEingresar = (respuesta) => {
    db.guardarSesion(respuesta.token, respuesta.usuario);
    window.location.href = destinoPorRol(respuesta.usuario.rol);
  };

  loginForm?.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const mail = document.getElementById('email')?.value.trim().toLowerCase() || '';
    const contraseña = document.getElementById('password')?.value || '';

    if (!mail || !contraseña) return;

    try {
      const respuesta = await db.apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ mail, password: contraseña })
      });

      alert(`¡Bienvenido de nuevo, ${respuesta.usuario.nombre}!`);
      guardarEingresar(respuesta);
    } catch (error) {
      alert(mensajeError(error));
    }
  });

  registroForm?.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    const getVal = (id) => document.getElementById(id)?.value.trim() || '';

    const nombre = getVal('regNombre');
    const dni = getVal('regDni');
    const telefono = getVal('regTelefono');
    const direccion = getVal('regDireccion');
    const mail = getVal('regEmail').toLowerCase();
    const contraseña = document.getElementById('regPassword')?.value || '';
    const contraseña2 = document.getElementById('regPassword2')?.value || '';

    if (!nombre || !dni || !telefono || !direccion || !mail || !contraseña) {
      return alert('Complete todos los campos del formulario.');
    }

    if (contraseña !== contraseña2) {
      return alert('Las contraseñas no coinciden.');
    }

    try {
      const respuesta = await db.apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          nombre,
          mail,
          password: contraseña,
          dni,
          telefono,
          direccion
        })
      });

      alert('¡Cuenta creada correctamente!');
      guardarEingresar(respuesta);
    } catch (error) {
      alert(mensajeError(error));
    }
  });
});
