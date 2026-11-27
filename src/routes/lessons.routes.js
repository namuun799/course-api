import { Router } from "express";
import * as l from "../controllers/lessons.controller.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.patch("/:id", validate("lesson"), l.update);
router.delete("/:id", l.remove);

export default router;
