package config_test

import (
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"github.com/unshade/scilearn/api/internal/config"
)

func TestFromEnv(t *testing.T) {
	t.Run("defaults when environment is empty", func(t *testing.T) {
		got, err := config.FromEnv(map[string]string{})
		require.NoError(t, err)

		def, err := config.Default()

		require.NoError(t, err)
		assert.Equal(t, def, got)
	})
	t.Run("overrides", func(t *testing.T) {
		got, err := config.FromEnv(map[string]string{
			"SCILEARN_ADDR":            ":9",
			"SCILEARN_DOCS_ENABLED":    "false",
			"SCILEARN_MAX_BODY_BYTES":  "1024",
			"SCILEARN_REQUEST_TIMEOUT": "3s",
			"SCILEARN_RATE_LIMIT_RPS":  "1.5",
		})

		require.NoError(t, err)
		assert.Equal(t, ":9", got.Addr)
		assert.False(t, got.DocsEnabled)
		assert.EqualValues(t, 1024, got.MaxBodyBytes)
		assert.Equal(t, 3*time.Second, got.RequestTimeout)
		assert.InDelta(t, 1.5, got.RateLimitRPS, 0.001)
	})
	t.Run("reports every malformed variable", func(t *testing.T) {
		_, err := config.FromEnv(map[string]string{
			"SCILEARN_DOCS_ENABLED":    "maybe",
			"SCILEARN_REQUEST_TIMEOUT": "soon",
		})

		require.Error(t, err)
		assert.Contains(t, err.Error(), "DocsEnabled")
		assert.Contains(t, err.Error(), "RequestTimeout")
	})
}

func TestConfigValidate(t *testing.T) {
	tests := []struct {
		name    string
		mutate  func(*config.Config)
		wantErr bool
	}{
		{"defaults are valid", func(*config.Config) {}, false},
		{"empty addr", func(c *config.Config) { c.Addr = "" }, true},
		{"empty database url", func(c *config.Config) { c.DatabaseURL = "" }, true},
		{"zero body limit", func(c *config.Config) { c.MaxBodyBytes = 0 }, true},
		{"zero timeout", func(c *config.Config) { c.RequestTimeout = 0 }, true},
		{"zero rate limit", func(c *config.Config) { c.RateLimitRPS = 0 }, true},
		{"unknown log level", func(c *config.Config) { c.LogLevel = "loud" }, true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			c, err := config.Default()
			require.NoError(t, err)
			tt.mutate(&c)

			err = c.Validate()

			if tt.wantErr {
				assert.Error(t, err)
				return
			}
			assert.NoError(t, err)
		})
	}
}
