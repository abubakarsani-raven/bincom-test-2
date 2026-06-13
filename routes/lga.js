const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
  try {
    const [lgas] = await db.query(
      'SELECT * FROM lga WHERE state_id = 25 ORDER BY lga_name'
    );
    let results = null;
    let announced = null;
    let selectedLga = null;
    let selectedLgaName = null;

    if (req.query.lga_id) {
      selectedLga = req.query.lga_id;

      // Get LGA name for display
      const [lgaRow] = await db.query(
        'SELECT lga_name FROM lga WHERE lga_id = ?', [selectedLga]
      );
      selectedLgaName = lgaRow[0]?.lga_name || '';

      // Q2: Sum from polling units — NOT announced_lga_results
      // polling_unit.lga_id = lga.lga_id
      // announced_pu_results.polling_unit_uniqueid = polling_unit.uniqueid
      [results] = await db.query(
        `SELECT apr.party_abbreviation, SUM(apr.party_score) AS total_score
         FROM announced_pu_results apr
         JOIN polling_unit pu ON pu.uniqueid = apr.polling_unit_uniqueid
         WHERE pu.lga_id = ?
         GROUP BY apr.party_abbreviation
         ORDER BY total_score DESC`,
        [selectedLga]
      );

      // announced_lga_results uses lga_name (stores lga_id as a string in lga_name col!)
      [announced] = await db.query(
        `SELECT party_abbreviation, party_score
         FROM announced_lga_results
         WHERE lga_name = ?
         ORDER BY party_score DESC`,
        [selectedLga]
      );
    }

    res.render('lga', {
      lgas, results, announced, selectedLga, selectedLgaName, error: null
    });
  } catch (err) {
    console.error(err);
    res.render('lga', {
      lgas: [], results: null, announced: null,
      selectedLga: null, selectedLgaName: null,
      error: 'Database error: ' + err.message,
    });
  }
});

module.exports = router;
