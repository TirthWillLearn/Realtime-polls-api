const express = require('express');
const router = express.Router();
const ctl = require('../controllers/userController');

router.post('/', ctl.createUser);
router.get('/:id', ctl.getUser);

module.exports = router;
