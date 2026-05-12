import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  fullName: text('full_name').notNull(),
  role: text('role', { enum: ['admin', 'compliance', 'sales'] }).notNull().default('sales'),
  avatarUrl: text('avatar_url'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`),
});

// ─── Categories (Industries) ────────────────────────────────────────────────
export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  icon: text('icon'),
  color: text('color'),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});

// ─── Policies ───────────────────────────────────────────────────────────────
export const policies = sqliteTable('policies', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  categoryId: integer('category_id').notNull().references(() => categories.id),
  title: text('title').notNull(),
  slug: text('slug').notNull(),
  content: text('content').notNull(),
  summary: text('summary'),
  severity: text('severity', { enum: ['critical', 'high', 'medium', 'low'] }).notNull().default('medium'),
  currentVersion: integer('current_version').notNull().default(1),
  isArchived: integer('is_archived', { mode: 'boolean' }).notNull().default(false),
  createdBy: integer('created_by').references(() => users.id),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`),
});

// ─── Policy Versions ────────────────────────────────────────────────────────
export const policyVersions = sqliteTable('policy_versions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  policyId: integer('policy_id').notNull().references(() => policies.id),
  version: integer('version').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  changeNotes: text('change_notes'),
  changedBy: integer('changed_by').references(() => users.id),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});

// ─── Policy Templates (Downloadable Documents) ─────────────────────────────
export const policyTemplates = sqliteTable('policy_templates', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  categoryId: integer('category_id').notNull().references(() => categories.id),
  policyId: integer('policy_id').references(() => policies.id),
  name: text('name').notNull(),
  description: text('description'),
  fileName: text('file_name').notNull(),
  filePath: text('file_path').notNull(),
  fileSize: integer('file_size'),
  mimeType: text('mime_type'),
  downloadCount: integer('download_count').notNull().default(0),
  uploadedBy: integer('uploaded_by').references(() => users.id),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});

// ─── Checklist Items ────────────────────────────────────────────────────────
export const checklistItems = sqliteTable('checklist_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  categoryId: integer('category_id').notNull().references(() => categories.id),
  title: text('title').notNull(),
  description: text('description'),
  isRequired: integer('is_required', { mode: 'boolean' }).notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});

// ─── Merchants ──────────────────────────────────────────────────────────────
export const merchants = sqliteTable('merchants', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  businessName: text('business_name').notNull(),
  contactName: text('contact_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  website: text('website'),
  categoryId: integer('category_id').notNull().references(() => categories.id),
  status: text('status', { enum: ['active', 'pending', 'suspended', 'terminated'] }).notNull().default('pending'),
  riskLevel: text('risk_level', { enum: ['low', 'medium', 'high', 'critical'] }).notNull().default('medium'),
  notes: text('notes'),
  assignedTo: integer('assigned_to').references(() => users.id),
  createdBy: integer('created_by').references(() => users.id),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`),
});

// ─── Merchant Policies (Junction with Approval Workflow) ────────────────────
export const merchantPolicies = sqliteTable('merchant_policies', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  merchantId: integer('merchant_id').notNull().references(() => merchants.id),
  policyId: integer('policy_id').notNull().references(() => policies.id),
  status: text('status', { enum: ['pending', 'approved', 'rejected', 'requires_update'] }).notNull().default('pending'),
  reviewNotes: text('review_notes'),
  reviewedBy: integer('reviewed_by').references(() => users.id),
  reviewedAt: text('reviewed_at'),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`),
});

// ─── Activity Log ───────────────────────────────────────────────────────────
export const activityLog = sqliteTable('activity_log', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => users.id),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: integer('entity_id'),
  details: text('details'),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});

// ─── Type Exports ───────────────────────────────────────────────────────────
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type Policy = typeof policies.$inferSelect;
export type PolicyVersion = typeof policyVersions.$inferSelect;
export type PolicyTemplate = typeof policyTemplates.$inferSelect;
export type ChecklistItem = typeof checklistItems.$inferSelect;
export type Merchant = typeof merchants.$inferSelect;
export type NewMerchant = typeof merchants.$inferInsert;
export type MerchantPolicy = typeof merchantPolicies.$inferSelect;
export type ActivityLogEntry = typeof activityLog.$inferSelect;
