CREATE TABLE IF NOT EXISTS transactions (id SERIAL PRIMARY KEY, account TEXT NOT NULL, amount NUMERIC(12,2) NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('deposit','withdrawal')));
INSERT INTO transactions(account,amount,kind) VALUES ('DEMO-001',1000,'deposit'),('DEMO-001',150,'withdrawal');
