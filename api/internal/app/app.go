// Package app is the composition root: the only place concrete types are wired together.
package app

import (
	"database/sql"
	"log/slog"
	"net/http"

	"github.com/unshade/scilearn/api/internal/api"
	"github.com/unshade/scilearn/api/internal/api/health"
	"github.com/unshade/scilearn/api/internal/config"
	"gorm.io/gorm"
)

// Compile-time checks that concrete dependencies satisfy the interfaces controllers consume.
var _ health.Pinger = (*sql.DB)(nil)

// Version is the API version advertised in OpenAPI; overridden at build time.
var Version = "0.1.0"

// NewHandler builds the dependency graph repository -> service -> controller -> HTTP.
// v0 has no user state (ADR 0006): only the probes are wired; db is kept for the
// repositories that come with accounts and progress.
func NewHandler(cfg config.Config, _ *gorm.DB, sqlDB *sql.DB, logger *slog.Logger) http.Handler {
	return api.New(api.Options{
		Title:          "scilearn API",
		Version:        Version,
		DocsEnabled:    cfg.DocsEnabled,
		MaxBodyBytes:   cfg.MaxBodyBytes,
		RequestTimeout: cfg.RequestTimeout,
		RateLimitRPS:   cfg.RateLimitRPS,
		RateLimitBurst: cfg.RateLimitBurst,
		Logger:         logger,
	},
		health.NewController(sqlDB),
	)
}
