-- Himbridge Global Trade Portal — MySQL / MariaDB schema.
-- The server runs this automatically on start (every statement is IF NOT EXISTS), so importing it by hand in
-- phpMyAdmin is optional. All timestamps are stored in UTC.

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  role VARCHAR(16) NOT NULL CHECK (role IN ('admin','buyer','vendor','logistics')),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  pass_hash VARCHAR(255) NOT NULL,
  company VARCHAR(160),
  country VARCHAR(80),
  phone VARCHAR(40),
  status VARCHAR(16) NOT NULL DEFAULT 'active',
  email_verified TINYINT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS vendors (
  user_id INT UNSIGNED PRIMARY KEY,
  origin CHAR(2) NOT NULL CHECK (origin IN ('IN','CN')),
  cluster VARCHAR(120),
  niche VARCHAR(40),
  certifications VARCHAR(300),
  capacity VARCHAR(120),
  years INT,
  about TEXT,
  verified VARCHAR(16) NOT NULL DEFAULT 'pending' CHECK (verified IN ('pending','verified','suspended')),
  CONSTRAINT fk_vendors_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  vendor_id INT UNSIGNED NOT NULL,
  niche VARCHAR(40) NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  hs_code VARCHAR(20),
  moq INT NOT NULL DEFAULT 1,
  unit VARCHAR(20) NOT NULL DEFAULT 'pcs',
  price_min DOUBLE,
  price_max DOUBLE,
  lead_days INT,
  material VARCHAR(120),
  status VARCHAR(16) NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_products_niche (niche),
  CONSTRAINT fk_products_vendor FOREIGN KEY (vendor_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rfqs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  buyer_id INT UNSIGNED NOT NULL,
  niche VARCHAR(40) NOT NULL,
  title VARCHAR(200) NOT NULL,
  details TEXT,
  quantity INT NOT NULL,
  unit VARCHAR(20) NOT NULL DEFAULT 'pcs',
  destination VARCHAR(120) NOT NULL,
  target_price DOUBLE,
  origin_pref VARCHAR(3) NOT NULL DEFAULT 'ANY',
  status VARCHAR(16) NOT NULL DEFAULT 'open',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rfqs_buyer FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quotes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  rfq_id INT UNSIGNED NOT NULL,
  vendor_id INT UNSIGNED NOT NULL,
  unit_price DOUBLE NOT NULL,
  lead_days INT NOT NULL,
  note TEXT,
  status VARCHAR(16) NOT NULL DEFAULT 'submitted',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_quotes_rfq_vendor (rfq_id, vendor_id),
  CONSTRAINT fk_quotes_rfq FOREIGN KEY (rfq_id) REFERENCES rfqs(id) ON DELETE CASCADE,
  CONSTRAINT fk_quotes_vendor FOREIGN KEY (vendor_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(32) UNIQUE,
  rfq_id INT UNSIGNED,
  quote_id INT UNSIGNED,
  buyer_id INT UNSIGNED NOT NULL,
  vendor_id INT UNSIGNED NOT NULL,
  logistics_id INT UNSIGNED,
  title VARCHAR(200) NOT NULL,
  quantity INT NOT NULL,
  unit VARCHAR(20),
  unit_price DOUBLE NOT NULL,
  total DOUBLE NOT NULL,
  destination VARCHAR(120),
  incoterm VARCHAR(8) DEFAULT 'FOB',
  mode VARCHAR(80),
  origin_port VARCHAR(80),
  dest_port VARCHAR(80),
  status VARCHAR(20) NOT NULL DEFAULT 'confirmed',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_rfq FOREIGN KEY (rfq_id) REFERENCES rfqs(id),
  CONSTRAINT fk_orders_quote FOREIGN KEY (quote_id) REFERENCES quotes(id),
  CONSTRAINT fk_orders_buyer FOREIGN KEY (buyer_id) REFERENCES users(id),
  CONSTRAINT fk_orders_vendor FOREIGN KEY (vendor_id) REFERENCES users(id),
  CONSTRAINT fk_orders_logistics FOREIGN KEY (logistics_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS milestones (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id INT UNSIGNED NOT NULL,
  status VARCHAR(20) NOT NULL,
  note TEXT,
  by_user INT UNSIGNED,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_milestones_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_milestones_user FOREIGN KEY (by_user) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notices (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  body TEXT,
  tag VARCHAR(30) DEFAULT 'Notice',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  token CHAR(64) PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  expires BIGINT NOT NULL,
  KEY idx_sessions_expires (expires),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Uploaded files (KYC documents, product photos, QC photos, shipping documents). Bytes live in <data dir>/uploads/.
CREATE TABLE IF NOT EXISTS files (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  owner_id INT UNSIGNED NOT NULL,
  kind VARCHAR(16) NOT NULL CHECK (kind IN ('kyc','product','qc','shipping','rfq')),
  ref_id INT UNSIGNED,
  label VARCHAR(80),
  name VARCHAR(160) NOT NULL,
  mime VARCHAR(80) NOT NULL,
  size INT NOT NULL,
  `stored` VARCHAR(64) NOT NULL UNIQUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_files_kind_ref (kind, ref_id),
  CONSTRAINT fk_files_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One-time tokens for password reset and email verification (only the SHA-256 hash is stored).
CREATE TABLE IF NOT EXISTS tokens (
  hash CHAR(64) PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  purpose VARCHAR(8) NOT NULL CHECK (purpose IN ('reset','verify')),
  expires BIGINT NOT NULL,
  used TINYINT NOT NULL DEFAULT 0,
  CONSTRAINT fk_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Outgoing email. Until an SMTP/API provider is connected, mail is kept here and shown in Admin → Email outbox.
CREATE TABLE IF NOT EXISTS outbox (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  to_email VARCHAR(160) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Milestone payments: 30% advance on confirmation, 70% balance after QC (before dispatch).
CREATE TABLE IF NOT EXISTS payments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id INT UNSIGNED NOT NULL,
  stage VARCHAR(8) NOT NULL CHECK (stage IN ('advance','balance')),
  pct INT NOT NULL,
  amount DOUBLE NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'due' CHECK (status IN ('due','submitted','received')),
  reference VARCHAR(80),
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_payments_order_stage (order_id, stage),
  CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
