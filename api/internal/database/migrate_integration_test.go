//go:build integration

package database_test

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"github.com/unshade/scilearn/api/internal/database"
	"github.com/unshade/scilearn/api/internal/testutil/pgtest"
)

func TestIntegrationMigrate(t *testing.T) {
	ctx := t.Context()
	db := pgtest.New(t) // already migrated up once
	sqlDB, err := db.DB()
	require.NoError(t, err)

	t.Run("up is idempotent", func(t *testing.T) {
		assert.NoError(t, database.MigrateUp(ctx, sqlDB))
	})
	t.Run("status reports all applied", func(t *testing.T) {
		st, err := database.MigrateStatus(ctx, sqlDB)

		require.NoError(t, err)
		require.NotEmpty(t, st)
		for _, s := range st {
			assert.True(t, s.Applied, "migration %d", s.Version)
		}
	})
	t.Run("down rolls back the latest then up reapplies", func(t *testing.T) {
		require.NoError(t, database.MigrateDown(ctx, sqlDB))
		st, err := database.MigrateStatus(ctx, sqlDB)
		require.NoError(t, err)
		assert.False(t, st[len(st)-1].Applied)

		require.NoError(t, database.MigrateUp(ctx, sqlDB))
	})
}
