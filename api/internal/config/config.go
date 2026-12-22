// Package config loads runtime configuration. Environment provides defaults; CLI flags override.
package config

import (
	"errors"
	"fmt"
	"time"

	"github.com/caarlos0/env/v11"
)

// Config is the full runtime configuration, populated from SCILEARN_* variables.
type Config struct {
	Addr            string        `env:"SCILEARN_ADDR" envDefault:":8080"`
	DatabaseURL     string        `env:"SCILEARN_DATABASE_URL" envDefault:"postgres://scilearn:scilearn@localhost:5432/scilearn?sslmode=disable"`
	LogLevel        string        `env:"SCILEARN_LOG_LEVEL" envDefault:"info"` // debug|info|warn|error
	DocsEnabled     bool          `env:"SCILEARN_DOCS_ENABLED" envDefault:"true"`
	MaxBodyBytes    int64         `env:"SCILEARN_MAX_BODY_BYTES" envDefault:"65536"`
	RequestTimeout  time.Duration `env:"SCILEARN_REQUEST_TIMEOUT" envDefault:"15s"`
	RateLimitRPS    float64       `env:"SCILEARN_RATE_LIMIT_RPS" envDefault:"20"` // per client IP
	RateLimitBurst  int           `env:"SCILEARN_RATE_LIMIT_BURST" envDefault:"40"`
	ShutdownTimeout time.Duration `env:"SCILEARN_SHUTDOWN_TIMEOUT" envDefault:"15s"`
}

// FromEnv parses the configuration from environment. A nil map reads the process
// environment; tests pass an explicit map to stay hermetic.
func FromEnv(environment map[string]string) (Config, error) {
	cfg, err := env.ParseAsWithOptions[Config](env.Options{Environment: environment})
	if err != nil {
		return Config{}, fmt.Errorf("parse environment: %w", err)
	}
	return cfg, nil
}

// Default returns the configuration with only the struct-tag defaults applied.
func Default() (Config, error) {
	return FromEnv(map[string]string{})
}

// Validate rejects configurations that would run the server unsafely.
func (c Config) Validate() error {
	var errs []error
	if c.Addr == "" {
		errs = append(errs, errors.New("addr must not be empty"))
	}
	if c.DatabaseURL == "" {
		errs = append(errs, errors.New("database url must not be empty"))
	}
	if c.MaxBodyBytes <= 0 {
		errs = append(errs, errors.New("max body bytes must be > 0"))
	}
	if c.RequestTimeout <= 0 {
		errs = append(errs, errors.New("request timeout must be > 0"))
	}
	if c.RateLimitRPS <= 0 || c.RateLimitBurst <= 0 {
		errs = append(errs, errors.New("rate limit rps and burst must be > 0"))
	}
	switch c.LogLevel {
	case "debug", "info", "warn", "error":
	default:
		errs = append(errs, fmt.Errorf("unknown log level %q", c.LogLevel))
	}
	return errors.Join(errs...)
}
