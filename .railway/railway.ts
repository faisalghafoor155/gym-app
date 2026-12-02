import { defineRailway, github, project, service } from "railway/iac";
// This repository manages only its own resources in the environment. Other
// repositories export their own partial name.
// See https://docs.railway.com/infrastructure-as-code#multi-repo-projects
export const partial = "gym-app";
export default defineRailway(() => {
  const gymApp = service("gym-app", {
    source: github("faisalghafoor155/gym-app", { branch: "main", checkSuites: false }),
    build: { buildCommand: "npm run build", buildEnvironment: "V3", builder: "RAILPACK" },
    start: "npm start",
    // Carried over from the old railway.json: a crash restarts the app, but a
    // crash loop gives up after five tries instead of restarting forever.
    // The policy itself, ON_FAILURE, is Railway's default; naming it here only
    // shows as a change on every plan, since Railway stores the default as null.
    deploy: { restartPolicyMaxRetries: 5 },
    replicas: { "sfo": 1 },
  });

  return project("focused-recreation", {
    variables: { managed: false },
    resources: [gymApp],
  });
});
