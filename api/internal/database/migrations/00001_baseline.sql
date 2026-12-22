-- Baseline: v0 stores no user data (ADR 0006). It exists so the migration pipeline
-- (goose, initContainer, integration tests) is exercised from day one; later migrations
-- add accounts and progress.
-- +goose Up
SELECT 1;

-- +goose Down
SELECT 1;
