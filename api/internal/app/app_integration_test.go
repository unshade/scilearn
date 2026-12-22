//go:build integration

package app_test

import (
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"github.com/unshade/scilearn/api/internal/app"
	"github.com/unshade/scilearn/api/internal/config"
	"github.com/unshade/scilearn/api/internal/testutil/pgtest"
)

func TestIntegrationAPI(t *testing.T) {
	db := pgtest.New(t)
	sqlDB, err := db.DB()
	require.NoError(t, err)
	cfg, err := config.Default()
	require.NoError(t, err)
	srv := httptest.NewServer(app.NewHandler(cfg, db, sqlDB, slog.New(slog.NewTextHandler(io.Discard, nil))))
	t.Cleanup(srv.Close)

	get := func(t *testing.T, path string) (int, http.Header) {
		t.Helper()
		req, err := http.NewRequestWithContext(t.Context(), http.MethodGet, srv.URL+path, nil)
		require.NoError(t, err)
		resp, err := http.DefaultClient.Do(req)
		require.NoError(t, err)
		defer func() { _ = resp.Body.Close() }()
		return resp.StatusCode, resp.Header
	}

	t.Run("readiness reflects a live database", func(t *testing.T) {
		code, _ := get(t, "/readyz")

		assert.Equal(t, http.StatusOK, code)
	})
	t.Run("responses carry security headers", func(t *testing.T) {
		_, h := get(t, "/healthz")

		assert.Equal(t, "nosniff", h.Get("X-Content-Type-Options"))
	})
	t.Run("serves the OpenAPI document", func(t *testing.T) {
		code, _ := get(t, "/openapi.json")

		assert.Equal(t, http.StatusOK, code)
	})
}
