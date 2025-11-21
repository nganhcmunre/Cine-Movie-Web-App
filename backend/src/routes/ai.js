const express = require('express');
const { getAIRecommendations } = require('../controllers/aiController');

const router = express.Router();

router.post('/recommend', getAIRecommendations);

module.exports = router;

