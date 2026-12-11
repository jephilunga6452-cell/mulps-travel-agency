CREATE TABLE IF NOT EXISTS staff_users (
 id BIGSERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('dg','secretariat')), active BOOLEAN NOT NULL DEFAULT TRUE,
 created_by BIGINT REFERENCES staff_users(id), created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS client_requests (
 id BIGSERIAL PRIMARY KEY, reference TEXT UNIQUE NOT NULL, client_name TEXT NOT NULL,
 phone TEXT NOT NULL, service TEXT NOT NULL, details JSONB NOT NULL DEFAULT '{}'::jsonb,
 status TEXT NOT NULL DEFAULT 'Nouvelle demande',
 secretary_notes TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS payments (
 id BIGSERIAL PRIMARY KEY, request_id BIGINT NOT NULL REFERENCES client_requests(id),
 expected_amount NUMERIC(14,2) NOT NULL DEFAULT 0, paid_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
 method TEXT NOT NULL CHECK(method IN ('Cash','MTN Mobile Money','Airtel Money','Bank transfer','Other')),
 payment_reference TEXT NOT NULL DEFAULT '', payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
 declared_by BIGINT REFERENCES staff_users(id), verified_by BIGINT REFERENCES staff_users(id),
 confirmed_by BIGINT REFERENCES staff_users(id), created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS audit_logs (
 id BIGSERIAL PRIMARY KEY, actor_id BIGINT REFERENCES staff_users(id), action TEXT NOT NULL,
 entity_type TEXT NOT NULL, entity_id BIGINT, old_value JSONB, new_value JSONB,
 reason TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS internal_messages (
 id BIGSERIAL PRIMARY KEY, request_id BIGINT REFERENCES client_requests(id),
 sender_id BIGINT NOT NULL REFERENCES staff_users(id), recipient_role TEXT NOT NULL CHECK(recipient_role IN ('dg','secretariat')),
 message TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS requests_created_idx ON client_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS payments_request_idx ON payments(request_id);
CREATE INDEX IF NOT EXISTS audit_entity_idx ON audit_logs(entity_type,entity_id,created_at DESC);
CREATE TABLE IF NOT EXISTS password_reset_tokens (
 id BIGSERIAL PRIMARY KEY,
 user_id BIGINT NOT NULL REFERENCES staff_users(id) ON DELETE CASCADE,
 token_hash TEXT NOT NULL UNIQUE,
 expires_at TIMESTAMPTZ NOT NULL,
 used_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS password_reset_user_idx ON password_reset_tokens(user_id,created_at DESC);

CREATE TABLE IF NOT EXISTS staff_tasks (
 id BIGSERIAL PRIMARY KEY,
 title TEXT NOT NULL,
 description TEXT NOT NULL DEFAULT '',
 assigned_to BIGINT NOT NULL REFERENCES staff_users(id),
 created_by BIGINT NOT NULL REFERENCES staff_users(id),
 status TEXT NOT NULL DEFAULT 'À faire' CHECK(status IN ('À faire','En cours','Terminée')),
 due_date DATE,
 notify_phone TEXT NOT NULL DEFAULT '',
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS staff_tasks_assigned_idx ON staff_tasks(assigned_to,status,due_date);

ALTER TABLE staff_tasks ADD COLUMN IF NOT EXISTS notify_phone TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS staff_notifications (
 id BIGSERIAL PRIMARY KEY,
 recipient_id BIGINT NOT NULL REFERENCES staff_users(id) ON DELETE CASCADE,
 task_id BIGINT REFERENCES staff_tasks(id) ON DELETE SET NULL,
 type TEXT NOT NULL,
 title TEXT NOT NULL,
 message TEXT NOT NULL,
 read_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS staff_notifications_recipient_idx ON staff_notifications(recipient_id,read_at,created_at DESC);

ALTER TABLE staff_tasks ADD COLUMN IF NOT EXISTS sent_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS task_submissions (
 id BIGSERIAL PRIMARY KEY,
 task_id BIGINT NOT NULL UNIQUE REFERENCES staff_tasks(id) ON DELETE CASCADE,
 submitted_by BIGINT NOT NULL REFERENCES staff_users(id),
 work_notes TEXT NOT NULL DEFAULT '',
 review_status TEXT NOT NULL DEFAULT 'Soumise' CHECK(review_status IN ('Soumise','Correction demandée','Validée')),
 review_note TEXT NOT NULL DEFAULT '',
 reviewed_by BIGINT REFERENCES staff_users(id),
 submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 reviewed_at TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS task_submission_files (
 id BIGSERIAL PRIMARY KEY,
 submission_id BIGINT NOT NULL REFERENCES task_submissions(id) ON DELETE CASCADE,
 file_name TEXT NOT NULL,
 mime_type TEXT NOT NULL,
 file_data BYTEA NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE staff_tasks ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ;
