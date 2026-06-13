const express = require('express');
const router = express.Router();
const db = require('../db');

// GET - show polling unit selector
router.get('/', async (req, res) => {
  try {
    // lga table uses `lga_id` (not uniqueid) as the FK, and state_id = 25 for Delta
    const [lgas] = await db.query(
      'SELECT * FROM lga WHERE state_id = 25 ORDER BY lga_name'
    );
    res.render('pollingUnit', {
      lgas,
      results: null,
      selected_unit: null,
      error: null,
    });
  } catch (err) {
    console.error(err);
    res.render('pollingUnit', {
      lgas: [],
      results: null,
      selected_unit: null,
      error: 'Database error: ' + err.message,
    });
  }
});

// AJAX - get wards by lga_id
// ward table: lga_id column links to lga.lga_id
router.get('/wards', async (req, res) => {
  try {
    const { lga_id } = req.query;
    const [wards] = await db.query(
      'SELECT * FROM ward WHERE lga_id = ? ORDER BY ward_name',
      [lga_id]
    );
    res.json(wards);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// AJAX - get polling units by ward uniqueid
// polling_unit.ward_id links to ward.ward_id (NOT ward.uniqueid)
// and polling_unit.lga_id links to lga.lga_id
router.get('/units', async (req, res) => {
  try {
    const { ward_uniqueid } = req.query;
    // First get the ward_id value from the ward's uniqueid
    const [wardRows] = await db.query(
      'SELECT ward_id, lga_id FROM ward WHERE uniqueid = ?',
      [ward_uniqueid]
    );
    if (!wardRows.length) return res.json([]);

    const { ward_id, lga_id } = wardRows[0];
    const [units] = await db.query(
      `SELECT * FROM polling_unit 
       WHERE ward_id = ? AND lga_id = ? AND polling_unit_name != ''
       ORDER BY polling_unit_name`,
      [ward_id, lga_id]
    );
    res.json(units);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET - fetch result for a specific polling unit
// announced_pu_results.polling_unit_uniqueid = polling_unit.uniqueid
router.get('/result', async (req, res) => {
  try {
    const { polling_unit_uniqueid } = req.query;
    const [lgas] = await db.query(
      'SELECT * FROM lga WHERE state_id = 25 ORDER BY lga_name'
    );

    if (!polling_unit_uniqueid) {
      return res.render('pollingUnit', {
        lgas, results: null, selected_unit: null,
        error: 'Please select a polling unit.',
      });
    }

    const [results] = await db.query(
      `SELECT apr.party_abbreviation, apr.party_score,
              pu.polling_unit_name, pu.polling_unit_description,
              w.ward_name, l.lga_name
       FROM announced_pu_results apr
       JOIN polling_unit pu ON pu.uniqueid = apr.polling_unit_uniqueid
       JOIN ward w ON w.ward_id = pu.ward_id AND w.lga_id = pu.lga_id
       JOIN lga l ON l.lga_id = pu.lga_id
       WHERE apr.polling_unit_uniqueid = ?
       ORDER BY apr.party_score DESC`,
      [polling_unit_uniqueid]
    );

    res.render('pollingUnit', {
      lgas,
      results,
      selected_unit: polling_unit_uniqueid,
      error: results.length === 0 ? 'No results found for this polling unit.' : null,
    });
  } catch (err) {
    console.error(err);
    res.render('pollingUnit', {
      lgas: [], results: null, selected_unit: null,
      error: 'Database error: ' + err.message,
    });
  }
});

module.exports = router;
