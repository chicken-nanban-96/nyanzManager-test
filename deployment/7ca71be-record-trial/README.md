# 記録単位保存の所有者試験版

Source: 7ca71be267684e3664068e4bb3e0404d8fac0a53
CI: https://github.com/chicken-nanban-96/nyanzManager/actions/runs/51712903033 (42/42 groups passed)

This candidate contains code only. No actual cat records, tokens, keys, or private Drive IDs.

1. Existing NyanzManager-LIVE Apps Script editor: replace Code.gs with this complete Code.gs and save. Do not deploy a new web version yet. Keep existing script properties and existing live HEAD unchanged.
2. Run startNyanzRecordTrial. It uses only a separate owner-private RecordTrial folder and prefixed properties; existing live data and HTTP flags remain untouched. The trial runs in bounded trigger steps. showNyanzRecordTrial shows state and measured durations. Do not run activation while trial is incomplete or failed.
3. Report TRIAL_COMPLETE and measured timings. This is the first real GAS/Drive measurement, not OAuth network latency. If update/create exceeds five seconds, keep current live format and review.
4. Final migration only after same-generation independently verified portable backup and explicit authorization. Do not start it yet. No existing public page has been switched.

The prior web deployment remains active until an explicit new version is deployed. Existing editor-based time triggers may execute saved code; backup batching is compatible with the original backup checkpoint.
