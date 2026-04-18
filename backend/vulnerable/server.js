const express = require('express');
const cors = require('cors');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    name: 'Login Checker Vulnerable Backend',
    port: PORT,
    mode: 'vulnerable'
  });
});

app.use('/', routes);

app.listen(PORT, () => {
  console.log(`Vulnerable backend running on http://localhost:${PORT}`);
});
