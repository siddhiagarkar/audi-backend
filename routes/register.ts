import express from "express";
import { Router } from "express";
import { handleNewUser } from "../controllers/registerController";

const router: Router = express.Router();

router.use("/", handleNewUser);

export default router;
