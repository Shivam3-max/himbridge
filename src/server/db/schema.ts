import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  check,
  date,
  datetime,
  decimal,
  index,
  int,
  mysqlTable,
  primaryKey,
  text,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/mysql-core';

// MySQL / MariaDB notes:
// - Short strings that are keys, indexed, unique or enum-like are VARCHAR (MySQL cannot index TEXT without a length).
// - Long free text is TEXT. MySQL < 8.0.13 cannot give TEXT a database default, so those defaults are applied
//   by Drizzle on insert (`longText`), which every write in this app goes through.
// - All timestamps are UTC (the connection runs with time_zone '+00:00').
const now = sql`CURRENT_TIMESTAMP(3)`;
const ts = (name: string) => datetime(name, { mode: 'date', fsp: 3 });
const createdAt = () => ts('created_at').default(now).notNull();
const updatedAt = () =>
  ts('updated_at')
    .default(now)
    .notNull()
    .$onUpdate(() => new Date());
/** Money in USD, two decimals, read back as a JS number. */
const money = (name: string) => decimal(name, { precision: 14, scale: 2, mode: 'number' });
/** Auto-increment integer primary key (INT, so foreign keys declared with `int()` match it exactly). */
const serial = (name: string) => int(name).autoincrement();
/** Better Auth / user ids (random strings). */
const idText = (name: string) => varchar(name, { length: 64 });
/** Long free text with an app-side default (see note above). */
const longText = (name: string) =>
  text(name)
    .notNull()
    .$default(() => '');

// ─────────────────────────────────────────────────────────────
// Identity — tables used by Better Auth (src/server/auth/auth.ts).
// Field names must match what Better Auth expects.
// ─────────────────────────────────────────────────────────────

export const user = mysqlTable(
  'user',
  {
    id: idText('id').primaryKey(),
    name: varchar('name', { length: 191 }).notNull(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    emailVerified: boolean('email_verified').notNull().default(false),
    image: text('image'),
    role: varchar('role', { length: 16, enum: ['admin', 'buyer', 'vendor', 'logistics'] })
      .notNull()
      .default('buyer'),
    company: varchar('company', { length: 191 }).notNull().default(''),
    country: varchar('country', { length: 80 }).notNull().default(''),
    phone: varchar('phone', { length: 40 }).notNull().default(''),
    /** Buyers only: brand / designer / importer (see src/domain/sourcing.ts). Empty for other roles. */
    buyerType: varchar('buyer_type', { length: 32 }).notNull().default(''),
    /** Buyers of type "other": what they want to source, in their own words. */
    buyerNote: longText('buyer_note'),
    /** "active" accounts can sign in; "disabled" accounts are blocked. */
    status: varchar('status', { length: 32, enum: ['active', 'disabled'] })
      .notNull()
      .default('active'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('user_role_idx').on(t.role)],
);

export const session = mysqlTable(
  'session',
  {
    id: idText('id').primaryKey(),
    expiresAt: ts('expires_at').notNull(),
    token: varchar('token', { length: 255 }).notNull().unique(),
    ipAddress: varchar('ip_address', { length: 64 }),
    userAgent: text('user_agent'),
    userId: idText('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('session_user_idx').on(t.userId)],
);

export const account = mysqlTable(
  'account',
  {
    id: idText('id').primaryKey(),
    accountId: varchar('account_id', { length: 255 }).notNull(),
    providerId: varchar('provider_id', { length: 64 }).notNull(),
    userId: idText('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: ts('access_token_expires_at'),
    refreshTokenExpiresAt: ts('refresh_token_expires_at'),
    scope: text('scope'),
    password: text('password'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('account_user_idx').on(t.userId)],
);

export const verification = mysqlTable(
  'verification',
  {
    id: idText('id').primaryKey(),
    identifier: varchar('identifier', { length: 255 }).notNull(),
    value: text('value').notNull(),
    expiresAt: ts('expires_at').notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('verification_identifier_idx').on(t.identifier)],
);

// ─────────────────────────────────────────────────────────────
// Trade domain
// ─────────────────────────────────────────────────────────────

export const vendorProfile = mysqlTable(
  'vendor_profile',
  {
    userId: idText('user_id')
      .primaryKey()
      .references(() => user.id, { onDelete: 'cascade' }),
    cluster: varchar('cluster', { length: 120 }).notNull().default(''),
    niche: varchar('niche', { length: 64 }).notNull(),
    certifications: varchar('certifications', { length: 300 }).notNull().default(''),
    capacity: varchar('capacity', { length: 120 }).notNull().default(''),
    years: int('years').notNull().default(0),
    about: longText('about'),
    verification: varchar('verification', { length: 16, enum: ['pending', 'verified', 'suspended'] })
      .notNull()
      .default('pending'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('vendor_verification_idx').on(t.verification)],
);

export const product = mysqlTable(
  'product',
  {
    id: serial('id').primaryKey(),
    vendorId: idText('vendor_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    niche: varchar('niche', { length: 64 }).notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    description: longText('description'),
    hsCode: varchar('hs_code', { length: 20 }).notNull().default(''),
    moq: int('moq').notNull(),
    unit: varchar('unit', { length: 16 }).notNull().default('pcs'),
    priceMin: money('price_min').notNull(),
    priceMax: money('price_max').notNull(),
    leadDays: int('lead_days').notNull(),
    material: varchar('material', { length: 120 }).notNull().default(''),
    status: varchar('status', { length: 32, enum: ['active', 'hidden'] })
      .notNull()
      .default('active'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('product_vendor_idx').on(t.vendorId),
    index('product_niche_idx').on(t.niche),
    check('product_price_range', sql.raw('`price_max` >= `price_min`')),
  ],
);

export const rfq = mysqlTable(
  'rfq',
  {
    id: serial('id').primaryKey(),
    buyerId: idText('buyer_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    niche: varchar('niche', { length: 64 }).notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    details: longText('details'),
    quantity: int('quantity').notNull(),
    unit: varchar('unit', { length: 16 }).notNull().default('pcs'),
    destination: varchar('destination', { length: 160 }).notNull(),
    targetPrice: money('target_price'),
    incoterm: varchar('incoterm', { length: 8 }).notNull().default('FOB'),
    deliverBy: date('deliver_by', { mode: 'string' }),
    samplesNeeded: boolean('samples_needed').notNull().default(false),
    status: varchar('status', { length: 32, enum: ['open', 'awarded', 'closed'] })
      .notNull()
      .default('open'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('rfq_buyer_idx').on(t.buyerId), index('rfq_status_idx').on(t.status)],
);

export const quote = mysqlTable(
  'quote',
  {
    id: serial('id').primaryKey(),
    rfqId: int('rfq_id')
      .notNull()
      .references(() => rfq.id, { onDelete: 'cascade' }),
    vendorId: idText('vendor_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    unitPrice: money('unit_price').notNull(),
    leadDays: int('lead_days').notNull(),
    note: longText('note'),
    status: varchar('status', { length: 32, enum: ['submitted', 'accepted', 'rejected'] })
      .notNull()
      .default('submitted'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex('quote_rfq_vendor_uq').on(t.rfqId, t.vendorId)],
);

export const order = mysqlTable(
  'trade_order',
  {
    id: serial('id').primaryKey(),
    code: varchar('code', { length: 32 }).unique(),
    rfqId: int('rfq_id').references(() => rfq.id, { onDelete: 'set null' }),
    quoteId: int('quote_id').references(() => quote.id, { onDelete: 'set null' }),
    sourcingId: int('sourcing_id').references(() => sourcingRequest.id, { onDelete: 'set null' }),
    buyerId: idText('buyer_id')
      .notNull()
      .references(() => user.id),
    vendorId: idText('vendor_id')
      .notNull()
      .references(() => user.id),
    logisticsId: idText('logistics_id').references(() => user.id),
    title: varchar('title', { length: 255 }).notNull(),
    quantity: int('quantity').notNull(),
    unit: varchar('unit', { length: 16 }).notNull().default('pcs'),
    unitPrice: money('unit_price').notNull(),
    total: money('total').notNull(),
    destination: varchar('destination', { length: 160 }).notNull().default(''),
    incoterm: varchar('incoterm', { length: 8 }).notNull().default('FOB'),
    mode: varchar('mode', { length: 80 }).notNull().default(''),
    originPort: varchar('origin_port', { length: 80 }).notNull().default(''),
    destPort: varchar('dest_port', { length: 80 }).notNull().default(''),
    status: varchar('status', { length: 32, enum: ['confirmed', 'in_production', 'qc_passed', 'shipped', 'customs', 'delivered'] })
      .notNull()
      .default('confirmed'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('order_buyer_idx').on(t.buyerId), index('order_vendor_idx').on(t.vendorId), index('order_logistics_idx').on(t.logisticsId)],
);

export const milestone = mysqlTable(
  'milestone',
  {
    id: serial('id').primaryKey(),
    orderId: int('order_id')
      .notNull()
      .references(() => order.id, { onDelete: 'cascade' }),
    status: varchar('status', { length: 32 }).notNull(),
    note: longText('note'),
    byUserId: idText('by_user_id').references(() => user.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
  },
  (t) => [index('milestone_order_idx').on(t.orderId)],
);

export const payment = mysqlTable(
  'payment',
  {
    id: serial('id').primaryKey(),
    orderId: int('order_id')
      .notNull()
      .references(() => order.id, { onDelete: 'cascade' }),
    stage: varchar('stage', { length: 16, enum: ['advance', 'balance'] }).notNull(),
    pct: int('pct').notNull(),
    amount: money('amount').notNull(),
    status: varchar('status', { length: 32, enum: ['due', 'submitted', 'received'] })
      .notNull()
      .default('due'),
    reference: varchar('reference', { length: 120 }).notNull().default(''),
    confirmedById: idText('confirmed_by_id').references(() => user.id, { onDelete: 'set null' }),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex('payment_order_stage_uq').on(t.orderId, t.stage)],
);

export const notice = mysqlTable('notice', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  body: longText('body'),
  tag: varchar('tag', { length: 30 }).notNull().default('Notice'),
  createdAt: createdAt(),
});

/** Uploaded files. The bytes live in the storage driver (local disk or S3) under `storageKey`. */
export const file = mysqlTable(
  'file',
  {
    id: serial('id').primaryKey(),
    ownerId: idText('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    kind: varchar('kind', { length: 16, enum: ['kyc', 'product', 'qc', 'shipping', 'rfq', 'sourcing'] }).notNull(),
    refId: int('ref_id'),
    label: varchar('label', { length: 80 }).notNull().default(''),
    name: varchar('name', { length: 191 }).notNull(),
    mime: varchar('mime', { length: 128 }).notNull(),
    size: int('size').notNull(),
    storageKey: varchar('storage_key', { length: 255 }).notNull().unique(),
    createdAt: createdAt(),
  },
  (t) => [index('file_kind_ref_idx').on(t.kind, t.refId), index('file_owner_idx').on(t.ownerId)],
);

/** Every email the portal sends is recorded here (Admin → Email outbox), whether or not SMTP is configured. */
export const emailOutbox = mysqlTable('email_outbox', {
  id: serial('id').primaryKey(),
  toEmail: varchar('to_email', { length: 255 }).notNull(),
  subject: varchar('subject', { length: 255 }).notNull(),
  body: text('body').notNull(),
  status: varchar('status', { length: 32, enum: ['logged', 'sent', 'failed'] })
    .notNull()
    .default('logged'),
  error: text('error'),
  createdAt: createdAt(),
});

// ─────────────────────────────────────────────────────────────
// Sourcing desk (small brands, designers, importers) — see src/domain/sourcing.ts
// ─────────────────────────────────────────────────────────────

export const sourcingRequest = mysqlTable(
  'sourcing_request',
  {
    id: serial('id').primaryKey(),
    code: varchar('code', { length: 32 }).unique(),
    buyerId: idText('buyer_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    kind: varchar('kind', { length: 16, enum: ['source', 'manufacture', 'project'] }).notNull(),
    niche: varchar('niche', { length: 64 }).notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    brief: longText('brief'),
    storeUrl: varchar('store_url', { length: 500 }).notNull().default(''),
    destination: varchar('destination', { length: 160 }).notNull(),
    deliverBy: date('deliver_by', { mode: 'string' }),
    shipping: varchar('shipping', { length: 32 }).notNull().default('advise'),
    terms: varchar('terms', { length: 16 }).notNull().default('DDP'),
    reorder: varchar('reorder', { length: 32 }).notNull().default('one_off'),
    samplesNeeded: boolean('samples_needed').notNull().default(true),
    privateLabel: boolean('private_label').notNull().default(false),
    customPackaging: boolean('custom_packaging').notNull().default(false),
    stage: varchar('stage', { length: 16, enum: ['submitted', 'matching', 'offers', 'sampling', 'ordered', 'closed'] })
      .notNull()
      .default('submitted'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('sourcing_buyer_idx').on(t.buyerId), index('sourcing_stage_idx').on(t.stage)],
);

export const sourcingItem = mysqlTable(
  'sourcing_item',
  {
    id: serial('id').primaryKey(),
    requestId: int('request_id')
      .notNull()
      .references(() => sourcingRequest.id, { onDelete: 'cascade' }),
    position: int('position').notNull().default(0),
    name: varchar('name', { length: 191 }).notNull(),
    spec: longText('spec'),
    referenceUrl: varchar('reference_url', { length: 500 }).notNull().default(''),
    quantity: int('quantity').notNull(),
    unit: varchar('unit', { length: 16 }).notNull().default('pcs'),
    currentPrice: money('current_price'),
    targetPrice: money('target_price'),
    retailPrice: money('retail_price'),
  },
  (t) => [index('sourcing_item_req_idx').on(t.requestId)],
);

export const sourcingOffer = mysqlTable(
  'sourcing_offer',
  {
    id: serial('id').primaryKey(),
    requestId: int('request_id')
      .notNull()
      .references(() => sourcingRequest.id, { onDelete: 'cascade' }),
    vendorId: idText('vendor_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    moq: int('moq').notNull(),
    leadDays: int('lead_days').notNull(),
    samplePrice: money('sample_price'),
    sampleDays: int('sample_days'),
    note: longText('note'),
    status: varchar('status', { length: 32, enum: ['submitted', 'sample_requested', 'accepted', 'declined'] })
      .notNull()
      .default('submitted'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex('sourcing_offer_req_vendor_uq').on(t.requestId, t.vendorId)],
);

export const sourcingOfferLine = mysqlTable(
  'sourcing_offer_line',
  {
    offerId: int('offer_id')
      .notNull()
      .references(() => sourcingOffer.id, { onDelete: 'cascade' }),
    itemId: int('item_id')
      .notNull()
      .references(() => sourcingItem.id, { onDelete: 'cascade' }),
    unitPrice: money('unit_price').notNull(),
  },
  (t) => [primaryKey({ columns: [t.offerId, t.itemId] })],
);

/** Conversation between the buyer and the Himbridge sourcing desk on one request. */
export const sourcingMessage = mysqlTable(
  'sourcing_message',
  {
    id: serial('id').primaryKey(),
    requestId: int('request_id')
      .notNull()
      .references(() => sourcingRequest.id, { onDelete: 'cascade' }),
    authorId: idText('author_id').references(() => user.id, { onDelete: 'set null' }),
    body: text('body').notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('sourcing_message_req_idx').on(t.requestId)],
);

// ─────────────────────────────────────────────────────────────
// Export readiness & services — see src/domain/export-readiness.ts
// ─────────────────────────────────────────────────────────────

export const vendorCompliance = mysqlTable(
  'vendor_compliance',
  {
    vendorId: idText('vendor_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    itemKey: varchar('item_key', { length: 64 }).notNull(),
    status: varchar('status', { length: 32, enum: ['missing', 'in_progress', 'done', 'na'] })
      .notNull()
      .default('missing'),
    reference: varchar('reference', { length: 120 }).notNull().default(''),
    expiresOn: date('expires_on', { mode: 'string' }),
    updatedAt: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.vendorId, t.itemKey] })],
);

export const serviceRequest = mysqlTable(
  'service_request',
  {
    id: serial('id').primaryKey(),
    userId: idText('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    service: varchar('service', { length: 64 }).notNull(),
    note: longText('note'),
    status: varchar('status', { length: 32, enum: ['new', 'in_progress', 'done', 'cancelled'] })
      .notNull()
      .default('new'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('service_request_user_idx').on(t.userId), index('service_request_status_idx').on(t.status)],
);

// ─────────────────────────────────────────────────────────────
// Relations (for typed relational queries)
// ─────────────────────────────────────────────────────────────

export const userRelations = relations(user, ({ one }) => ({
  vendorProfile: one(vendorProfile, { fields: [user.id], references: [vendorProfile.userId] }),
}));
export const vendorProfileRelations = relations(vendorProfile, ({ one }) => ({
  user: one(user, { fields: [vendorProfile.userId], references: [user.id] }),
}));
export const orderRelations = relations(order, ({ many }) => ({
  milestones: many(milestone),
  payments: many(payment),
}));
export const milestoneRelations = relations(milestone, ({ one }) => ({
  order: one(order, { fields: [milestone.orderId], references: [order.id] }),
}));
export const paymentRelations = relations(payment, ({ one }) => ({
  order: one(order, { fields: [payment.orderId], references: [order.id] }),
}));
