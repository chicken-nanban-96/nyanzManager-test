# にゃんまね 一括置き換え版（ver.32対応）

Source: 38ff1663829b529883eac60a69d73a948524b010
CI: https://github.com/chicken-nanban-96/nyanzManager/actions/runs/51729363324

既存 LIVE GAS の Code.gs 全文をこの版に置換して保存し、同じ Web アプリデプロイを更新する。初期化、招待や認証情報の再設定、既存バックアップの削除、別URL発行は不要。

最初は所有者の実行画面で showNyanzReleaseStatus を実行。ログを確認するまでは、移行開始・HTTP再開・旧データ削除を行わない。既存の処理を重複開始しない。

- 現行世代の退避照合: showNyanzFreshBackup / startNyanzFreshBackup（未開始時のみ）
- 別領域復元の証跡: startNyanzPortableRestore（未実行・未完了時のみ、既存復元先を上書きしない）
- 隔離性能試験: showNyanzRecordTrial / startNyanzRecordTrial（未開始時のみ）
- 移行ゲート: 実Drive性能試験合格、同一HEADの独立退避、復元証跡一致、HTTP停止。条件未達なら現行形式を保持。
- 画像・PDF・動画のサムネイル確認は通常サービス再開後に行う。
- 画面の個別操作を確認した後に、おいちゃんの招待・共有確認を行う。

実GAS、Drive、iPhoneの速度と本番データはこのコード配布では検証されない。旧HEADを無条件に戻すと新規編集を失うため行わない。
