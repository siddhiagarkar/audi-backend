import { Router } from "express";
require("dotenv").config();
import { fetchAllCandidates } from "../controllers/adminRoundOne.controller";

const router = Router();

router.route("/candidate").get(fetchAllCandidates);



export default router;
