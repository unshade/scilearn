# scilearn local dev. Run `task cluster:up` first, then `task dev`.
# Host ports avoid the snowmap defaults so both stacks can run side by side:
# web 4321, api 8081, postgres 5433, Tilt UI 10351.
# allow_k8s_contexts does not protect here: Tilt always allows local (kind) clusters, so
# another kind cluster (e.g. kind-snowmap) would be used silently. Refuse anything else.
if k8s_context() != 'kind-scilearn':
    fail("kube context is '%s', expected 'kind-scilearn': run `kubectl config use-context kind-scilearn` (or `task cluster:up`)" % k8s_context())
allow_k8s_contexts('kind-scilearn')
default_registry('localhost:5001')

docker_build('scilearn-api', 'api', dockerfile='api/Dockerfile')
docker_build('scilearn-web', 'web', dockerfile='web/Dockerfile')

k8s_yaml(kustomize('deploy/k8s/overlays/dev'))

k8s_resource('postgres', labels=['data'], port_forwards='5433:5432')
k8s_resource('api', labels=['app'], port_forwards='8081:8080', resource_deps=['postgres'])
k8s_resource('web', labels=['app'], port_forwards='4321:4321')

local_resource('api-unit', 'task test:unit', dir='.', deps=['api'],
               labels=['test'], auto_init=False, trigger_mode=TRIGGER_MODE_MANUAL)
local_resource('web-test', 'pnpm test', dir='web', deps=['web/src'],
               labels=['test'], auto_init=False, trigger_mode=TRIGGER_MODE_MANUAL)
