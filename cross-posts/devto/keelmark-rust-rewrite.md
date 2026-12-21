---
title: 'Moving Keelmark''s CLI from Bun to Rust'
published: false
description: 'Keelmark 0.3.1 ships as a 39 to 52 MiB Bun binary. The Rust port for 0.4.0 comes in at about 1.1 to 1.3 MiB per download. Here is why I did it, how I check that both give the same answers, and what still has to pass before it ships.'
tags: rust, cli, mcp, opensource
cover_image: https://dustindoan.vercel.app/blog/keelmark-rust-rewrite/opengraph-image
canonical_url: https://dustindoan.vercel.app/blog/keelmark-rust-rewrite
---

[Keelmark](https://keelmark.dev) is a small command-line tool I build that checks an iOS or Android app before you submit it. It reads your project folder and your latest `.ipa` or `.aab`, and flags things like purpose strings that changed between the two. I wrote about the rejections behind it in [The build changes that get apps rejected](https://dustindoan.vercel.app/blog/what-gets-apps-rejected). It also runs as a read-only MCP server, so Claude can run the same check.

Version 0.3.1, the one you can install today, is TypeScript compiled into a single file with `bun build --compile`. For 0.4.0 I've rewritten the CLI, the check engine and the MCP server in Rust. **0.4.0 isn't released yet.** The 0.3.1 sizes are from its release files. Every 0.4.0 number comes from a local release rehearsal: unsigned builds on my Mac, not files you can download. I'll say where each one comes from.

This post covers why I changed, the rules I set before writing any Rust, how I check that the port gives the same answers, and what still has to pass before I push the tag.

## A 50 MiB download for a small tool

A Bun binary carries its whole JavaScript runtime. That is what makes a single file possible, and it is also most of the file. These are the 0.3.1 release archives, compressed:

- **macOS:** 38.6 MiB on Apple Silicon, 41.6 MiB on Intel.
- **Linux:** 48.9 MiB on arm64, 49.1 MiB on x64.
- **Windows:** 52.1 MiB.
- **Claude Desktop bundle:** 81.4 MiB, because it carries both Mac binaries.

For a tool that reads a few config files and an archive, that is a lot to ask someone to download before they've seen it work, and the Claude Desktop bundle is the biggest of all.

There was a second cost on the Mac. Every macOS build is signed and notarized, which needs the hardened runtime. Bun's JavaScriptCore needs a JIT, so the signing step carried an entitlements file that turned several of those protections back off:

```xml
<key>com.apple.security.cs.allow-jit</key>
<true/>
<key>com.apple.security.cs.allow-unsigned-executable-memory</key>
<true/>
```

The Rust build signs with no entitlements at all, and that file is gone.

The goal I wrote at the top of the plan was one sentence: reduce the download size while keeping Keelmark usable offline, with no runtime to install separately.

## Rules before any Rust

I wrote the limits down before writing any Rust, so a port that "mostly works" couldn't drift into a release:

- **Size budget:** at most 5 MiB per platform archive, and 10 MiB for the Claude Desktop bundle with both Mac binaries. If a prototype went over, I'd measure what each dependency costs before going further.
- **Nothing visible changes by accident:** the same command names, exit codes, JSON output, licence key format and MCP tool. A licence bought for 0.3.1 has to keep working.
- **One public release:** 0.3.1 goes straight to 0.4.0. The release workflow publishes on any tag that starts with `v`, so a beta tag would have been a real release. Every rehearsal runs as a private CI build tied to a commit instead.
- **TypeScript stays as the reference:** the old code isn't deleted until the Rust build matches it, and that commit stays buildable for comparison and rollback.

## Proving the port says the same thing

"Same behaviour" needs a definition a script can check. Mine is a comparison harness that runs two executables with the same arguments and compares everything they produce.

![The compatibility check: the same fixtures and arguments go to the TypeScript CLI built from commit 31390c7 and to the Rust executable. Exit code, stdout, stderr and parsed JSON must be identical, or the pull request fails.](https://dustindoan.vercel.app/blog/keelmark-rust-rewrite/diagrams/1.png)

*Both executables get the same arguments. Any difference in what they print or return fails the pull request.*

The reference is the TypeScript CLI built from commit `31390c7`, the last one before the port. The candidate is the Rust build. The harness runs both against the test projects in the repo: an Expo app with an `.ipa` and an `.aab`, a Swift app, a Kotlin app, a React Native app, a Flutter app, a folder that isn't an app, and the built-in demo. For each one it compares the exit code, stdout, stderr and the parsed JSON in `--json` mode, and for all but the React Native app, the plain `--ci` output too.

It also covers the edges I'd most likely get wrong in a rewrite:

- **Exit codes:** `0` ready, `1` blocker, `2` the run failed. The demo must exit `1` and the folder that isn't an app must exit `2`, in both builds.
- **`keelmark init`:** it must keep your edits to `.keelmark/app.yaml` on a second run, and replace the file only with `--force`.
- **Licence commands:** `licence status` and a bad key must behave the same way.
- **Bad input:** an invalid snapshots file, or an `--ipa` path that doesn't exist, must exit `2`.

A workflow builds the reference from that commit and runs the harness on every pull request, and the release workflow runs it again before anything is built.

## One library, two shells

The Rust code is one Cargo package with a library and a binary. The library holds everything that decides an answer: reading the project, reading the `.ipa` and `.aab`, the rules, and offline licence checks. The binary is the two ways in: `keelmark check` and the other CLI commands, and `keelmark mcp`.

![Two shells over one library. keelmark check uses project::read, which may run the project's own Expo CLI. keelmark mcp uses project::read_static, which never runs project code. Both call the same check function, backed by builds.rs, engine.rs and licence.rs.](https://dustindoan.vercel.app/blog/keelmark-rust-rewrite/diagrams/2.png)

*The CLI and the MCP server call the same check function. Only how they read an Expo project differs.*

The MCP server is small. Its one tool takes a project folder or a snapshots file and calls the same `check()` function as the CLI:

```rust
#[tool(
    description = "Check an app folder and its latest IPA/AAB or supplied snapshots. Read-only. Returns findings and skipped checks."
)]
fn run_check(
    &self,
    Parameters(r): Parameters<Request>,
) -> Result<CallToolResult, rmcp::ErrorData> {
    if r.project_dir.is_none() && r.snapshots_path.is_none() {
        return Ok(CallToolResult::error(vec![Content::text(
            "Pass projectDir (the app folder) or snapshotsPath.",
        )]));
    }
    Ok(match check(
        Check {
            project: r.project_dir,
            snapshots: r.snapshots_path,
            ..Default::default()
        },
        true, // called from MCP
    ) {
        Ok(data) => CallToolResult::success(vec![Content::text(format!("{data:#}"))]),
        Err(e) => CallToolResult::error(vec![Content::text(e)]),
    })
}
```

That `true` is the one place the two shells differ, and I changed it on purpose.

## What changed on purpose

**The MCP server no longer runs your project's code.** To see the purpose strings that Expo config plugins add, the CLI runs your project's own Expo CLI (`expo config --type introspect`). That runs JavaScript from the project. That's fine when you type `keelmark check` in a folder you trust. It's not fine as a side effect of an agent calling a tool. In the TypeScript version, the MCP tool took the same path as the CLI.

In 0.4.0 the MCP server only reads `app.json`, and says so in the result: config plugins didn't run, so strings they add are missing, and you can install dependencies and run the CLI for the full picture. If the project has an `app.config.ts` or `app.config.js`, there is nothing safe to read statically, so it stops and asks you to run `keelmark check` from a trusted project folder. When the CLI does run Expo, it runs it offline, with telemetry off, a 60-second limit and a 32 MiB cap on what Expo can print.

**A build passed by hand has to belong to the app.** If you pass `--ipa` or `--aab` for a different app, Keelmark now exits `2` instead of comparing two unrelated things. Builds it finds by itself are still just skipped when they don't match.

**Build settings in purpose strings match their expanded value.** This one came straight from Inkly. Its Info.plist said `Allow $(PRODUCT_NAME) to access your camera`, and the built app says `Allow Inkly to …`. The purpose string rule, AP-031, now treats each `$(…)` or `${…}` in the project as a wildcard before comparing:

```rust
fn same_after_settings(project: &str, built: &str) -> bool {
    static TOKEN: LazyLock<Regex> =
        LazyLock::new(|| Regex::new(r"\$\([^)]*\)|\$\{[^}]*\}").unwrap());
    if project == built {
        return true;
    }
    if !TOKEN.is_match(project) {
        return false;
    }
    let pattern = TOKEN
        .split(project)
        .map(regex::escape)
        .collect::<Vec<_>>()
        .join(".+?");
    Regex::new(&format!("(?s)^{pattern}$")).is_ok_and(|r| r.is_match(built))
}
```

A real mismatch still fails, because the text around the placeholder has to match exactly.

**Android files are parsed, not searched.** In an `.aab`, the manifest is stored as a protocol buffer, so the Rust reader decodes only the small part of aapt2's `Resources.proto` it needs with `prost`. A project's `AndroidManifest.xml` is now parsed as XML with `roxmltree`.

Not all of these can be checked against the old build. The placeholder matching, and exiting `2` for an unreadable `--ipa` or `--aab`, landed in TypeScript first, in `31390c7`, which is why that commit is the reference. The other changes came after the port, so Rust tests cover them instead: a build for another app fails, an identifier from a committed native folder wins over the Expo config, and malformed manifest XML fails instead of being half read.

## Keeping the binary small

Most of the size work is in `Cargo.toml`:

```toml
[dependencies]
zip = { version = "2", default-features = false, features = ["deflate"] }
tokio = { version = "1", features = ["rt", "io-std"] }
rmcp = { version = "0.8", features = ["transport-io"] }
# clap, serde_json, plist, prost, roxmltree, ed25519-dalek, …

[profile.release]
opt-level = "z"
lto = true
codegen-units = 1
strip = true
```

The `zip` crate only gets deflate, because that's all an `.ipa` or `.aab` needs. Tokio only gets a single-thread runtime and stdio, because the MCP server talks over stdin and stdout and does nothing else. I compared `opt-level = "s"` and `"z"` on the same build: gzipped, the Mac binary was 1,297,405 bytes at `s` and 1,170,887 at `z`, so `z` stays. Both Linux builds link statically against musl, so they don't depend on the host's glibc.

![Compressed download per platform. 0.3.1 with Bun: macOS arm64 38.6 MiB, macOS x64 41.6, Linux arm64 48.9, Linux x64 49.1, Windows x64 52.1, Claude Desktop bundle 81.4. 0.4.0 Rust candidates, unsigned: 1.13, 1.20, 1.26, 1.34, 1.21 and 2.42 MiB.](https://dustindoan.vercel.app/blog/keelmark-rust-rewrite/diagrams/3.png)

*0.3.1 release archives against the unsigned 0.4.0 candidates from my local rehearsal.*

The candidates are between 1.13 and 1.34 MiB per platform, and 2.42 MiB for the Claude Desktop bundle. That is about 3% of the 0.3.1 downloads, and well under the 5 and 10 MiB budgets. Two caveats: these builds aren't signed yet, and the Windows number comes from a cross-build with Zig on my Mac, while the release builds Windows with MSVC on GitHub. The release workflow measures the real files again before publishing.

## It also starts faster

I didn't port for speed, but it's the part you notice when an agent calls the tool many times in a session. I timed seven fresh runs of each command on my Mac and took the median.

![Median of seven runs on Apple Silicon. keelmark --version: Node 63.7 ms and 62.9 MiB peak memory, Rust 6.4 ms and 5.8 MiB. keelmark check --project expo-static --json: Node 73.3 ms and 66.6 MiB, Rust 8.2 ms and 8.1 MiB.](https://dustindoan.vercel.app/blog/keelmark-rust-rewrite/diagrams/4.png)

*Time to exit and peak memory, compiled TypeScript on Node 22 against Rust.*

Read these with care. The baseline is the compiled TypeScript from `31390c7` running on Node 22, not the Bun binary that 0.3.1 ships, because my locally built Bun binary was killed (exit 137) before it could print its version. The OS file cache wasn't cleared between runs, and these numbers are from before the Android manifest parser change. They tell you the order of magnitude, not a benchmark.

## Releasing without a beta tag

Since any `v` tag publishes, the release workflow now has two modes. Started by hand, it runs a full signed rehearsal and keeps the files as a private build artifact. Pushed as a tag, it does the same steps and then publishes.

![Release gates in order: compatibility check against the TypeScript reference, cargo test and build on five targets, sign and notarize the Mac builds and smoke test each one, pack the bundle and check sizes against 5 and 10 MiB, write checksums, then publish only on a pushed v0.4.0 tag.](https://dustindoan.vercel.app/blog/keelmark-rust-rewrite/diagrams/5.png)

*Every step runs in a rehearsal. Only a pushed tag publishes.*

A few details from the workflow that I'd copy into any CLI release:

- **The version is checked, not assumed:** the tag without its `v` has to equal the version in `Cargo.toml`, and the built binary's `--version` has to print exactly that, for the CLI and the MCP server.
- **Every platform gets a smoke test:** the binary checks the demo, a Swift app, a Kotlin app, the Expo app with its builds and a folder that isn't an app, each must exit with the expected code, and an MCP session has to start, list its tool and shut down cleanly. 0.3.1 only ran its smoke test on two of the five platforms.
- **The size gate runs on the packed files:** after signing and after the Claude Desktop bundle is packed, so the number is what people download.
- **Rehearsal files expire:** build artifacts are kept for a day and a rehearsal for a week, so repeated rehearsals don't fill the account's GitHub Actions storage.

## What's left before 0.4.0

The port passes the comparison and the size budget on my machine. Before I push the tag, these still have to happen:

- Test the signed Claude Desktop bundle on both Apple Silicon and Intel Macs.
- Test the real release files on Windows and Linux, and confirm the oldest Linux kernel it runs on.
- Rehearse a rollback: rebuild 0.3.1's TypeScript workflow from `31390c7` and check it still works with existing config and licences.
- Write down the known differences. One is sort order: Rust sorts finding IDs in lowercase lexical order, which can differ from the TypeScript build for non-ASCII keys.

Then the Rust source goes to the public repo with the release, under the same MIT licence as the rest of the CLI.

## Try it

You can install 0.3.1 now, and 0.4.0 will replace it through the same installer and Homebrew tap. `keelmark check --demo` runs on a built-in sample with a planted problem, and `claude mcp add keelmark -- keelmark mcp` adds the MCP server to Claude Code.

```bash
brew install dustindoan315/keelmark/keelmark
keelmark check --demo
```

The code and issues are on [GitHub](https://github.com/DustinDoan315/keelmark-cli), and install steps for macOS, Linux and Windows are on [keelmark.dev](https://keelmark.dev). If you maintain a CLI on Bun or Node and have weighed the same move, I'd like to hear how it went: [get in touch](https://dustindoan.vercel.app/contact).
