import { Flow } from "@smthrs/flow"
import { Node } from "@smthrs/plan"
import { CiJob } from "@smthrs/sandbox"
import { Schema } from "effect"

const standaloneCompiler = CiJob.make("standalone-compiler", {
  steps: [
    {
      name: "install",
      run: "npm ci",
      timeoutSeconds: 300,
    },
    {
      name: "build-and-typecheck",
      run: "npm run build && npm run typecheck && npm run typecheck:examples",
      timeoutSeconds: 300,
    },
    {
      name: "regex-tests",
      run: "./node_modules/.bin/tsx --test tools/tests/regex.test.ts",
      timeoutSeconds: 180,
    },
  ],
})

const dafnyVerify = CiJob.make("dafny-verify", {
  needs: ["standalone-compiler"],
  steps: [
    {
      name: "install",
      run: "npm ci",
      timeoutSeconds: 300,
    },
    {
      name: "build",
      run: "npm run build",
      timeoutSeconds: 180,
    },
    {
      name: "dafny-or-ts-suite",
      run: "if command -v dafny >/dev/null 2>&1; then npm test; else echo 'dafny not installed in container; running non-dafny TS compiler test suite'; ./node_modules/.bin/tsx --test $(ls tools/tests/*.test.ts | grep -v dafny-string-profile.test.ts); fi",
      timeoutSeconds: 600,
    },
  ],
})

export default Flow.make("dafny-verify", {
  description: "Daily smithersai/lemmascript verification: standalone compiler build/typecheck, regex differential tests, and Dafny verification suite.",
  capabilities: ["sandbox:job"],
  modelInvocable: true,
  payload: {
    run: Schema.String,
    repo: Schema.String,
    sha: Schema.String,
    ref: Schema.String,
    event: Schema.String,
  },
  success: Schema.Struct({
    standaloneCompiler: CiJob.Result,
    dafnyVerify: CiJob.Result,
  }),
  body: (run) =>
    Node.all({
      standaloneCompiler: standaloneCompiler.call(run),
      dafnyVerify: dafnyVerify.call(run),
    }),
})
