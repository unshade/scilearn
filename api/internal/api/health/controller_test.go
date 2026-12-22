package health_test

import (
	"errors"
	"net/http"
	"testing"

	"github.com/danielgtaylor/huma/v2/humatest"
	"github.com/stretchr/testify/assert"
	"github.com/unshade/scilearn/api/internal/api/health"
	"github.com/unshade/scilearn/api/internal/api/health/mocks"
	"go.uber.org/mock/gomock"
)

func newAPI(t *testing.T) (humatest.TestAPI, *mocks.MockPinger) {
	t.Helper()
	pinger := mocks.NewMockPinger(gomock.NewController(t))
	_, api := humatest.New(t)
	health.NewController(pinger).Register(api)
	return api, pinger
}

func TestControllerLiveness(t *testing.T) {
	t.Run("always ok and never touches the database", func(t *testing.T) {
		api, _ := newAPI(t)

		resp := api.Get("/healthz")

		assert.Equal(t, http.StatusOK, resp.Code)
		assert.JSONEq(t, `{"status":"ok"}`, resp.Body.String())
	})
}

func TestControllerReadiness(t *testing.T) {
	t.Run("ok when database answers", func(t *testing.T) {
		api, pinger := newAPI(t)
		pinger.EXPECT().PingContext(gomock.Any()).Return(nil)

		assert.Equal(t, http.StatusOK, api.Get("/readyz").Code)
	})
	t.Run("503 when database is down", func(t *testing.T) {
		api, pinger := newAPI(t)
		pinger.EXPECT().PingContext(gomock.Any()).Return(errors.New("down"))

		assert.Equal(t, http.StatusServiceUnavailable, api.Get("/readyz").Code)
	})
}
