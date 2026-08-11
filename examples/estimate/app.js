import * as logic from "./logic.js";
import { startSampleUi } from "../sample-ui.js";

startSampleUi({
  logic,
  draftMessage: "見積もり条件を下書きしました。依頼はまだ送信していません。",
  successMessage: "人が通常UIで確認し、見積もり依頼を送信しました（ローカル模擬）。",
});
