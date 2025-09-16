const express = require('express');
const router = express.Router();
const ctl = require('../controllers/pollController');

router.post('/', ctl.createPoll);
router.get('/:id', ctl.getPoll);
router.post('/:id/vote', ctl.vote);
router.get('/:id/results', ctl.results);

module.exports = router;
