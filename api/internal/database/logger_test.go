package database

import (
	"bytes"
	"errors"
	"log/slog"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	gormlogger "gorm.io/gorm/logger"
)

func TestSlogLoggerTrace(t *testing.T) {
	fc := func() (string, int64) { return "SELECT 1", 1 }
	newLogger := func(buf *bytes.Buffer) gormlogger.Interface {
		return newSlogLogger(slog.New(slog.NewTextHandler(buf, nil)))
	}

	t.Run("failed query is logged as error", func(t *testing.T) {
		var buf bytes.Buffer

		newLogger(&buf).Trace(t.Context(), time.Now(), fc, errors.New("boom"))

		assert.Contains(t, buf.String(), "level=ERROR")
		assert.Contains(t, buf.String(), "query failed")
	})
	t.Run("fast successful query is silent at warn level", func(t *testing.T) {
		var buf bytes.Buffer

		newLogger(&buf).Trace(t.Context(), time.Now(), fc, nil)

		assert.Empty(t, buf.String())
	})
	t.Run("slow query is logged as warning", func(t *testing.T) {
		var buf bytes.Buffer

		newLogger(&buf).Trace(t.Context(), time.Now().Add(-time.Second), fc, nil)

		assert.Contains(t, buf.String(), "slow query")
	})
}
