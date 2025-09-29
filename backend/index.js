const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 3001;

// Middleware
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173', // Vite's default frontend port
  credentials: true
}));

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'Backend is running!' });
});

// GET /api/scores - Retrieve top 10 scores
app.get('/api/scores', (req, res) => {
  const query = `
    SELECT id, playerName, score, timestamp 
    FROM scores 
    ORDER BY score DESC 
    LIMIT 10
  `;
  
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching scores:', err.message);
      res.status(500).json({ error: 'Failed to fetch scores' });
    } else {
      res.json(rows);
    }
  });
});

// POST /api/scores - Submit new score
app.post('/api/scores', (req, res) => {
  const { playerName, score } = req.body;
  
  // Basic validation
  if (!playerName || typeof playerName !== 'string' || playerName.trim() === '') {
    return res.status(400).json({ error: 'Player name is required and must be a non-empty string' });
  }
  
  if (!score || typeof score !== 'number' || score < 0) {
    return res.status(400).json({ error: 'Score is required and must be a positive number' });
  }
  
  const query = `
    INSERT INTO scores (playerName, score) 
    VALUES (?, ?)
  `;
  
  db.run(query, [playerName.trim(), score], function(err) {
    if (err) {
      console.error('Error inserting score:', err.message);
      res.status(500).json({ error: 'Failed to save score' });
    } else {
      // Return the newly inserted score
      const selectQuery = 'SELECT * FROM scores WHERE id = ?';
      db.get(selectQuery, [this.lastID], (err, row) => {
        if (err) {
          console.error('Error fetching inserted score:', err.message);
          res.status(500).json({ error: 'Score saved but failed to retrieve' });
        } else {
          res.status(201).json({
            message: 'Score saved successfully',
            score: row
          });
        }
      });
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed.');
    }
    process.exit(0);
  });
});
