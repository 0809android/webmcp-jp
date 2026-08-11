import * as logic from "./logic.js";
import { startSampleUi } from "../sample-ui.js";

startSampleUi({
  logic,
  draftMessage: "候補日時を下書きしました。予約はまだ確定していません。",
  successMessage: "人が通常UIで確認し、予約を確定しました（ローカル模擬）。",
});
