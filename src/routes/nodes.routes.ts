import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import type { GraphService } from "../services/graphService.js";

export function nodesRouter(service: GraphService): Router {
  const router = Router();

  router.get(
    "/",
    asyncHandler(async (req, res) => {
      res.json(service.listNodes(req.query));
    }),
  );

  router.post(
    "/",
    asyncHandler(async (req, res) => {
      res.status(201).json(service.createNode(req.body));
    }),
  );

  router.get(
    "/:id/neighbors",
    asyncHandler(async (req, res) => {
      res.json(service.getNeighbors(req.params.id!));
    }),
  );

  router.get(
    "/:id",
    asyncHandler(async (req, res) => {
      res.json(service.getNodeDetails(req.params.id!));
    }),
  );

  router.patch(
    "/:id",
    asyncHandler(async (req, res) => {
      res.json(service.updateNode(req.params.id!, req.body));
    }),
  );

  router.delete(
    "/:id",
    asyncHandler(async (req, res) => {
      service.deleteNode(req.params.id!);
      res.status(204).end();
    }),
  );

  return router;
}
