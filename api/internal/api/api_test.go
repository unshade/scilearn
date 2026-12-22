package api_test

import (
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/unshade/scilearn/api/internal/api"
	"github.com/unshade/scilearn/api/internal/api/health"
	healthmocks "github.com/unshade/scilearn/api/internal/api/health/mocks"
	"go.uber.org/mock/gomock"
)

func options() api.Options {
	return api.Options{
		Title: "t", Version: "1", DocsEnabled: true, MaxBodyBytes: 1024, RequestTimeout: 1e9,
		RateLimitRPS: 100, RateLimitBurst: 100,
		Logger: slog.New(slog.NewTextHandler(io.Discard, nil)),
	}
}

func TestNew(t *testing.T) {
	ctrl := gomock.NewController(t)
	// Register every controller here: huma panics when two of them expose different types
	// with the same schema name, and per-controller tests cannot see that.
	controllers := []api.Controller{
		health.NewController(healthmocks.NewMockPinger(ctrl)),
	}

	t.Run("all controllers register together without schema name clashes", func(t *testing.T) {
		assert.NotPanics(t, func() { api.New(options(), controllers...) })
	})
	t.Run("serves the OpenAPI document with every route", func(t *testing.T) {
		h := api.New(options(), controllers...)
		rec := httptest.NewRecorder()

		h.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/openapi.json", nil))

		assert.Equal(t, http.StatusOK, rec.Code)
		assert.Contains(t, rec.Body.String(), "/readyz")
	})
	t.Run("docs can be disabled", func(t *testing.T) {
		opt := options()
		opt.DocsEnabled = false
		rec := httptest.NewRecorder()

		api.New(opt, controllers...).ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/openapi.json", nil))

		assert.Equal(t, http.StatusNotFound, rec.Code)
	})
}
