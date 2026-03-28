import { Router } from "express";
import { FollowUpStatus, FollowUpType, StageImpact } from "@prisma/client";
import { z } from "zod";

import {
  createCustomer,
  createFollowUp,
  getCustomerDetail,
  getCustomerFollowUps,
  listCustomers
} from "../services/customer-service";

const customerRouter = Router();

const createCustomerSchema = z.object({
  name: z.string().min(1),
  industry: z.string().optional().nullable(),
  contactName: z.string().optional().nullable(),
  contactPhone: z.string().optional().nullable(),
  contactEmail: z.string().email().optional().nullable(),
  address: z.string().optional().nullable(),
  ownerId: z.string().min(1),
  stage: z.string().optional().nullable()
});

const createFollowUpSchema = z.object({
  type: z.nativeEnum(FollowUpType),
  status: z.nativeEnum(FollowUpStatus),
  stageImpact: z.nativeEnum(StageImpact),
  followUpTime: z.string().datetime(),
  content: z.string().min(1),
  resultSummary: z.string().optional().nullable(),
  nextFollowUpTime: z.string().datetime().optional().nullable(),
  salespersonId: z.string().min(1)
});

customerRouter.get("/", async (_request, response, next) => {
  try {
    const customers = await listCustomers();
    response.json(customers);
  } catch (error) {
    next(error);
  }
});

customerRouter.post("/", async (request, response, next) => {
  try {
    const input = createCustomerSchema.parse(request.body);
    const created = await createCustomer(input);
    response.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

customerRouter.get("/:id", async (request, response, next) => {
  try {
    const customer = await getCustomerDetail(request.params.id);

    if (!customer) {
      response.status(404).json({
        message: "Customer not found"
      });
      return;
    }

    response.json(customer);
  } catch (error) {
    next(error);
  }
});

customerRouter.get("/:id/followups", async (request, response, next) => {
  try {
    const page = Number.parseInt(String(request.query.page ?? "1"), 10);
    const pageSize = Number.parseInt(String(request.query.pageSize ?? "10"), 10);
    const type = request.query.type as FollowUpType | undefined;
    const status = request.query.status as FollowUpStatus | undefined;
    const search = typeof request.query.search === "string" ? request.query.search : undefined;

    const timeline = await getCustomerFollowUps(request.params.id, {
      page: Number.isNaN(page) ? 1 : Math.max(1, page),
      pageSize: Number.isNaN(pageSize) ? 10 : Math.min(Math.max(1, pageSize), 50),
      type,
      status,
      search
    });

    response.json(timeline);
  } catch (error) {
    next(error);
  }
});

customerRouter.post("/:id/followups", async (request, response, next) => {
  try {
    const input = createFollowUpSchema.parse(request.body);
    const created = await createFollowUp(request.params.id, {
      ...input,
      followUpTime: new Date(input.followUpTime),
      nextFollowUpTime: input.nextFollowUpTime
        ? new Date(input.nextFollowUpTime)
        : null
    });

    response.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

export { customerRouter };
