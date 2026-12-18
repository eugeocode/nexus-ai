import { createServerFn } from "@tanstack/react-start";
import { getRequestIP } from "@tanstack/react-start/server";

import { NEXUS_MODEL_ID, nexusChatInputSchema, type NexusStatusResult } from "./nexus-chat";

export const getNexusStatus = createServerFn({ method: "GET" }).handler(async (): Promise<NexusStatusResult> => {
  return {
    configured: Boolean(process.env["OPENROUTER_API_KEY"]?.trim()),
    model: NEXUS_MODEL_ID,
  };
});

export const askNexusQuestion = createServerFn({ method: "POST" })
  .inputValidator((data) => nexusChatInputSchema.parse(data))
  .handler(async ({ data }) => {
    const { generateNexusReply } = await import("./nexus-chat.server");
    return generateNexusReply(data, process.env["OPENROUTER_API_KEY"], getRequestIP() ?? "anonymous");
  });
