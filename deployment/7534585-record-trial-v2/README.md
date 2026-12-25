# 記録保存方式の再試験用・全置換GAS（本番切替ではない）
ソース: 75345854cc67c4e24c3a37da2f7c7d8646a07264
CI: https://github.com/chicken-nanban-96/nyanzManager/actions/runs/51736257821 （全工程成功、合成42/42、schema8と旧形式のブラウザ各26項目）
- 既存Code.gsを全置換して保存する場合も、現在の本番Webアプリの再デプロイは不要。既存の設定、Setup.gs、実データを消さない。
- 利用再開が必要なら先に既存の enableNyanzLive を使用。本番停止は再試験に不要。
- showNyanzReleaseStatus は状態確認用。startNyanzRecordTrial は独立した架空データ領域でschema7とschema8の実測、Driveメソッド別時間の計測を行う。試験終了後 showNyanzReleaseStatus で数値確認。
- 旧試験v1はschema5と8の比較だった。新試験は実測未実行。速度退行または5秒超過なら移行拒否。データ量・実際のOAuth時間・大きな原本の速度は別途課題。
- 独立退避のファイルと完了マーカーの存在は確認済みだが、論理整合性・別root復元の実GAS結果は未確認。verifyNyanzPortableBackup と startNyanzPortableRestore は別作業。元世代と現在HEADが異なる場合、既存退避は上書きせず切替前に最新世代を改めて退避する必要がある。
- startNyanzFreshBackup / startNyanzRecordMigration / activateNyanzRecordMigration は今は実行しない。
- 実データ変更・本番デプロイ・公開ページ切替は本パッケージ作成では行っていない。
