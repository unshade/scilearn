// Package cmd defines the cobra command tree: root, serve, migrate.
package cmd

import (
	"fmt"
	"log/slog"
	"os"

	"github.com/spf13/cobra"
	"github.com/unshade/scilearn/api/internal/config"
)

// NewRootCmd builds the command tree. environment is injected for tests; nil reads the
// process environment. Environment variables provide flag defaults; explicit flags win.
func NewRootCmd(environment map[string]string) *cobra.Command {
	cfg, envErr := config.FromEnv(environment)

	root := &cobra.Command{
		Use:           "scilearn",
		Short:         "scilearn backend",
		SilenceUsage:  true,
		SilenceErrors: true,
		PersistentPreRunE: func(*cobra.Command, []string) error {
			if envErr != nil {
				return fmt.Errorf("invalid environment: %w", envErr)
			}
			return cfg.Validate()
		},
	}
	f := root.PersistentFlags()
	f.StringVar(&cfg.DatabaseURL, "database-url", cfg.DatabaseURL, "Postgres URL (env SCILEARN_DATABASE_URL)")
	f.StringVar(&cfg.LogLevel, "log-level", cfg.LogLevel, "debug|info|warn|error (env SCILEARN_LOG_LEVEL)")

	root.AddCommand(newServeCmd(&cfg), newMigrateCmd(&cfg))
	return root
}

// newLogger returns the JSON slog logger used by every command.
func newLogger(level string) *slog.Logger {
	var l slog.Level
	_ = l.UnmarshalText([]byte(level)) // already validated by Config.Validate
	return slog.New(slog.NewJSONHandler(os.Stderr, &slog.HandlerOptions{Level: l}))
}
