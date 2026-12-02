import { Router } from "express";
import { auth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/authorize.middleware.js";
import EventsController from "../controllers/events.controller.js";

const router = Router();

router.get(
    "/",
    auth,
    authorize("admin"),
    (req, res) => EventsController.getAll(req, res)
);

router.get("/:id", (req, res) => EventsController.getById(req, res));

router.post(
    "/",
    auth,
    authorize("organizer", "admin"),
    (req, res) => EventsController.create(req, res)
);

router.put(
    "/:id",
    auth,
    authorize("organizer", "admin"),
    (req, res) => EventsController.update(req, res)
);

router.delete(
    "/:id",
    auth,
    authorize("organizer", "admin"),
    (req, res) => EventsController.delete(req, res)
);

export default router;