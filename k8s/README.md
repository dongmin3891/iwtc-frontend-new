# IWTC frontend K3s deployment

GitHub Actions publishes the production image to GHCR and updates `deployment.yaml` to the source commit SHA. Argo CD then applies this directory to the `iwtc` namespace.

The frontend's `/api/traffic` reads the IWTC-specific Web Analytics aggregate from
`http://web-service.default.svc.cluster.local/api/traffic/iwtc` using the server-only
`IWTC_TRAFFIC_API_URL` variable. Deploy and configure the shared analytics service's
IWTC site before rolling out this frontend. Missing configuration or an upstream
failure hides the counters; it never substitutes the main site's counts.

The existing optional `web-app-cloudflare` Secret references are retained only for
the previous image during rolling updates and rollback. The new frontend requires
no Cloudflare token or database credentials.

Register this application after the first image workflow succeeds and the package visibility is Public:

```bash
sudo k3s kubectl apply -f argocd/application.yaml
sudo k3s kubectl -n argocd get application iwtc-frontend
sudo k3s kubectl -n iwtc get pods,svc,ingress,certificate
```
