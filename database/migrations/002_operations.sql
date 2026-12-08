BEGIN;
CREATE TABLE IF NOT EXISTS demo_requests (id BIGSERIAL PRIMARY KEY,user_id BIGINT NOT NULL REFERENCES users(id),kind TEXT NOT NULL CHECK(kind IN ('loan','card','support','kyc')),details TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),created_at TIMESTAMPTZ NOT NULL DEFAULT now());
COMMIT;
