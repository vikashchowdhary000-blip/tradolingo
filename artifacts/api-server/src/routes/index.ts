import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import answersRouter from "./answers";
import tradesRouter from "./trades";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(answersRouter);
router.use(tradesRouter);

export default router;
