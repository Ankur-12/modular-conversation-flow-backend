const express = require("express");
const router = express.Router();
const flowController = require("../controllers/flowController");

router.post("/start", flowController.startFlow);
router.post("/answer", flowController.answerQuestion);
router.get("/resume", flowController.resumeFlow);
router.post("/back", flowController.goBack);

module.exports = router;