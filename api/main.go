// Command scilearn is the scilearn backend (see the cmd package for subcommands).
package main

import (
	"context"
	"log/slog"
	"os"
	"os/signal"
	"syscall"

	"github.com/unshade/scilearn/api/cmd"
)

func main() { os.Exit(run()) }

func run() int {
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	if err := cmd.NewRootCmd(nil).ExecuteContext(ctx); err != nil {
		slog.Error("command failed", "err", err)
		return 1
	}
	return 0
}
