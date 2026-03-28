import { Router } from "express";

import { getAnalyticsOverview } from "../services/customer-service";

const analyticsRouter = Router();

analyticsRouter.get("/overview", async (_request, response, next) => {
  try {
    const overview = await getAnalyticsOverview();
    response.json(overview);
  } catch (error) {
    next(error);
  }
});

export { analyticsRouter };

