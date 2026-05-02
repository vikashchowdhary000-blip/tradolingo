import { Router, type IRouter } from "express";
import healthRouter  from "./health";
import usersRouter   from "./users";
import answersRouter from "./answers";
import tradesRouter  from "./trades";
import mentorRouter  from "./mentor";
import newsRouter    from "./news";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(answersRouter);
router.use(tradesRouter);
router.use(mentorRouter);
router.use(newsRouter);

export default router;
