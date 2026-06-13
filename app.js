const express = require('express');
const path = require('path');
const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/polling-unit', require('./routes/pollingUnit'));
app.use('/lga', require('./routes/lga'));
app.use('/store', require('./routes/storeResult'));

// Home redirect
app.get('/', (req, res) => res.redirect('/polling-unit'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Bincom Test App running at http://localhost:${PORT}`);
});
