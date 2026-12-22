package cmd

import (
	"fmt"
	"net"

	"github.com/spf13/cobra"
	"github.com/unshade/scilearn/api/internal/app"
	"github.com/unshade/scilearn/api/internal/config"
	"github.com/unshade/scilearn/api/internal/database"
)

func newServeCmd(cfg *config.Config) *cobra.Command {
	cmd := &cobra.Command{
		Use:   "serve",
		Short: "Run the HTTP API",
		Args:  cobra.NoArgs,
		RunE: func(cmd *cobra.Command, _ []string) error {
			ctx := cmd.Context()
			logger := newLogger(cfg.LogLevel)

			db, err := database.Open(ctx, cfg.DatabaseURL, database.DefaultOptions(), logger)
			if err != nil {
				return err
			}
			sqlDB, err := db.DB()
			if err != nil {
				return err
			}
			defer func() { _ = sqlDB.Close() }()

			srv := app.NewServer(cfg.Addr, app.NewHandler(*cfg, db, sqlDB, logger))
			ln, err := (&net.ListenConfig{}).Listen(ctx, "tcp", cfg.Addr)
			if err != nil {
				return fmt.Errorf("listen: %w", err)
			}
			logger.Info("listening", "addr", ln.Addr().String())
			return app.Serve(ctx, srv, ln, cfg.ShutdownTimeout)
		},
	}
	f := cmd.Flags()
	f.StringVar(&cfg.Addr, "addr", cfg.Addr, "listen address (env SCILEARN_ADDR)")
	f.BoolVar(&cfg.DocsEnabled, "docs", cfg.DocsEnabled, "serve OpenAPI docs (env SCILEARN_DOCS_ENABLED)")
	f.Int64Var(&cfg.MaxBodyBytes, "max-body-bytes", cfg.MaxBodyBytes, "request body cap (env SCILEARN_MAX_BODY_BYTES)")
	f.DurationVar(&cfg.RequestTimeout, "request-timeout", cfg.RequestTimeout, "per-request deadline (env SCILEARN_REQUEST_TIMEOUT)")
	f.Float64Var(&cfg.RateLimitRPS, "rate-limit-rps", cfg.RateLimitRPS, "per-IP requests/second (env SCILEARN_RATE_LIMIT_RPS)")
	f.IntVar(&cfg.RateLimitBurst, "rate-limit-burst", cfg.RateLimitBurst, "per-IP burst (env SCILEARN_RATE_LIMIT_BURST)")
	f.DurationVar(&cfg.ShutdownTimeout, "shutdown-timeout", cfg.ShutdownTimeout, "graceful shutdown grace (env SCILEARN_SHUTDOWN_TIMEOUT)")
	return cmd
}
