# 新しい独立バックアップへの切替・完全版

Source: 7ba567108013e45e9e1a654960e2141f2c152987
CI: https://github.com/chicken-nanban-96/nyanzManager/actions/runs/51717822638

1. Replace all of the existing Code.gs with this complete Code.gs. Save. No deployment yet.
2. Run startNyanzFreshBackup once when ready to temporarily stop app access. It pins the live HEAD, pauses the old scheduled backup and creates an independent verified portable archive. Trial progress remains intact; BUSY is retried by a one-minute trigger.
3. The old partial backup and checkpoints remain untouched. FRESH_BACKUP_VERIFIED is the completion code. The ordinary backup screen is not yet linked to the portable archive.
4. Do not activate the record migration until the trial result is checked. To abandon migration and resume the old service, use resumeNyanzLegacyBackup. Do not manually delete the live source or backup folder.
