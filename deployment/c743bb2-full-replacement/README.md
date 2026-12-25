# にゃんまね ver.31 対応・GAS 一括置き換え版

Source: c743bb29076eb426aff97a0b8a2a3a44ce3bcbde
自動試験: https://github.com/chicken-nanban-96/nyanzManager/actions/runs/51726564868 （全工程合格）

対象は既存 NyanzManager-LIVE の同一GASプロジェクト。同じスクリプトと保存先を使う。初期化・移行原本再取込・認証設定変更・バックアップ削除はしない。

## コード更新と状態確認
- 既存 Code.gs をこのフォルダの Code.gs 全文で置換して保存する。必要な権限は同梱 appsscript.json と比較する（すでに同じなら変更不要）。
- 既存の Web アプリのデプロイを編集し、新バージョンへ更新する。新しいURLは作らない。既存の稼働・停止状態を勝手に変えない。
- `showNyanzFreshBackup` で退避の完了・照合状況を確認する。以前の途中進捗は消さない。旧コードでコピー中だった場合、次の処理結果から新状態表示が更新される。未検証は完了ではない。
- `showNyanzRecordTrial` は比較試験v2の状態。旧方式schema7と新方式schema8を実Driveで比較する。未開始の場合のみ `startNyanzRecordTrial` を1回実行する。試験は別の非公開フォルダで、本番記録・認証・HTTP状態を変更しない。開始後はトリガーで続行する。
- `showNyanzThumbnailWarmup` は確認済みサムネイル数。通常利用再開後に `startNyanzThumbnailWarmup` で分割確認を開始できる。Driveが未提供のプレビューは成功扱いにしない。

## 保存方式切り替え条件
- 現行HEADに対応する一括退避の照合が完了していること、復元試験を確認すること、v2実Drive性能試験で functionalPassed と meetsTarget が true であること。
- 条件を満たすまで `startNyanzRecordMigration` / `activateNyanzRecordMigration` を実行しない。速度が未達なら旧方式のままにする。
- 本番の旧方式を使い続ける場合は、所有者が状況を確認し `resumeNyanzLegacyBackup` で旧方式・定期バックアップを再開する選択がある。ただし退避対象世代が変わったら、移行前に現行世代の独立退避が必要。
- 旧データ・旧バックアップ・途中コピーは復元可能性を確認してから整理する。現時点では削除しない。

画面のみの更新は旧サーバーとの互換性を別途確認。GAS置換・実データ移行・おいちゃんの招待はこの配布だけでは実行されない。
