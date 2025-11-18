const pulumi = require("@pulumi/pulumi");
const gcp = require("@pulumi/gcp");
const k8s = require("@pulumi/kubernetes");

const cfg = new pulumi.Config("gcp");
const project = cfg.require("project");
const zone = cfg.require("zone");

const cluster = new gcp.container.Cluster("cluster", {
  name: "my-first-cluster",
  location: zone,
  initialNodeCount: 3,
  nodeConfig: { machineType: "g1-small", diskSizeGb: 32 },
});

const kubeconfig = pulumi.all([cluster.name, cluster.endpoint, cluster.masterAuth]).apply(([name, endpoint, auth]) => `
apiVersion: v1
clusters:
- cluster:
    certificate-authority-data: ${auth.clusterCaCertificate}
    server: https://${endpoint}
  name: ${name}
contexts:
- context:
    cluster: ${name}
    user: ${name}
  name: ${name}
current-context: ${name}
kind: Config
preferences: {}
users:
- name: ${name}
  user:
    auth-provider:
      name: gcp
      config:
        project-id: ${project}
`);

const provider = new k8s.Provider("gke", { kubeconfig });

const labels = { app: "react-todo-app" };

const deployment = new k8s.apps.v1.Deployment("app-deploy", {
  metadata: { name: "app-deploy" },
  spec: {
    replicas: 1,
    selector: { matchLabels: labels },
    template: {
      metadata: { labels },
      spec: {
        containers: [{
          name: "app",
          image: `us.gcr.io/${project}/react-todo-list-app:latest`,
          ports: [{ containerPort: 80 }],
        }],
      },
    },
  },
}, { provider });

const service = new k8s.core.v1.Service("lb-service", {
  metadata: { name: "lb-service" },
  spec: {
    type: "LoadBalancer",
    selector: labels,
    ports: [{ port: 80, targetPort: 80 }],
  },
}, { provider });

exports.serviceIp = service.status.apply(s => s.loadBalancer.ingress[0].ip);