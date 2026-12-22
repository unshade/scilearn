package cmd

import (
	"database/sql"
	"fmt"

	"github.com/spf13/cobra"
	"github.com/unshade/scilearn/api/internal/config"
	"github.com/unshade/scilearn/api/internal/database"
)

func newMigrateCmd(cfg *config.Config) *cobra.Command {
	cmd := &cobra.Command{Use: "migrate", Short: "Manage database migrations"}
	cmd.AddCommand(
		migrateSub(cfg, "up", "Apply all pending migrations", func(c *cobra.Command, db *sql.DB) error {
			return database.MigrateUp(c.Context(), db)
		}),
		migrateSub(cfg, "down", "Roll back the latest migration", func(c *cobra.Command, db *sql.DB) error {
			return database.MigrateDown(c.Context(), db)
		}),
		migrateSub(cfg, "status", "Show migration status", func(c *cobra.Command, db *sql.DB) error {
			st, err := database.MigrateStatus(c.Context(), db)
			if err != nil {
				return err
			}
			for _, s := range st {
				state := "pending"
				if s.Applied {
					state = "applied"
				}
				if _, err := fmt.Fprintf(c.OutOrStdout(), "%05d %s\n", s.Version, state); err != nil {
					return err
				}
			}
			return nil
		}),
	)
	return cmd
}

// migrateSub builds a leaf command that opens the DB, runs fn, and closes the DB.
func migrateSub(cfg *config.Config, use, short string, fn func(*cobra.Command, *sql.DB) error) *cobra.Command {
	return &cobra.Command{
		Use: use, Short: short, Args: cobra.NoArgs,
		RunE: func(cmd *cobra.Command, _ []string) error {
			db, err := database.Open(cmd.Context(), cfg.DatabaseURL, database.DefaultOptions(), newLogger(cfg.LogLevel))
			if err != nil {
				return err
			}
			sqlDB, err := db.DB()
			if err != nil {
				return err
			}
			defer func() { _ = sqlDB.Close() }()
			return fn(cmd, sqlDB)
		},
	}
}
