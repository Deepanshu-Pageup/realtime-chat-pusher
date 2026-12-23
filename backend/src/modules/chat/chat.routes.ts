import { Router } from "express";
import { authorize, createMessage, openRoom } from "./chat.controller";

const router = Router();

router.post("/rooms", openRoom);
router.post("/auth", authorize);
router.post("/messages", createMessage);

export default router;
