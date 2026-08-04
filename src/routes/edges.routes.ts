import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler.js";
import type { GraphService } from "../services/graphService.js";

export function edgesRouter(service: GraphService): Router {
  const router = Router();

  router.get(
    "/",
    asyncHandler(async (req, res) => {
      res.json(service.listEdges(req.query));
    }),
  );

  router.post(
    "/",
    asyncHandler(async (req, res) => {
      res.status(201).json(service.createEdge(req.body));
    }),
  );

  router.get(
    "/:id",
    asyncHandler(async (req, res) => {
      res.json(service.getEdge(req.params.id!));
    }),
  );

  router.patch(
    "/:id",
    asyncHandler(async (req, res) => {
      res.json(service.updateEdge(req.params.id!, req.body));
    }),
  );

  router.delete(
    "/:id",
    asyncHandler(async (req, res) => {
      service.deleteEdge(req.params.id!);
      res.status(204).end();
    }),
  );

  return router;
}
