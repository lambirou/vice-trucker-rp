import { createHash } from "node:crypto";

export function stamp(source) {
  const digest = createHash("sha256").update(source).digest("hex");
  return "// Vice Trucker RP - sha256 " + digest + "\n" + source;
}

export function intact(text) {
  return text === stamp(text.slice(text.indexOf("\n") + 1));
}
