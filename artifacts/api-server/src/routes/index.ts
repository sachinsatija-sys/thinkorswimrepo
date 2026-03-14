import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import schwabRouter from "./schwab.js";
import positionsRouter from "./positions.js";
import incomeRouter from "./income.js";

const router: IRouter = Router();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

router.use(healthRouter);
router.use(authRouter);
router.use("/schwab", requireAuth, schwabRouter);
router.use("/positions", requireAuth, positionsRouter);
router.use("/income", requireAuth, incomeRouter);

export default router;
