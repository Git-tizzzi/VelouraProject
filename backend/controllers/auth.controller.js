const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/connection');

const dbPromise = db.promise();

const crearToken = (usuario) => jwt.sign(
  {
    id: usuario.id,
    nombre: usuario.nombre,
    mail: usuario.mail,
    rol: usuario.rol
  },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '2h' }
);

const usuarioPublico = (usuario) => ({
  id: usuario.id,
  nombre: usuario.nombre,
  mail: usuario.mail,
  rol: usuario.rol,
  dni: usuario.dni || '',
  telefono: usuario.telefono || '',
  direccion: usuario.direccion || ''
});

const register = async (req, res) => {
  const {
    nombre,
    mail,
    password,
    dni = '',
    telefono = '',
    direccion = ''
  } = req.body;

  if (!nombre || !mail || !password) {
    return res.status(400).json({ error: 'Nombre, mail y contraseña son obligatorios' });
  }

  const mailNormalizado = String(mail).trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mailNormalizado)) {
    return res.status(400).json({ error: 'El mail no es válido' });
  }

  if (String(password).length < 4) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 4 caracteres' });
  }

  try {
    const [existentes] = await dbPromise.query(
      'SELECT id FROM usuarios WHERE mail = ? LIMIT 1',
      [mailNormalizado]
    );

    if (existentes.length) {
      return res.status(409).json({ error: 'Ya existe una cuenta con ese mail' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);

    const [resultado] = await dbPromise.query(
      `INSERT INTO usuarios (nombre, mail, password_hash, rol, dni, telefono, direccion)
       VALUES (?, ?, ?, 'cliente', ?, ?, ?)`,
      [String(nombre).trim(), mailNormalizado, passwordHash, dni, telefono, direccion]
    );

    const usuario = {
      id: resultado.insertId,
      nombre: String(nombre).trim(),
      mail: mailNormalizado,
      rol: 'cliente',
      dni,
      telefono,
      direccion
    };

    return res.status(201).json({
      mensaje: 'Cuenta creada correctamente',
      token: crearToken(usuario),
      usuario: usuarioPublico(usuario)
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ya existe una cuenta con ese mail' });
    }
    console.error(error);
    return res.status(500).json({ error: 'Error al registrar el usuario' });
  }
};

const login = async (req, res) => {
  const { mail, password } = req.body;

  if (!mail || !password) {
    return res.status(400).json({ error: 'Mail y contraseña son obligatorios' });
  }

  try {
    const [usuarios] = await dbPromise.query(
      'SELECT * FROM usuarios WHERE mail = ? LIMIT 1',
      [String(mail).trim().toLowerCase()]
    );

    if (!usuarios.length) {
      return res.status(401).json({ error: 'Mail o contraseña incorrectos' });
    }

    const usuario = usuarios[0];
    const coincide = await bcrypt.compare(String(password), usuario.password_hash);

    if (!coincide) {
      return res.status(401).json({ error: 'Mail o contraseña incorrectos' });
    }

    return res.json({
      mensaje: 'Inicio de sesión correcto',
      token: crearToken(usuario),
      usuario: usuarioPublico(usuario)
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error al iniciar sesión' });
  }
};

const perfil = (req, res) => {
  return res.json({ usuario: req.usuario });
};

module.exports = { register, login, perfil };
