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