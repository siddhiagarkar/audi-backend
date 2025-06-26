import { Router } from "express";
require("dotenv").config();
import { fetchAllCandidates, getCandidateProgress, getCandidateResponses, getPanelWiseStats, submitEvaluation, } from "../controllers/adminRoundOne.controller";

const router = Router();

// Routes are not yet protected
router.route("/candidate").get(fetchAllCandidates);
router.get("/responses/:userId", getCandidateResponses);
router.post("/evaluate", submitEvaluation);
router.get("/panel-stats", getPanelWiseStats);
router.get("/progress/:userId", getCandidateProgress);




getCandidateResponses

export default router;
