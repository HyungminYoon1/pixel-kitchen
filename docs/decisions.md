# Decisions

## D13 — Confirm fixed-key preset writes and erase / 2026-10-13

- Context: systematic edge-test expansion is explicitly authorized for this owned app; parent handles release. New executable tests reproduced 3 Node boundary failures.
- Options: trust return without observing effects / ignore absent samples; redesign storage or scientific model; validate the existing boundary and retain original contracts.
- Decision: E01 no-op setItem and E02 a replaced valid-but-empty readback were reported as successful saves; E03 no-op removeItem reported erasure. Adapter now verifies exact serialized write or null deletion before reporting success.
- Rationale: failure reporting and input rejection must match the actual bounded state. No new schema, retention, achievement rule, backend, physics, stimulus or architecture is introduced.
- Affected files: dist/src/storage.js; test/edge-20261013.test.js; tools/browser-edge-20261013.mjs; docs/edge-cases-20261013.md; docs/verification.md.
- Review: [matrix and exact commands](edge-cases-20261013.md). Storage readback is synchronous best effort, not atomic multi-tab isolation. Fixtures and local Chrome are distinguished from device/live evidence. Remote CI/live remain NOT_RUN; parent integrates/releases.

## D12 — 유효한 시드 적용 후에만 진행 초기화 / 2026-10-13

- Context: 첫 과제 통과 뒤 시드를 비우고 처음부터/다음 과제를 누르면 진행이 막혔습니다. 입력 실패 전에 unlocked를 지우고, 명시적인 적용 시드가 있어도 편집란의 빈 값을 검사했습니다.
- Options: 빈 값을 시드 0으로 취급; 오류 뒤 무조건 초기화; 새 과제를 검증한 뒤 상태 교체.
- Decision: 기본 입력과 이미 적용한 숫자 시드를 구분합니다. 새 challenge 생성이 성공한 뒤에만 진행 잠금·작업 버전·화면을 바꿉니다. 시드로 처음부터는 resetProgress를 요청하고, 다음/기존 과제는 적용 시드를 사용합니다. 실패 시 현재 과제·완료 진행·픽셀을 보존합니다.
- Rationale: 유효하지 않은 입력으로 기존 작업을 잃지 않고 미적용 편집 값이 기존 과제 이동을 막지 않습니다. 시드 0은 여전히 명시적인 유효 값입니다.
- Affected: dist/src/app.js, dist/index.html, tools/browser-validation.js, tools/browser-audit-20261013.js, docs/verification.md.
- Review: browser-validation은 수정 전 진행 보존 검사에서 실패, 수정 후 통과했습니다. 계산/레시피/프리셋/버퍼 수명·취소·BFCache 계약과 목표 생성 알고리즘은 유지합니다. 기존 전체 과제/리소스 브라우저 검증을 다시 실행합니다.
- Learning/provenance: 동일 샘플에서 박스 평균→문턱값과 반대 순서를 비교하고 중간 결과·실제 히스토그램으로 설명하는 절차를 추가합니다. 이미 존재하는 pipeline.test.js의 독립 [0,0,0] 대 [85,85,85] 산술 사례가 비가환성을 검증합니다. 바이트/Canvas 읽기는 [MDN getImageData](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData)를 확인했습니다. 분포별 막대 자동 스케일과 코드의 8-bit/alpha 의미는 그대로입니다.

## D01 — Static, independent implementation

- Context: the user approved implementing all six proposed services and adding them to WEB LAB.
- Options: merge into existing services; backend/Sites hosting; independent static Pages repositories.
- Decision: independent pixel-kitchen repository and public GitHub Pages, pure model separated from rendering, no dependencies or new paid services.
- Rationale: fits the current collection, keeps other releases untouched, supports local model verification.
- Affected: architecture.md, dist, test, tools and .github/workflows/pages.yml.
- Review: additions requiring server state or different hosting need a separate decision.

## D02 — Transient, bounded browser state

- Context: these experiments need configuration, not user accounts or retained visitor records.
- Options: server upload/analytics/history; transient browser memory and deliberate local output.
- Decision: no stored visitor state or uploaded data. Bound all controls and model work. Pixel imports, when applicable, never leave the browser; reject unsupported/oversized files and cap decoded work.
- Rationale: privacy and predictable resource use; no API credential or personal profile required.
- Affected: dist/src/model.js, dist/src/app.js, dist/index.html and optional WebMCP summaries.
- Review: do not add hidden persistence or make medical/real-traffic/benchmark claims from these models. Use GitHub noreply identity for commits.

## D03 — 계산과 조작의 경계

- Context: 설명만 표시하는 데 그치지 않고 조작한 조건에서 실제 결과를 계산해야 합니다.
- Options: 고정 애니메이션/결과 문구; 범위를 제한한 순수 모델과 동일 상태를 읽는 UI.
- Decision: 알파는 보존하고 가장자리 좌표는 경계 픽셀에 고정합니다. 흑백은 Rec.709 계수로 계산합니다. 파일은 8 MB·디코딩 2,400만 픽셀 이내, 계산 화면은 최대 720×480으로 축소합니다. 샘플 복원은 진행 중 읽기의 결과를 취소합니다.
- Rationale: 재현 가능한 검사와 읽을 수 있는 결과를 제공하고 브라우저 자원 사용을 제한합니다.
- Affected: dist/src/model.js, dist/src/app.js, dist/index.html, dist/styles.css and test/model.test.js.
- Review: 입력 파일 자체는 앱에 저장되지 않습니다. 다운로드만 사용자가 명시적으로 실행합니다.

## D04 — Ordered, bounded processing instead of a single filter

- Context: user explicitly requested a local implementation session upgrading the preset-filter toy into a genuine processing lab; only this repository is owned, no new agents or remote writes.
- Options: stacked CSS filters; unlimited full-frame recomputation; Web Worker plus message copies; pure row iterator with bounded ordered buffers.
- Decision: retain the pure calculation/UI boundary. Add kernel, signed X/Y Sobel, combined magnitude and threshold stages; maximum four passes and 40M sample/channel work units validated before allocation. Snapshot stage settings, calculate 16 rows per yield and schedule in the UI. Keep at most four intermediate RGBA results. All passes byte-round/clamp before the next stage, preserving alpha.
- Rationale: actual intermediate pixels, order-dependent nonlinear operations and inspectable gradients require real processing. The iterator makes cancellation available without extra worker/tool infrastructure, and bounds mobile work rather than assuming desktop speed.
- Affected: dist/src/model.js, dist/src/app.js, dist/src/ui.js, dist/index.html, dist/styles.css, test/pipeline.test.js, architecture.md.
- Review: 40M is an accounting budget, not measured CPU instructions; actual-device mobile responsiveness remains NOT_RUN. Any higher size/pass limit must recheck work, memory and cancellation latency. Model alpha semantics include transparent-neighbor RGB; do not claim linear-light or photographic restoration behavior.

## D05 — Seeded reconstruction, progressive constraints and honest error

- Context: selecting a known preset does not require reconstructing a processing rule. Objectives should teach flat-region invariance, point spread, gradient sign and noncommuting order.
- Options: subjective similarity score; guessed/fixed progress numbers; immediate preset answers; calculated synthetic targets with exact byte metrics and constrained progression.
- Decision: pure challenges.js generates 192x128 seeded noisy scenes and targets from hidden bounded pipelines. Five levels progress from bias through symmetric averaging, signed gradients, threshold order and a four-stage directional edge map. Seeds also vary average coefficients, gradient settings, threshold and final averaging direction. Hide presets in challenges, expose explicit constraints and hypotheses, and require both MAE and RMSE limits plus zero alpha error. Progress and previous attempt error stay only in page memory. A new seed resets progression; pending seed input is labelled and cannot silently change the current target.
- Rationale: observable RGB/point-spread/gradient evidence plus intermediate comparison supports reasoning. MAE and RMSE measure actual byte differences without pretending to validate visual perception. Equivalent admissible pipelines may pass; identifying the unique generating coefficients is not guaranteed.
- Affected: dist/src/challenges.js, dist/src/app.js, dist/index.html, test/pipeline.test.js, README.md.
- Review: thresholds are educational tolerances, not a calibrated statistic. No claim of recovered lost details. Seeds reproduce within this implementation; disclose algorithm changes if targets change. Source-visible solutions are expected in a static learning app, not anti-cheat security.

## D06 — Explicit invalidation, one local decoder and comparison semantics

- Context: async decoding/calculation can finish after a control edit or sample/challenge change. Showing/exporting stale results would give misleading scores and retain unnecessary resources.
- Options: retain previous result with implicit updates; force page reload; invalidate versions and gate export/comparison on a complete current result.
- Decision: clear output previews and metrics on pipeline edits; only current complete output can export. Explicit calculation/import cancellation and pagehide invalidate pending work. Reject concurrent decoders; close every completed bitmap, including stale/oversized ones. Preserve 8 MiB/24MP limits and resize cap. Wipe compares a selected intermediate stage against source/target; inspector uses that selected editing stage's real input. Preserve aspect ratio and subtract canvas borders for pixel coordinates.
- Rationale: bounded in-memory buffers and current-state evidence; no upload, storage, new runtime dependency, backend or network access. PNG is only a deliberate local download. Native decoder completion cannot be forcibly stopped; document the postdecode size-check limitation.
- Affected: dist/src/app.js, dist/src/ui.js, dist/index.html, dist/styles.css, tools/browser-smoke.js, tools/browser-limits.js, .gitignore.
- Review: controlled-delay and synthetic-dimension browser cases are test doubles, not real 25MP decoding evidence. Browser PNG premultiplication/color decoding may change hidden RGB; model alpha tests and actual browser-alpha evidence are separate. Generated QA files are local ignored artifacts, not shipped assets.

## D07 — Independent verification and local-only delivery

- Context: existing tests mostly compared model convolution with its own inspector; this is not an independent arithmetic check. This session explicitly forbids commit/push/deploy/remote writes/new agents.
- Options: reuse production calculations for expected results; external fixture/images or runtime packages; hand-derived fixtures plus a separate scalar oracle and cached local browser tooling.
- Decision: add explicit half-to-even byte reference, hand-derived Sobel ramp and error fixture, independent pipeline reconstruction across four seeds and five objectives, budget/cancellation tests, and local Chromium interaction checks. Use cached Playwright offline, no generated photo assets or copied code. Extend static checks to local module references, pure-model boundaries, forbidden network/storage APIs and UTF-8 without BOM / CRLF. Document LOCAL, BROWSER_LOCAL, test-double and NOT_RUN separately. No changes to hosting workflow and no Git publication.
- Rationale: independently calculated expectations catch shared model/inspector mistakes; browser checks establish actual UI/download behavior without claiming live deployment.
- Affected: test/pipeline.test.js, tools/check.mjs, tools/browser-smoke.js, tools/browser-limits.js, docs/verification.md, README.md, .gitignore.
- Review: external CI/live, other browser engines, real touch devices, predecode memory bounds and perceptual validation are NOT_RUN. Browser QA entrypoints are optional tooling; runtime and npm test/check still have no external package dependency.

## D08 — Safe fresh workspace after actual BFCache return

- Context: on integration 127.0.0.1:4178, normal WEB LAB navigation and browser back produced pagehide.persisted=true / pageshow.persisted=true. The same document returned with source/challenge=null: running failed image validation and the visible hint button threw a null-objective error. Default Playwright initially masked this by disabling BFCache.
- Options: retain previous image/progress for cached return; reload the whole page; explicitly discard transient pixels and initialize a fresh synthetic challenge on persisted pageshow.
- Decision: on pagehide, close the current row iterator, invalidate calculation/import versions, drop image/target references, clear file input and inspector text, and resize all canvases to 1x1 to discard backing pixels. On persisted pageshow, reset progress and the seed control and start level 1 with seed 17; re-register optional page tools using a new lifecycle. Do not restore private files, former pipelines or progress. Normal non-persisted loading keeps its existing initialization. No change to the hidden seed input handler or unrelated services.
- Rationale: a BFCache document needs working data after pagehide cleanup, but retaining/recovering private photos would exceed the transient-data boundary. Explicit reinitialization is small and avoids a new request/reload loop. Keeping/closing the iterator also releases suspended calculation buffers; version checks stop late work from changing the new workspace.
- Affected: dist/src/app.js, tools/browser-bfcache.js, README.md, docs/decisions.md, docs/verification.md. Only ignored output/playwright/bfcache.config.json changes the test browser's default flag; no server/helper or other app changes.
- Review: real local-link BFCache roundtrips and imported synthetic PNG disposal are verified; the in-flight cancellation case uses controlled scheduling and is labelled a test double. Native pending decode still obeys one-decoder/version/close rules; no forced decoder abort or secure memory erasure is claimed. Firefox/WebKit and live deployment remain NOT_RUN.

## D09 — Explicit bounded settings persistence / 2026-10-09

- Context: user explicitly authorizes recipe JSON interchange and local saved presets, while prohibiting image bytes/file paths and retaining pure models/no network. This supersedes only D02/D06/D07's blanket prohibition on persistence; pixel lifecycle/privacy rules remain.
- Options: image/history snapshots; arbitrary named user records; strictly typed numbered filter settings at one device-local key.
- Decision: pure recipe.js validates v1/model tag, exact fields and stage/model bounds; 8 KiB recipes, max 4 stages. storage.js exclusively reads/writes pixel-kitchen-presets-v1, exact versioned envelope, max 8 numbered slots/64 KiB. No names, seeds, pixel/file data or timestamps. Validate before write/application, check current-image 40M budget before replacing settings, and clone values. Save/import/load/export work only in the free lab; deletion remains accessible everywhere. Explicit deletion/erase, corrupt-data recovery and storage failures are visible. No automatic saves or expiry. Concurrent tabs use last successful write and refresh via storage events.
- Rationale: reusable settings require no retained image/profile. A fixed schema and key make the exception reviewable while excluding private file metadata and unknown payloads.
- Affected: dist/src/recipe.js, storage.js, app.js, dist/index.html, tools/check.mjs, test/recipe.test.js, architecture.md, README.md.
- Review: version the model tag if byte semantics change. Do not infer image work eligibility from image-free validation alone. Browser storage may be denied/evicted; user controls clear only this app's preset key. Presets are not encrypted or multi-tab transactions; no account/cloud storage is introduced.

## D10 — No durable gallery achievement record

- Context: approved cross-app key web-lab-progress-v1 may summarize actual durable independent achievements only; initial/example/import processing must not count.
- Options: invent completion for recipe/import actions; persist a new challenge campaign; leave the app without a completion summary.
- Decision: preserve the existing transient five-objective campaign. Do not publish/read a gallery summary, since no durable independent achievements are implemented. No generic summary writer/whitelist copy is necessary for this app. Preset erase never touches the gallery key or other repositories.
- Rationale: saving a setting is not solving an objective. Adding achievement retention is unnecessary for this settings-focused request and would alter campaign lifecycle.
- Affected: architecture.md, docs/decisions.md, README.md, test/recipe.test.js (cross-app erase isolation).
- Review: if achievement persistence is separately introduced, derive counts from validated real passes and adopt the main integration allowlist/contract. No ranking.

## D11 — Actual histogram and concise controls

- Context: user asks for useful mobile preview/histogram controls and removal of marketing/repeated UI wording, retaining objectives/privacy/provenance.
- Options: decorative distribution; statistics from cached stale output; bounded pure bins from current source/target/selected output.
- Decision: add true 256-bin gray/R/G/B/alpha histograms, explicit image/channel selectors, transparent-pixel semantics and text counts. Clear pending output distributions. Preview selection and mobile execution use the existing calculation; mobile previews precede editor controls. Shorten headings/filter names/status text while keeping constraints, formulas, image privacy and error semantics. Keep five targets, tolerances, legal solution inputs and seed algorithm unchanged.
- Rationale: current computed pixels provide useful comparisons without fictional state, added network or user-data retention.
- Affected: dist/src/model.js, challenges.js, app.js, dist/index.html, styles.css, test/recipe.test.js, browser QA selectors.
- Review: main agent owns browser interaction/screenshots and live integration. Pure histogram tests do not establish mobile-device layout/performance.

## 2026-12-24 · 프리셋 식별과 선택 삭제

저장 형식에 이름을 추가하면 기존 파일과 호환되지 않는다. dist/src/app.js에서 검증된 커널의 계수, 나누기, 보정값, 흑백 여부로 내장 필터명을 찾아 표시한다. 확인 중 같은 번호가 다른 설정으로 바뀔 수 있어 dist/src/storage.js에서 확인창을 열 때 본 목록과 현재 목록이 일치할 때만 삭제한다. 목록 변경과 사용자 편집 필터를 함께 점검한다.

## 2026-12-25 · 단계 전환과 입력 중인 숫자

단계 추가와 목록 이동에서 입력값 처리 방식이 달랐다. dist/src/app.js에서 같은 단계를 다시 누르면 편집을 유지하고, 다른 단계로 이동할 때는 기존 검증을 거쳐 반영한다. 임시 값을 별도로 저장할 필요가 없고 검증에 실패해도 화면의 값을 고칠 수 있다. 유효한 숫자, 빈칸과 허용 범위 밖의 값을 확인한다.

## 2026-12-31 · 프리셋 번호 배정과 입력 보호

두 탭이 같은 빈 번호를 차지할 수 있다. 프리셋마다 키를 추가하는 방안은 기존 저장 형식과 한도 처리가 달라진다. `dist/src/app.js`에서 Web Lock을 지원하는 경우 기존 프리셋 키로 저장과 삭제를 순서대로 실행한다. `dist/src/storage.js`가 최신 목록에서 빈 번호를 배정하는 방식과 8개 한도는 유지한다. 미지원 환경에서는 동시 저장이 충돌할 수 있다. 두 슬롯이 남은 경우와 한 슬롯만 남은 경우, 필터 교체 취소 후 입력 보존을 확인한다.
