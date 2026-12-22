package app_test

import (
	"context"
	"net"
	"net/http"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"github.com/unshade/scilearn/api/internal/app"
)

func TestServe(t *testing.T) {
	t.Run("serves requests then shuts down when the context is cancelled", func(t *testing.T) {
		ln, err := (&net.ListenConfig{}).Listen(t.Context(), "tcp", "127.0.0.1:0")
		require.NoError(t, err)
		srv := app.NewServer("", http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
			w.WriteHeader(http.StatusTeapot)
		}))
		ctx, cancel := context.WithCancel(t.Context())
		done := make(chan error, 1)
		go func() { done <- app.Serve(ctx, srv, ln, time.Second) }()

		req, err := http.NewRequestWithContext(ctx, http.MethodGet, "http://"+ln.Addr().String(), nil)
		require.NoError(t, err)
		resp, err := http.DefaultClient.Do(req)
		require.NoError(t, err)
		_ = resp.Body.Close()
		assert.Equal(t, http.StatusTeapot, resp.StatusCode)

		cancel()
		select {
		case err := <-done:
			require.NoError(t, err)
		case <-time.After(3 * time.Second):
			t.Fatal("Serve did not return after cancellation")
		}
	})
}

func TestNewServer(t *testing.T) {
	t.Run("sets slow-client protections", func(t *testing.T) {
		srv := app.NewServer(":0", http.NotFoundHandler())

		assert.NotZero(t, srv.ReadHeaderTimeout)
		assert.NotZero(t, srv.ReadTimeout)
		assert.NotZero(t, srv.WriteTimeout)
		assert.NotZero(t, srv.IdleTimeout)
		assert.NotZero(t, srv.MaxHeaderBytes)
	})
}
