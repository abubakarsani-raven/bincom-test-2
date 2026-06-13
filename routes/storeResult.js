const express = require('express');
const router = express.Router();
const db = require('../db');

// Parties from the actual `party` table in the DB
const PARTIES = ['PDP', 'DPP', 'ACN', 'PPA', 'CDC', 'JP', 'ANPP', 'LABOUR', 'CPP'];

// GET - show form
router.get('/', async (req, res) => {
  try {
    const [lgas] = await db.query(
      'SELECT * FROM lga WHERE state_id = 25 ORDER BY lga_name'
    );
    res.render('storeResult', {
      lgas, parties: PARTIES,
      success: req.query.success || null,
      error: null,
    });
  } catch (err) {
    res.render('storeResult', {
      lgas: [], parties: PARTIES, success: null,
      error: 'Database error: ' + err.message,
    });
  }
});

// POST - save results
// announced_pu_results columns:
//   result_id, polling_unit_uniqueid, party_abbreviation, party_score,
//   entered_by_user, date_entered, user_ip_address
router.post('/', async (req, res) => {
  try {
    const { polling_unit_uniqueid, entered_by, scores } = req.body;

    if (!polling_unit_uniqueid || !entered_by) {
      const [lgas] = await db.query(
        'SELECT * FROM lga WHERE state_id = 25 ORDER BY lga_name'
      );
      return res.render('storeResult', {
        lgas, parties: PARTIES, success: null,
        error: 'Please fill all required fields.',
      });
    }

    const date_entered = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const user_ip_address = '127.0.0.1';

    const rows = [];
    for (const [party, score] of Object.entries(scores || {})) {
      if (score !== '' && score !== undefined) {
        rows.push([
          polling_unit_uniqueid,
          party,
          parseInt(score, 10) || 0,
          entered_by,
          date_entered,
          user_ip_address,
        ]);
      }
    }

    if (rows.length === 0) {
      const [lgas] = await db.query(
        'SELECT * FROM lga WHERE state_id = 25 ORDER BY lga_name'
      );
      return res.render('storeResult', {
        lgas, parties: PARTIES, success: null,
        error: 'Please enter at least one party score.',
      });
    }

    await db.query(
      `INSERT INTO announced_pu_results
       (polling_unit_uniqueid, party_abbreviation, party_score,
        entered_by_user, date_entered, user_ip_address)
       VALUES ?`,
      [rows]
    );

    res.redirect('/store?success=1');
  } catch (err) {
    console.error(err);
    const [lgas] = await db.query(
      'SELECT * FROM lga WHERE state_id = 25 ORDER BY lga_name'
    ).catch(() => [[]]);
    res.render('storeResult', {
      lgas, parties: PARTIES, success: null,
      error: 'Failed to save: ' + err.message,
    });
  }
});

module.exports = router;
