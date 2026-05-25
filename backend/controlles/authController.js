require('dotenv').config();
const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const db     = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

// ── Register ──────────────────────────────────────────────────────────────────
const register = (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  console.log('Register attempt:', { firstName, lastName, email });

  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  db.query('SELECT id FROM users WHERE email = ?', [email], (err, rows) => {
    if (err) {
      console.error('DB error on SELECT:', err.message);
      return res.status(500).json({ message: 'Database error: ' + err.message });
    }
    if (rows.length > 0) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    db.query(
      'INSERT INTO users (firstName, lastName, email, password) VALUES (?, ?, ?, ?)',
      [firstName, lastName, email, hashedPassword],
      (err, result) => {
        if (err) {
          console.error('DB error on INSERT:', err.message);
          return res.status(500).json({ message: 'Database error: ' + err.message });
        }
        console.log('User registered with id:', result.insertId);
        res.status(201).json({ message: 'User registered successfully', id: result.insertId });
      }
    );
  });
};

// ── Login ─────────────────────────────────────────────────────────────────────
const login = (req, res) => {
  const { email, password } = req.body;

  console.log('Login attempt:', email);

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  db.query('SELECT * FROM users WHERE email = ?', [email], (err, rows) => {
    if (err) {
      console.error('DB error on SELECT:', err.message);
      return res.status(500).json({ message: 'Database error: ' + err.message });
    }
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user    = rows[0];
    const isMatch = bcrypt.compareSync(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const fullName = `${user.firstName} ${user.lastName}`;
    const token    = jwt.sign(
      { id: user.id, firstName: user.firstName, lastName: user.lastName, name: fullName, email: user.email },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    console.log('Login successful for:', email);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id:        user.id,
        firstName: user.firstName,
        lastName:  user.lastName,
        name:      fullName,
        email:     user.email,
      },
    });
  });
};

module.exports = { register, login };
