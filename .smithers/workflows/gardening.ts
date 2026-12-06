import { Flow } from "@smthrs/flow"
import { Node } from "@smthrs/plan"
import { CiJob } from "@smthrs/sandbox"
import { Schema } from "effect"

const promptCheck = CiJob.make("gardening-prompt", {
  steps: [
    {
      name: "verify-prompt",
      run: "test -s .smithers/prompts/gardening.md && head -n 5 .smithers/prompts/gardening.md",
    },
    {
      name: "smithers-md-check",
      run: "test -s SMITHERS.md && grep -q '^## Patches' SMITHERS.md",
    },
  ],
})

const compilerAndRegex = CiJob.make("compiler-and-regex", {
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
      name: "regex-and-bench",
      run: "./node_modules/.bin/tsx --test tools/tests/regex.test.ts && ./node_modules/.bin/tsx bench/run.ts",
      timeoutSeconds: 300,
    },
  ],
})

export default Flow.make("gardening", {
  description: "Daily smithersai/lemmascript gardening: prompt & SMITHERS.md check, standalone compiler build/typecheck, examples, regex tests, and bench.",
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
    promptCheck: CiJob.Result,
    compilerAndRegex: CiJob.Result,
  }),
  body: (run) =>
    Node.all({
      promptCheck: promptCheck.call(run),
      compilerAndRegex: compilerAndRegex.call(run),
    }),
})
