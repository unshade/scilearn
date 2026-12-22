// Package health exposes liveness and readiness probes.
package health

import (
	"context"
	"net/http"
	"time"

	"github.com/danielgtaylor/huma/v2"
	"github.com/unshade/scilearn/api/internal/api"
)

//go:generate go tool -modfile=../../../../tools/go.mod mockgen -source=controller.go -destination=mocks/controller.go -package=mocks

// Pinger checks a dependency. *sql.DB satisfies it.
type Pinger interface {
	PingContext(ctx context.Context) error
}

// Controller serves /healthz (liveness) and /readyz (readiness).
type Controller struct {
	db Pinger
}

var _ api.Controller = (*Controller)(nil)

// NewController builds a Controller.
func NewController(db Pinger) *Controller { return &Controller{db: db} }

// StatusOutput is the probe response.
type StatusOutput struct {
	Body struct {
		Status string `json:"status" example:"ok" doc:"Probe result"`
	}
}

// Register implements api.Controller.
func (c *Controller) Register(a huma.API) {
	huma.Register(a, huma.Operation{
		OperationID: "liveness", Method: http.MethodGet, Path: "/healthz",
		Summary: "Liveness probe", Tags: []string{"health"},
	}, c.Liveness)
	huma.Register(a, huma.Operation{
		OperationID: "readiness", Method: http.MethodGet, Path: "/readyz",
		Summary: "Readiness probe (checks the database)", Tags: []string{"health"},
		Errors: []int{http.StatusServiceUnavailable},
	}, c.Readiness)
}

// Liveness always succeeds while the process serves requests.
func (c *Controller) Liveness(context.Context, *struct{}) (*StatusOutput, error) {
	return ok(), nil
}

// Readiness succeeds when the database answers within two seconds.
func (c *Controller) Readiness(ctx context.Context, _ *struct{}) (*StatusOutput, error) {
	ctx, cancel := context.WithTimeout(ctx, 2*time.Second)
	defer cancel()
	if err := c.db.PingContext(ctx); err != nil {
		return nil, huma.Error503ServiceUnavailable("database unavailable")
	}
	return ok(), nil
}

func ok() *StatusOutput {
	out := &StatusOutput{}
	out.Body.Status = "ok"
	return out
}
