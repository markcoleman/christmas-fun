import { dailyGift } from "../src/shared/season";
import { find, award, recall, remember, panel } from "./ui";
import { pixel } from "./sprites";
import { chime } from "./sound";

export function gift() {
  const { body, close } = panel("Daily Gift", "gift-panel");
  const now = new Date();
  const { date, title, activity } = dailyGift(now);
  const opened = recall("gift") === date;
  body.innerHTML = `
    <strong class="postmark">${now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</strong>
    <button id="parcel" aria-label="Unwrap your gift">${pixel("gift", 120)}</button>
    <div role="status" id="contents" hidden>
      <h3>${title}</h3><p>${activity}</p>
    </div>
    <button class="action primary" id="unwrap">Unwrap gift</button>
    <small>A new gift arrives at midnight.</small>`;
  const open = find("#unwrap", body);
  const parcel = find("#parcel", body);
  function reveal() {
    if (!opened) {
      remember("gift", date);
      award("gift");
      chime();
    }
    parcel.outerHTML = pixel("heart", 78);
    find("#contents", body).hidden = false;
    open.textContent = "Back to the village";
    open.onclick = close;
    open.focus({ preventScroll: true });
  }
  if (opened) reveal();
  else open.onclick = parcel.onclick = reveal;
}
