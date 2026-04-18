const express = require('express');
const cors = require('cors');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    name: 'Login Checker Secure Backend',
    port: PORT,
    mode: 'secure'
  });
});

app.use('/', routes);

app.listen(PORT, () => {
  console.log(`Secure backend running on http://localhost:${PORT}`);
});
