import express from "express";
import type { Response, Request, NextFunction } from "express";
import { validate } from "../middlewares/validate.js";
import { restaurantSchema, type Restuarant } from "../schemas/restaurant.js";
import { initializeRedisClient } from "../utilis/client.js";
import { nanoid } from "nanoid";
import {
  restaurantKeyById,
  reviewDetailsKeyByID,
  reviewKeyById,
} from "../utilis/keys.js";
import { errorResponse, successResponse } from "../utilis/responses.js";
import { reviewSchema, type Review } from "../schemas/reviews.js";
import { number } from "zod";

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

router.post(
  "/:restaurantId/reviews",
  validate(reviewSchema),
  async (req: Request<{ restaurantId: string }>, res, next) => {
    const { restaurantId } = req.params;
    const data = req.body as Review;
    try {
      const client = await initializeRedisClient();
      const reviewId = nanoid();
      const reviewKey = reviewKeyById(restaurantId);
      const reviewDetailsKey = reviewDetailsKeyByID(reviewId);
      const hashedData = {
        id: reviewId,
        review: data.review,
        rating: data.rating,
        timeStamp: Date.now(),
        restaurantId,
      };
      await Promise.all([
        client.lPush(reviewKey, reviewId),
        client.hSet(reviewDetailsKey, hashedData),
      ]);
      return successResponse(res, hashedData, `Added`);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  "/:restaurantId/reviews",
  async (req: Request<{ restaurantId: string }>, res, next) => {
    const { restaurantId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const start = (Number(page) - 1) * Number(limit);
    const end = start + Number(limit) - 1;

    try {
      const client = await initializeRedisClient();
      const reviewKey = reviewKeyById(restaurantId);
      const reviewIds = await client.lRange(reviewKey, start, end);
      const reviews = await Promise.all(
        reviewIds.map((id) => client.hGetAll(id)),
      );
      return successResponse(res, reviews, "hii");
    } catch (err) {
      next(err);
    }
  },
);

router.delete(
  "/:restaurantId/reviews/:reviewId",
  async (
    req: Request<{ restaurantId: string; reviewId: string }>,
    res,
    next,
  ) => {
    const { restaurantId, reviewId } = req.params;
    try {
      const client = await initializeRedisClient();
      const reivewKey = reviewKeyById(restaurantId);
      const reviewDetailsKey = reviewDetailsKeyByID(reviewId);

      const [removeResult, deleteResult] = await Promise.all([
        client.lRem(reivewKey, 0, reviewId),
        client.del(reviewDetailsKey),
      ]);
      if(removeResult===0 && deleteResult===0) {
        return errorResponse(res,4-4,"Review NOT Found");
      }
      return successResponse(res,reviewId,"Review Delete");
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
