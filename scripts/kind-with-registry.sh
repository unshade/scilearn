#!/usr/bin/env bash
# Creates kind cluster "scilearn" wired to a local registry on localhost:5001.
set -euo pipefail
ROOT="$(git rev-parse --show-toplevel)"
# go tool -modfile needs a module root as cwd, hence the subshell in api/.
kind() { (cd "$ROOT/api" && CGO_ENABLED=0 go tool -modfile=../tools/go.mod kind "$@"); }
cd "$ROOT"
reg_name=kind-registry
reg_port=5001

if [ "$(docker inspect -f '{{.State.Running}}' "$reg_name" 2>/dev/null || true)" != true ]; then
  docker run -d --restart=always -p "127.0.0.1:${reg_port}:5000" --network bridge --name "$reg_name" registry:2
fi

if ! kind get clusters | grep -qx scilearn; then
  kind create cluster --config "$ROOT/deploy/kind/kind-config.yaml"
fi

REGISTRY_DIR="/etc/containerd/certs.d/localhost:${reg_port}"
for node in $(kind get nodes --name scilearn); do
  docker exec "$node" mkdir -p "$REGISTRY_DIR"
  cat <<EOF | docker exec -i "$node" cp /dev/stdin "$REGISTRY_DIR/hosts.toml"
[host."http://${reg_name}:5000"]
EOF
done

if [ "$(docker inspect -f '{{json .NetworkSettings.Networks.kind}}' "$reg_name")" = 'null' ]; then
  docker network connect kind "$reg_name"
fi
kubectl config use-context kind-scilearn

# Advertise the registry to Tilt so it pushes instead of `kind load`.
kubectl apply -f - <<EOM
apiVersion: v1
kind: ConfigMap
metadata:
  name: local-registry-hosting
  namespace: kube-public
data:
  localRegistryHosting.v1: |
    host: "localhost:${reg_port}"
    help: "https://kind.sigs.k8s.io/docs/user/local-registry/"
EOM
