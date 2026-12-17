CREATE TABLE IF NOT EXISTS studio_records (
  resource TEXT NOT NULL,
  id TEXT NOT NULL,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT studio_records_resource_id_pk PRIMARY KEY (resource, id)
);

CREATE INDEX IF NOT EXISTS studio_records_resource_updated_idx
  ON studio_records (resource, updated_at DESC);
