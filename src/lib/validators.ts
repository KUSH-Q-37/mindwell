import { z } from "zod";

export const otpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Enter the 6-digit verification code sent to your email");

export const otpPurposeSchema = z.enum(["register", "reset-password"]);

export const sendOtpSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  purpose: otpPurposeSchema.default("register"),
  username: z.string().trim().min(3).max(40).optional(),
  firstName: z.string().trim().max(60).optional(),
});

export const registerSchema = z.object({
  username: z.string().trim().min(3, "Username must be at least 3 characters").max(40),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
  firstName: z.string().trim().min(1, "First name is required").max(60),
  lastName: z.string().trim().min(1, "Last name is required").max(60),
  otp: otpCodeSchema,
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  otp: otpCodeSchema,
  newPassword: z.string().min(6, "New password must be at least 6 characters").max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const profileUpdateSchema = z.object({
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  username: z.string().trim().min(3).max(40),
  email: z.string().trim().email().toLowerCase(),
  bio: z.string().trim().max(500).optional().default(""),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters").max(128),
});

export const moodFactorSchema = z.object({
  factor: z.string().trim().min(1).max(100),
  impact: z.coerce.number().int().min(1).max(5).default(3),
});

export const moodCreateSchema = z.object({
  mood: z.coerce.number().int().min(1).max(10),
  energy: z.coerce.number().int().min(1).max(10).default(5),
  anxiety: z.coerce.number().int().min(0).max(10).default(0),
  sleepHours: z.coerce.number().min(0).max(24).default(7),
  physicalActivity: z.coerce.number().int().min(0).max(1440).default(0),
  socialInteraction: z.coerce.number().min(0).max(24).default(0),
  screenTimeHours: z.coerce.number().min(0).max(24).default(4),
  activities: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
  factors: z.array(moodFactorSchema).max(20).default([]),
  notes: z.string().trim().max(4000).default(""),
  date: z.string().datetime().optional(),
});

export const moodUpdateSchema = moodCreateSchema.partial();

export const journalCreateSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  content: z.string().trim().min(1, "Content is required").max(20000),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  mood: z.coerce.number().int().min(1).max(10).nullable().optional(),
  isPrivate: z.boolean().default(true),
  saveAnalysis: z.boolean().optional().default(true),
});

export const journalUpdateSchema = journalCreateSchema.partial();

export const GOAL_CATEGORIES = [
  "Mental",
  "Physical",
  "Social",
  "Career",
  "Personal",
  "Other",
] as const;

export const goalStepInputSchema = z.object({
  id: z.string().uuid().optional(),
  description: z.string().trim().min(1).max(300),
  isCompleted: z.boolean().default(false),
});

export const goalCreateSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().trim().min(1, "Description is required").max(3000),
  category: z.enum(GOAL_CATEGORIES),
  steps: z.array(goalStepInputSchema).min(1, "Add at least one step").max(30),
  targetDate: z.string().nullable().optional(),
});

export const goalUpdateSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().min(1).max(3000).optional(),
  category: z.enum(GOAL_CATEGORIES).optional(),
  steps: z.array(goalStepInputSchema).min(1).max(30).optional(),
  targetDate: z.string().nullable().optional(),
  isCompleted: z.boolean().optional(),
});

export const goalStepToggleSchema = z.object({
  stepId: z.string().uuid(),
  isCompleted: z.boolean(),
});

export const postCreateSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  content: z.string().trim().min(1, "Content is required").max(10000),
  tags: z.array(z.string().trim().min(1).max(40)).max(15).default([]),
});

export const postUpdateSchema = postCreateSchema.partial();

export const commentCreateSchema = z.object({
  text: z.string().trim().min(1, "Comment cannot be empty").max(2000),
});

export const moderationActionSchema = z.object({
  isApproved: z.boolean(),
});

export const RESOURCE_CATEGORIES = [
  "Therapist",
  "Counselor",
  "Support Group",
  "Hotline",
  "Online Platform",
  "Other",
] as const;

const optionalTrimmedString = (maxLen: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z.string().trim().max(maxLen).nullable().optional()
  );

const optionalEmail = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? null : v),
  z.string().trim().email("Enter a valid email address").nullable().optional()
);

const optionalUrl = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? null : v),
  z.string().trim().url("Enter a valid website URL (https://...)").nullable().optional()
);

export const resourceCreateSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(4000),
  category: z.enum(RESOURCE_CATEGORIES),
  contactPhone: optionalTrimmedString(100),
  contactEmail: optionalEmail,
  contactWebsite: optionalUrl,
  contactAddress: optionalTrimmedString(300),
  isVerified: z.boolean().optional(),
});

export const EXERCISE_CATEGORIES = [
  "Meditation",
  "Breathing",
  "Physical",
  "Cognitive",
  "Mindfulness",
  "Other",
] as const;

export const exerciseCreateSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().trim().min(1, "Description is required").max(4000),
  category: z.enum(EXERCISE_CATEGORIES),
  duration: z.coerce.number().int().min(1).max(240),
  steps: z.array(z.string().trim().min(1)).min(1, "Add at least one step"),
  benefits: z.array(z.string().trim().min(1)).default([]),
});

export const exerciseUpdateSchema = exerciseCreateSchema.partial();

export const aiChatTurnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  text: z.string().trim().min(1).max(2000),
});

export const aiChatSchema = z.object({
  message: z.string().trim().min(1, "Message cannot be empty").max(2000),
  history: z.array(aiChatTurnSchema).max(12).optional().default([]),
});

export const exerciseCompleteSchema = z.object({
  durationMinutes: z.coerce.number().int().min(1).max(240).optional(),
});
