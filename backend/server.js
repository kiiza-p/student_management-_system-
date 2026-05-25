const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken'); 

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: "student_management",
});

db.connect((err) => {
    if (err) {
        console.error('MySQL connection error:', err);
    } else {
        console.log('Connected to MySQL database');
    }
});

// ---------------- AUTHENTICATION ENDPOINTS ----------------

// Register Route: Accept `fullname` from frontend, store as firstName/lastName
app.post('/api/register', async (req, res) => {
    const { fullname, username, email, password } = req.body;
    if (!fullname || !username || !email || !password) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    // Split fullname into firstName and lastName (best-effort)
    const names = fullname.trim().split(/\s+/);
    const firstName = names.shift() || '';
    const lastName = names.join(' ') || '';

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = 'INSERT INTO users (firstName, lastName, username, email, password) VALUES (?, ?, ?, ?, ?)';
        db.query(sql, [firstName, lastName, username, email, hashedPassword], (err, result) => {
            if (err) {
                console.error('Error registering user:', err);
                if (err.code === 'ER_DUP_ENTRY') {
                    if (err.message.includes('username')) return res.status(400).json({ error: 'Username already exists' });
                    if (err.message.includes('email')) return res.status(400).json({ error: 'Email already exists' });
                    return res.status(400).json({ error: 'Duplicate entry detected' });
                }
                return res.status(500).json({ error: 'Failed to register user' });
            }

            // AUTO LOGIN: Generate token immediately
            const token = jwt.sign({ id: result.insertId }, process.env.JWT_SECRET || 'secret_key', { expiresIn: '1d' });
            res.status(201).json({ message: 'User registered successfully', token });
        });
    } catch (error) {
        console.error('Register route error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Login Route: Authenticators using Email OR Username (No roles)
app.post('/api/login', (req, res) => {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const sql = 'SELECT * FROM users WHERE email = ? OR username = ?';
    db.query(sql, [identifier, identifier], async (err, results) => {
        if (err || results.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET || 'secret_key', { expiresIn: '1d' });
        return res.status(200).json({ message: 'Login successful!', token });
    });
});

// ---------------- STUDENTS MANAGEMENT CRUD ENDPOINTS ----------------

// Create Student
app.post('/api/students', (req, res) => {
    const { student_id, firstname, lastname, gender, dob, email, phone, department, level_class, address } = req.body;
    const sql = `INSERT INTO students (student_id, firstname, lastname, gender, dob, email, phone, department, level_class, address) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
    db.query(sql, [student_id, firstname, lastname, gender, dob, email, phone, department, level_class, address], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Failed to add student. Ensure Student ID is unique.' });
        }
        res.status(201).json({ message: 'Student added successfully' });
    });
});

// Read All Students
app.get('/api/students', (req, res) => {
    db.query('SELECT * FROM students', (err, results) => {
        if (err) return res.status(500).json({ error: 'Failed to fetch students' });
        res.json(results);
    });
});

// Update Student
app.put('/api/students/:id', (req, res) => {
    const { id } = req.params;
    const { student_id, firstname, lastname, gender, dob, email, phone, department, level_class, address } = req.body;
    const sql = `UPDATE students SET student_id=?, firstname=?, lastname=?, gender=?, dob=?, email=?, phone=?, department=?, level_class=?, address=? WHERE id=?`;
    
    db.query(sql, [student_id, firstname, lastname, gender, dob, email, phone, department, level_class, address, id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Failed to update student' });
        res.json({ message: 'Student information updated successfully' });
    });
});

// Delete Student
app.delete('/api/students/:id', (req, res) => {
    db.query('DELETE FROM students WHERE id = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Failed to delete student' });
        res.json({ message: 'Student deleted successfully' });
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));