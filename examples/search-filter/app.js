import * as logic from "./logic.js";
import { startSampleUi } from "../sample-ui.js";

startSampleUi({
  logic,
  draftMessage: "検索条件を下書きしました。検索はまだ実行していません。",
  successMessage: "人が通常UIで確認し、検索を実行しました（ローカル模擬）。",
});
