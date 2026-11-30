import { z } from 'zod';

const text = (max: number) => z.string().trim().max(max);

export const qualifySubmissionSchema = z.object({
  firstName: text(60).min(1, 'First name is required.'),
  lastName: text(60).min(1, 'Last name is required.'),
  email: text(180).toLowerCase().pipe(z.string().email('Please provide a valid email address.')),
  phone: text(40).min(7, 'Phone is required.'),
  state: text(2).optional().default('NA'),
  consentToContact: z.literal(true, { error: 'Consent is required before submitting.' }),
  agentSlug: text(120).optional(),
  // Honeypot: real users leave this empty.
  website: z.string().max(0).optional(),
  answers: z
    .array(
      z.object({
        questionId: z.number().int().positive(),
        optionIds: z.array(z.number().int().positive()).max(20),
      }),
    )
    .max(50),
});

export type QualifySubmission = z.infer<typeof qualifySubmissionSchema>;

export const followUpSchema = z.object({
  note: text(500).optional(),
  nextFollowUpAt: z.coerce.date().nullable().optional(),
  markContacted: z.boolean().optional(),
});

export const leadUpdateSchema = z.object({
  status: z.enum(['New', 'Contacted', 'Qualified', 'Closed']).optional(),
  nextFollowUpAt: z.coerce.date().nullable().optional(),
});

export const meetingActionSchema = z.object({
  action: z.enum(['offer', 'mark-booked', 'accept', 'decline', 'complete']),
  meetingAt: z.coerce.date().optional(),
  notes: text(500).optional(),
});

export const questionSchema = z.object({
  key: text(60).regex(/^[a-z0-9_]+$/, 'Key must be lowercase letters, numbers or underscores.'),
  text: text(255).min(1),
  type: z.enum(['single', 'multi']).default('single'),
  weight: z.number().int().min(0).max(10).default(1),
  required: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
  active: z.boolean().default(true),
  options: z
    .array(
      z.object({
        id: z.number().int().positive().optional(),
        label: text(160).min(1),
        points: z.number().int().min(0).max(100),
        sortOrder: z.number().int().default(0),
        active: z.boolean().default(true),
      }),
    )
    .min(2)
    .max(20),
});

export const settingsSchema = z
  .object({
    hotThreshold: z.number().int().min(1).max(100),
    warmThreshold: z.number().int().min(0).max(99),
  })
  .refine((value) => value.warmThreshold < value.hotThreshold, {
    message: 'Warm threshold must be lower than hot threshold.',
  });
