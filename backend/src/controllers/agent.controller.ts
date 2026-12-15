import { NextFunction, Request, Response } from "express";
import { runAgentChat } from "../agent/agent.js";
import type { AgentChatInput } from "../schemas/agent.schema.js";

export async function chatWithAgent(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { message, history } = req.body as AgentChatInput;
    const result = await runAgentChat({ message, history });
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
