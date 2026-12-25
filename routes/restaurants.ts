import express from "express";
import type { Response, Request, NextFunction } from "express";
import { validate } from "../middlewares/validate.js";
import { restaurantSchema, type Restuarant } from "../schemas/restaurant.js";
import { initializeRedisClient } from "../utilis/client.js";
import { nanoid } from "nanoid";
import { restaurantKeyById } from "../utilis/keys.js";
import { successResponse } from "../utilis/responses.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.send("Hello!");
});
router.post(
  "/",
  validate(restaurantSchema),
  async (
    req: Request<unknown, unknown, Restuarant>,
    res: Response,
    next: NextFunction,
  ) => {
    const data = req.body;
    try {
      const client = await initializeRedisClient();
      const id = nanoid();
      const restaurantKey = restaurantKeyById(id);
      const hashedData = { id, name: data.name, location: data.location };

      const addedResult = await client.hSet(restaurantKey, hashedData);
      console.log(addedResult, "fileds");
      return successResponse(res, hashedData, "Added this to redis");
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/:restaurantId",
  async (req: Request<{ restaurantId: string }>, res, next) => {
    const { restaurantId } = req.params;
    try {
      const client = await initializeRedisClient();
      const restaurantKey = restaurantKeyById(restaurantId);
      const [viewCount, restaurantDetails] = await Promise.all([
        client.hIncrBy(restaurantKey, "viewCount", 1),
        client.hGetAll(restaurantKey),
      ]);
      return successResponse(res, restaurantDetails, `View Count ${viewCount}`);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
