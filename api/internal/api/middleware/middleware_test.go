package middleware_test

import (
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"github.com/unshade/scilearn/api/internal/api/middleware"
)

func ok() http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusOK) })
}

func do(t *testing.T, h http.Handler, r *http.Request) *httptest.ResponseRecorder {
	t.Helper()
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, r)
	return rec
}

func get(t *testing.T) *http.Request {
	t.Helper()
	return httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/", nil)
}

func TestRecover(t *testing.T) {
	logger := slog.New(slog.NewTextHandler(io.Discard, nil))
	boom := http.HandlerFunc(func(http.ResponseWriter, *http.Request) { panic("boom") })

	t.Run("panic becomes 500 problem", func(t *testing.T) {
		rec := do(t, middleware.Recover(logger)(boom), get(t))

		assert.Equal(t, http.StatusInternalServerError, rec.Code)
		assert.Equal(t, "application/problem+json", rec.Header().Get("Content-Type"))
	})
	t.Run("no panic passes through", func(t *testing.T) {
		rec := do(t, middleware.Recover(logger)(ok()), get(t))

		assert.Equal(t, http.StatusOK, rec.Code)
	})
}

func TestSecurityHeaders(t *testing.T) {
	rec := do(t, middleware.SecurityHeaders()(ok()), get(t))

	t.Run("sets nosniff", func(t *testing.T) {
		assert.Equal(t, "nosniff", rec.Header().Get("X-Content-Type-Options"))
	})
	t.Run("denies framing", func(t *testing.T) {
		assert.Equal(t, "DENY", rec.Header().Get("X-Frame-Options"))
	})
}

func TestTimeout(t *testing.T) {
	var deadline time.Time
	var has bool
	h := middleware.Timeout(time.Second)(http.HandlerFunc(func(_ http.ResponseWriter, r *http.Request) {
		deadline, has = r.Context().Deadline()
	}))

	do(t, h, get(t))

	require.True(t, has)
	assert.WithinDuration(t, time.Now().Add(time.Second), deadline, time.Second)
}

func TestMaxBody(t *testing.T) {
	h := middleware.MaxBody(4)(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if _, err := io.ReadAll(r.Body); err != nil {
			w.WriteHeader(http.StatusRequestEntityTooLarge)
			return
		}
		w.WriteHeader(http.StatusOK)
	}))
	post := func(body string) *http.Request {
		return httptest.NewRequestWithContext(t.Context(), http.MethodPost, "/", strings.NewReader(body))
	}

	t.Run("small body accepted", func(t *testing.T) {
		assert.Equal(t, http.StatusOK, do(t, h, post("abc")).Code)
	})
	t.Run("large body rejected", func(t *testing.T) {
		assert.Equal(t, http.StatusRequestEntityTooLarge, do(t, h, post("abcdefgh")).Code)
	})
}

func TestRateLimiter(t *testing.T) {
	newReq := func(addr string) *http.Request {
		r := get(t)
		r.RemoteAddr = addr
		return r
	}

	t.Run("blocks after burst for the same IP", func(t *testing.T) {
		h := middleware.NewRateLimiter(0.001, 2).Middleware()(ok())

		assert.Equal(t, http.StatusOK, do(t, h, newReq("1.2.3.4:1000")).Code)
		assert.Equal(t, http.StatusOK, do(t, h, newReq("1.2.3.4:1001")).Code)
		rec := do(t, h, newReq("1.2.3.4:1002"))

		assert.Equal(t, http.StatusTooManyRequests, rec.Code)
		assert.NotEmpty(t, rec.Header().Get("Retry-After"))
	})
	t.Run("other IPs are unaffected", func(t *testing.T) {
		h := middleware.NewRateLimiter(0.001, 1).Middleware()(ok())

		do(t, h, newReq("1.2.3.4:1"))

		assert.Equal(t, http.StatusOK, do(t, h, newReq("5.6.7.8:1")).Code)
	})
}

func TestChain(t *testing.T) {
	var order []string
	mw := func(name string) middleware.Middleware {
		return func(next http.Handler) http.Handler {
			return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				order = append(order, name)
				next.ServeHTTP(w, r)
			})
		}
	}

	do(t, middleware.Chain(ok(), mw("first"), mw("second")), get(t))

	assert.Equal(t, []string{"first", "second"}, order)
}
