package cmd_test

import (
	"bytes"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"github.com/unshade/scilearn/api/cmd"
)

func run(t *testing.T, env map[string]string, args ...string) (string, error) {
	t.Helper()
	c := cmd.NewRootCmd(env)
	var out bytes.Buffer
	c.SetOut(&out)
	c.SetErr(&out)
	c.SetArgs(args)
	err := c.ExecuteContext(t.Context())
	return out.String(), err
}

func TestNewRootCmd(t *testing.T) {
	t.Run("exposes serve and migrate", func(t *testing.T) {
		out, err := run(t, map[string]string{}, "--help")

		require.NoError(t, err)
		assert.Contains(t, out, "serve")
		assert.Contains(t, out, "migrate")
	})
	t.Run("serve help lists hardening flags", func(t *testing.T) {
		out, err := run(t, map[string]string{}, "serve", "--help")

		require.NoError(t, err)
		for _, f := range []string{"--max-body-bytes", "--request-timeout", "--rate-limit-rps"} {
			assert.Contains(t, out, f)
		}
	})
	t.Run("malformed environment fails before running", func(t *testing.T) {
		_, err := run(t, map[string]string{"SCILEARN_REQUEST_TIMEOUT": "soon"}, "migrate", "status")

		assert.ErrorContains(t, err, "RequestTimeout")
	})
	t.Run("invalid flag value fails validation", func(t *testing.T) {
		_, err := run(t, map[string]string{}, "serve", "--rate-limit-rps", "0")

		assert.ErrorContains(t, err, "rate limit")
	})
}
