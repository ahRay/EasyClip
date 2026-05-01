import { z } from 'zod';

export const ContentBlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), text: z.string() }),
  z.object({
    type: z.literal('code'),
    language: z.string(),
    code: z.string()
  }),
  z.object({ type: z.literal('image'), url: z.string().url() }),
  z.object({
    type: z.literal('list'),
    ordered: z.boolean(),
    items: z.array(z.string())
  }),
]);

export const MessageSchema = z.object({
  id: z.string(),
  role: z.enum(['user', 'assistant']),
  content: z.array(ContentBlockSchema),
});

export const ConversationSchema = z.object({
  id: z.string(),
  source: z.enum(['chatgpt', 'gemini']),
  shareUrl: z.string().url(),
  title: z.string(),
  messages: z.array(MessageSchema),
  parsedAt: z.string(),
});

export const ParseRequestSchema = z.object({
  url: z.string().url(),
});

export const ParseResponseSchema = ConversationSchema;

export const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  timestamp: z.string(),
});
