const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { Pool } = require('pg');
const path = require('path');
require('dotenv').config();


const app = express();
// PostgreSQL connection
const port = process.env.PORT || 3000;

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Hardcoded password for verification
const PASSWORD = process.env.APP_PASSWORD;

// Middleware
app.use(cors())
app.use(bodyParser.json())
// Serve static files (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, 'public')));


// Helper function to verify password
function verifyPassword(req, res, next) {
    const { password } = req.body;
    if (password !== PASSWORD) {
        return res.status(401).json({ error: 'Invalid password' });
    }
    next();
}

// API Endpoints
// app.get('/', (req, res) => {
//     res.sendFile(path.join(__dirname, 'public', 'index.html'));
// });
app.get('/', (req, res) => {
  const filePath = path.join(__dirname, 'public', 'index.html');
  console.log('Serving:', filePath);
  res.sendFile(filePath, (err) => {
    if (err) {
      console.error('sendFile error:', err);
      res.status(500).send('Cannot load index.html');
    }
  });
});

// Get all incomings
app.get('/api/incomings', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM incomings ORDER BY date DESC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
})

// Add incoming (requires password)
app.post('/api/incomings', verifyPassword, async (req, res) => {
    const { amount, reason, date } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO incomings (amount, reason, date) VALUES ($1, $2, $3) RETURNING *',
            [amount, reason, date]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update incoming (requires password)
app.put('/api/incomings/:id', verifyPassword, async (req, res) => {
    const { id } = req.params;
    const { amount, reason, date } = req.body;
    try {
        const result = await pool.query(
            'UPDATE incomings SET amount = $1, reason = $2, date = $3 WHERE id = $4 RETURNING *',
            [amount, reason, date, id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete incoming (requires password)
app.delete('/api/incomings/:id', verifyPassword, async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM incomings WHERE id = $1', [id]);
        res.json({ message: 'Deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all expenses
app.get('/api/expenses', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM expenses ORDER BY date DESC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add expense (requires password)
app.post('/api/expenses', verifyPassword, async (req, res) => {
    const { amount, reason, date } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO expenses (amount, reason, date) VALUES ($1, $2, $3) RETURNING *',
            [amount, reason, date]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update expense (requires password)
app.put('/api/expenses/:id', verifyPassword, async (req, res) => {
    const { id } = req.params;
    const { amount, reason, date } = req.body;
    try {
        const result = await pool.query(
            'UPDATE expenses SET amount = $1, reason = $2, date = $3 WHERE id = $4 RETURNING *',
            [amount, reason, date, id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete expense (requires password)
app.delete('/api/expenses/:id', verifyPassword, async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM expenses WHERE id = $1', [id]);
        res.json({ message: 'Deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});