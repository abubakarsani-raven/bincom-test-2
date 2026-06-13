# Bincom Election Portal – Technical Interview

A full Express.js web app answering all 3 questions from the Bincom preliminary interview.

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Set up the database
- Download the SQL file from the link in the interview brief
- Import it into your MySQL server:
```bash
mysql -u root -p < bincom_test.sql
```

### 3. Configure database connection
Edit `db.js` and update your MySQL credentials:
```js
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',       // your MySQL username
  password: '',       // your MySQL password
  database: 'bincom_test',
});
```

Or set environment variables:
```bash
DB_HOST=localhost
DB_USER=root
DB_PASS=yourpassword
DB_NAME=bincom_test
```

### 4. Run the app
```bash
node app.js
```

Visit: http://localhost:3000

---

## Pages

| Route | Description |
|-------|-------------|
| `/polling-unit` | **Q1** – View results for any polling unit (chained LGA → Ward → Unit dropdowns) |
| `/lga` | **Q2** – Summed total results per LGA from polling units (with announced LGA comparison) |
| `/store` | **Q3** – Enter/store new results for a polling unit |

---

## Stack
- Node.js + Express
- MySQL2
- EJS templating
- Vanilla CSS (no frameworks)
