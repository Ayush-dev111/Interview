import express from "express";
import { allUsers, checkAuth, login, logout,signup} from "../controllers/auth.controllers.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/signup", signup);

router.post("/login", login);

router.post("/logout", logout);

router.get("/all-users", allUsers);

router.get('/check', protectRoute, checkAuth);

export default router;