// src/routes/sync.routes.js
const express       = require('express')
const { handleSync }   = require('../controllers/sync.controller')
const { verifyToken }  = require('../middleware/auth')

const router = express.Router()

router.use(verifyToken)          // All sync routes require auth
router.post('/', handleSync)     // POST /api/v1/sync

module.exports = router
