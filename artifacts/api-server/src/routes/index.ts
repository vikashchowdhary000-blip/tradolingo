import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import answersRouter from "./answers";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(answersRouter);

export default router;
