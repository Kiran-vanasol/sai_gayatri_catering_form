const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'your_password', // Replace with your MySQL root password
});

// Connect to MySQL server
db.connect((err) => {
  if (err) {
    console.error('Error connecting to the MySQL server:', err);
    return;
  }
  console.log('Connected to the MySQL server.');

  // Create the 'catering' database if it doesn't exist
  db.query('CREATE DATABASE IF NOT EXISTS catering', (err) => {
    if (err) {
      console.error('Error creating database:', err);
      return;
    }
    console.log('Database "catering" is ready.');

    // Use the 'catering' database
    db.query('USE catering', (err) => {
      if (err) {
        console.error('Error selecting database:', err);
        return;
      }
      console.log('Using database "catering".');

      // Create the 'cart' table if it doesn't exist
      const createTableQuery = `
        CREATE TABLE IF NOT EXISTS cart (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          price DECIMAL(10, 2) NOT NULL,
          quantity INT NOT NULL,
          amount DECIMAL(10, 2) NOT NULL
        )
      `;
      db.query(createTableQuery, (err) => {
        if (err) {
          console.error('Error creating table:', err);
          return;
        }
        console.log('Table "cart" is ready.');
      });
    });
  });
});

// API to get cart items
app.get('/cart', (req, res) => {
  db.query('SELECT * FROM cart', (err, results) => {
    if (err) {
      res.status(500).json({ error: 'Failed to fetch cart items' });
      return;
    }
    res.json(results);
  });
});

// API to add item to cart
app.post('/cart', (req, res) => {
  const { name, price, quantity } = req.body;
  const amount = price * quantity;
  db.query('INSERT INTO cart (name, price, quantity, amount) VALUES (?, ?, ?, ?)', [name, price, quantity, amount], (err) => {
    if (err) {
      res.status(500).json({ error: 'Failed to add item to cart' });
      return;
    }
    res.status(201).json({ message: 'Item added to cart' });
  });
});

// API to remove item from cart
app.delete('/cart/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM cart WHERE id = ?', [id], (err) => {
    if (err) {
      res.status(500).json({ error: 'Failed to remove item from cart' });
      return;
    }
    res.status(200).json({ message: 'Item removed from cart' });
  });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
