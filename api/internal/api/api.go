// Package api assembles the huma API, its controllers and the hardening middleware chain.
package api

import (
	"log/slog"
	"net/http"
	"time"

	"github.com/danielgtaylor/huma/v2"
	"github.com/danielgtaylor/huma/v2/adapters/humago"
	"github.com/unshade/scilearn/api/internal/api/middleware"
)

// Controller registers its operations on a huma API.
type Controller interface {
	Register(api huma.API)
}

// Options configures the HTTP layer.
type Options struct {
	Title          string
	Version        string
	DocsEnabled    bool
	MaxBodyBytes   int64
	RequestTimeout time.Duration
	RateLimitRPS   float64
	RateLimitBurst int
	Logger         *slog.Logger
}

// New builds the full HTTP handler. Controllers are injected; nothing is global.
func New(opt Options, controllers ...Controller) http.Handler {
	mux := http.NewServeMux()
	cfg := huma.DefaultConfig(opt.Title, opt.Version)
	if !opt.DocsEnabled {
		cfg.DocsPath, cfg.OpenAPIPath, cfg.SchemasPath = "", "", ""
	}
	// Unknown JSON fields are already rejected by default (additionalProperties: false).
	api := humago.New(mux, cfg)
	for _, c := range controllers {
		c.Register(api)
	}

	limiter := middleware.NewRateLimiter(opt.RateLimitRPS, opt.RateLimitBurst)
	return middleware.Chain(mux,
		middleware.Recover(opt.Logger),
		middleware.SecurityHeaders(),
		limiter.Middleware(),
		middleware.Timeout(opt.RequestTimeout),
		middleware.MaxBody(opt.MaxBodyBytes),
	)
}
