import { z } from "zod";

export const propertiesSchema = z.record(z.string(), z.unknown());

export const createNodeSchema = z.object({
  label: z.string().trim().min(1, "label é obrigatório"),
  properties: propertiesSchema.optional(),
});

export const updateNodeSchema = z
  .object({
    label: z.string().trim().min(1, "label não pode ser vazio").optional(),
    properties: propertiesSchema.optional(),
  })
  .refine((data) => data.label !== undefined || data.properties !== undefined, {
    message: "informe ao menos um campo (label ou properties)",
  });

export const createEdgeSchema = z
  .object({
    source: z.string().min(1, "source é obrigatório"),
    target: z.string().min(1, "target é obrigatório"),
    label: z.string().trim().min(1).default("RELATES_TO"),
    properties: propertiesSchema.optional(),
  })
  .refine((data) => data.source !== data.target, {
    message: "source e target devem ser diferentes",
  });

export const updateEdgeSchema = z
  .object({
    label: z.string().trim().min(1, "label não pode ser vazio").optional(),
    properties: propertiesSchema.optional(),
  })
  .refine((data) => data.label !== undefined || data.properties !== undefined, {
    message: "informe ao menos um campo (label ou properties)",
  });

export const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});
