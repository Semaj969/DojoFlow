import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  date,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Roles for user access control
export const userRoleEnum = pgEnum("user_role", ["owner", "admin", "instructor", "front_desk"]);

// User storage table for staff/admin users
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role").default("instructor"),
  tenantId: varchar("tenant_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tenants (martial arts schools)
export const tenants = pgTable("tenants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  slug: varchar("slug").unique().notNull(),
  status: varchar("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Tenant Settings
export const tenantSettings = pgTable("tenant_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull().unique(),
  schoolName: varchar("school_name"),
  logoUrl: text("logo_url"),
  address: text("address"),
  phone: varchar("phone"),
  email: varchar("email"),
  website: varchar("website"),
  timezone: varchar("timezone").default("America/New_York"),
  emailNotifications: boolean("email_notifications").default(true),
  smsNotifications: boolean("sms_notifications").default(false),
  reminderNotifications: boolean("reminder_notifications").default(true),
  promotionNotifications: boolean("promotion_notifications").default(true),
  currency: varchar("currency").default("USD"),
  taxRate: varchar("tax_rate"),
  invoicePrefix: varchar("invoice_prefix").default("INV"),
  requirePinForCheckIn: boolean("require_pin_for_check_in").default(true),
  allowBarcodeCheckIn: boolean("allow_barcode_check_in").default(true),
  sessionTimeout: integer("session_timeout").default(24),
  dataRetention: integer("data_retention").default(7),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Students
export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  email: varchar("email"),
  phone: varchar("phone"),
  dateOfBirth: date("date_of_birth"),
  pin: varchar("pin", { length: 4 }),
  barcode: varchar("barcode"),
  guardianId: varchar("guardian_id"),
  currentRankId: varchar("current_rank_id"),
  programId: varchar("program_id"),
  status: varchar("status").default("active"),
  emergencyContact: varchar("emergency_contact"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Guardians (for minors)
export const guardians = pgTable("guardians", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  email: varchar("email"),
  phone: varchar("phone"),
  relation: varchar("relation"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Programs (BJJ Kids, Adults, etc.)
export const programs = pgTable("programs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  ageMin: integer("age_min"),
  ageMax: integer("age_max"),
  color: varchar("color").default("#8B5CF6"),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Ranks within programs
export const ranks = pgTable("ranks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  programId: varchar("program_id").notNull(),
  name: varchar("name").notNull(),
  color: varchar("color").notNull(),
  order: integer("order").notNull(),
  requirements: jsonb("requirements"),
  timeRequirement: integer("time_requirement_months"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Student rank history
export const studentRanks = pgTable("student_ranks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  studentId: varchar("student_id").notNull(),
  rankId: varchar("rank_id").notNull(),
  awardedAt: timestamp("awarded_at").defaultNow(),
  awardedBy: varchar("awarded_by"),
  notes: text("notes"),
});

// Classes
export const classes = pgTable("classes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  programId: varchar("program_id").notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  instructorId: varchar("instructor_id"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  location: varchar("location"),
  capacity: integer("capacity"),
  recurring: boolean("recurring").default(false),
  recurringPattern: varchar("recurring_pattern"), // weekly, daily, etc.
  recurringDays: varchar("recurring_days").array(), // ["monday", "wednesday"]
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Class enrollments
export const enrollments = pgTable("enrollments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  classId: varchar("class_id").notNull(),
  studentId: varchar("student_id").notNull(),
  status: varchar("status").default("enrolled"), // enrolled, waitlist, canceled
  enrolledAt: timestamp("enrolled_at").defaultNow(),
});

// Attendance tracking
export const attendance = pgTable("attendance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  classId: varchar("class_id").notNull(),
  studentId: varchar("student_id").notNull(),
  checkInAt: timestamp("check_in_at").defaultNow(),
  method: varchar("method").default("kiosk"), // kiosk, staff, barcode
  notes: text("notes"),
});

// Membership plans
export const membershipPlans = pgTable("membership_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  priceCents: integer("price_cents").notNull(),
  interval: varchar("interval").default("month"), // month, year
  stripePriceId: varchar("stripe_price_id"),
  classLimit: integer("class_limit"), // null for unlimited
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Student memberships
export const memberships = pgTable("memberships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  studentId: varchar("student_id").notNull(),
  planId: varchar("plan_id").notNull(),
  status: varchar("status").default("active"), // active, canceled, past_due
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  stripeCustomerId: varchar("stripe_customer_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Invoices
export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  studentId: varchar("student_id").notNull(),
  membershipId: varchar("membership_id"),
  amountCents: integer("amount_cents").notNull(),
  status: varchar("status").default("pending"), // pending, paid, failed, canceled
  stripeInvoiceId: varchar("stripe_invoice_id"),
  dueDate: timestamp("due_date"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Events (seminars, tournaments, belt tests)
export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  type: varchar("type").notNull(), // seminar, belt_test, tournament
  title: varchar("title").notNull(),
  description: text("description"),
  startAt: timestamp("start_at").notNull(),
  endAt: timestamp("end_at").notNull(),
  location: varchar("location"),
  capacity: integer("capacity"),
  priceCents: integer("price_cents").default(0),
  programId: varchar("program_id"), // optional filter by program
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Event registrations
export const registrations = pgTable("registrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  eventId: varchar("event_id").notNull(),
  studentId: varchar("student_id").notNull(),
  status: varchar("status").default("registered"), // registered, waitlist, canceled
  paidAt: timestamp("paid_at"),
  registeredAt: timestamp("registered_at").defaultNow(),
});

// Media library
export const media = pgTable("media", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  type: varchar("type").notNull(), // video, document, image
  blobUrl: varchar("blob_url").notNull(),
  programId: varchar("program_id"), // optional filter
  rankId: varchar("rank_id"), // optional filter
  visibility: varchar("visibility").default("all"), // all, program, rank
  uploadedBy: varchar("uploaded_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Announcements
export const announcements = pgTable("announcements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  title: varchar("title").notNull(),
  body: text("body").notNull(),
  channels: varchar("channels").array().default(["email", "portal"]),
  targetAudience: varchar("target_audience").default("all"), // all, program, rank, individual
  targetProgramId: varchar("target_program_id"),
  targetRankId: varchar("target_rank_id"),
  publishedAt: timestamp("published_at"),
  sentCount: integer("sent_count").default(0),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Prospects (leads)
export const prospects = pgTable("prospects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").notNull(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  email: varchar("email"),
  phone: varchar("phone"),
  source: varchar("source"),
  stage: varchar("stage").default("new"), // new, contacted, scheduled, converted, lost
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const tenantRelations = relations(tenants, ({ many }) => ({
  users: many(users),
  students: many(students),
  programs: many(programs),
  classes: many(classes),
}));

export const userRelations = relations(users, ({ one }) => ({
  tenant: one(tenants, {
    fields: [users.tenantId],
    references: [tenants.id],
  }),
}));

export const studentRelations = relations(students, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [students.tenantId],
    references: [tenants.id],
  }),
  guardian: one(guardians, {
    fields: [students.guardianId],
    references: [guardians.id],
  }),
  program: one(programs, {
    fields: [students.programId],
    references: [programs.id],
  }),
  currentRank: one(ranks, {
    fields: [students.currentRankId],
    references: [ranks.id],
  }),
  ranks: many(studentRanks),
  enrollments: many(enrollments),
  attendance: many(attendance),
  memberships: many(memberships),
}));

export const programRelations = relations(programs, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [programs.tenantId],
    references: [tenants.id],
  }),
  ranks: many(ranks),
  classes: many(classes),
}));

export const rankRelations = relations(ranks, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [ranks.tenantId],
    references: [tenants.id],
  }),
  program: one(programs, {
    fields: [ranks.programId],
    references: [programs.id],
  }),
  studentRanks: many(studentRanks),
}));

export const classRelations = relations(classes, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [classes.tenantId],
    references: [tenants.id],
  }),
  program: one(programs, {
    fields: [classes.programId],
    references: [programs.id],
  }),
  instructor: one(users, {
    fields: [classes.instructorId],
    references: [users.id],
  }),
  enrollments: many(enrollments),
  attendance: many(attendance),
}));

// Insert schemas
export const insertTenantSchema = createInsertSchema(tenants);
export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertGuardianSchema = createInsertSchema(guardians).omit({
  id: true,
  createdAt: true,
});
export const insertProgramSchema = createInsertSchema(programs).omit({
  id: true,
  createdAt: true,
});
export const insertRankSchema = createInsertSchema(ranks).omit({
  id: true,
  createdAt: true,
});
export const insertClassSchema = createInsertSchema(classes).omit({
  id: true,
  createdAt: true,
});
export const insertEnrollmentSchema = createInsertSchema(enrollments).omit({
  id: true,
  enrolledAt: true,
});
export const insertAttendanceSchema = createInsertSchema(attendance).omit({
  id: true,
  checkInAt: true,
});
export const insertMembershipPlanSchema = createInsertSchema(membershipPlans).omit({
  id: true,
  createdAt: true,
});
export const insertMembershipSchema = createInsertSchema(memberships).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
});
export const insertRegistrationSchema = createInsertSchema(registrations).omit({
  id: true,
  registeredAt: true,
});
export const insertMediaSchema = createInsertSchema(media).omit({
  id: true,
  createdAt: true,
});
export const insertAnnouncementSchema = createInsertSchema(announcements).omit({
  id: true,
  createdAt: true,
});
export const insertTenantSettingsSchema = createInsertSchema(tenantSettings).omit({
  id: true,
  updatedAt: true,
});
export const insertStudentRankSchema = createInsertSchema(studentRanks).omit({
  id: true,
  awardedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Tenant = typeof tenants.$inferSelect;
export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Guardian = typeof guardians.$inferSelect;
export type InsertGuardian = z.infer<typeof insertGuardianSchema>;
export type Program = typeof programs.$inferSelect;
export type InsertProgram = z.infer<typeof insertProgramSchema>;
export type Rank = typeof ranks.$inferSelect;
export type InsertRank = z.infer<typeof insertRankSchema>;
export type StudentRank = typeof studentRanks.$inferSelect;
export type InsertStudentRank = z.infer<typeof insertStudentRankSchema>;
export type Class = typeof classes.$inferSelect;
export type InsertClass = z.infer<typeof insertClassSchema>;
export type Enrollment = typeof enrollments.$inferSelect;
export type InsertEnrollment = z.infer<typeof insertEnrollmentSchema>;
export type Attendance = typeof attendance.$inferSelect;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type MembershipPlan = typeof membershipPlans.$inferSelect;
export type InsertMembershipPlan = z.infer<typeof insertMembershipPlanSchema>;
export type Membership = typeof memberships.$inferSelect;
export type InsertMembership = z.infer<typeof insertMembershipSchema>;
export type Invoice = typeof invoices.$inferSelect;
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Registration = typeof registrations.$inferSelect;
export type InsertRegistration = z.infer<typeof insertRegistrationSchema>;
export type Media = typeof media.$inferSelect;
export type InsertMedia = z.infer<typeof insertMediaSchema>;
export type Announcement = typeof announcements.$inferSelect;
export type InsertAnnouncement = z.infer<typeof insertAnnouncementSchema>;
export type Prospect = typeof prospects.$inferSelect;
export type TenantSettings = typeof tenantSettings.$inferSelect;
export type InsertTenantSettings = z.infer<typeof insertTenantSettingsSchema>;
