import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { coast } from "./land";
import { flightAt, stops } from "../src/shared/season";
import { animated, award, find, icon, layout } from "./ui";
import { pixel } from "./sprites";
import { snow } from "./weather";
import { tone } from "./sound";
import "./santa-tracker.css";

layout("Santa Tracker");
snow();
const last = stops.length - 1;
const play = find<HTMLButtonElement>("#play-btn");
const menu = find<HTMLSelectElement>("#stops");
const seek = find<HTMLInputElement>("#seek");
const speed = find<HTMLSelectElement>("#speed");
const sync = find<HTMLButtonElement>("#sync");
const map = L.map("map", {
  crs: L.CRS.EPSG4326,
  zoomSnap: 0,
  minZoom: -1,
  maxZoom: 6,
  scrollWheelZoom: false,
  attributionControl: false,
  zoomAnimation: false,
  fadeAnimation: false,
  markerZoomAnimation: false,
  maxBounds: [
    [-130, -245],
    [140, 245],
  ],
  maxBoundsViscosity: 1,
});
L.control
  .attribution({ prefix: false })
  .addTo(map)
  .addAttribution(
    '<a href="https://leafletjs.com/">Leaflet</a> · <a href="https://www.naturalearthdata.com/">Natural Earth</a>',
  );
const overview = () =>
  map.fitBounds(
    [
      [-48, -180],
      [90, 180],
    ],
    { padding: [24, 30], animate: false },
  );
overview();
L.geoJSON(coast, {
  interactive: false,
  style: { color: "#68b1c1", weight: 1, fillOpacity: 1, fillColor: "#205175" },
}).addTo(map);
const points = stops.map(({ lat, lng }) => L.latLng(lat, lng));
L.polyline(points, {
  color: "#f1f2ff",
  weight: 2,
  opacity: 0.7,
  dashArray: "4 6",
  interactive: false,
}).addTo(map);
const trail = L.polyline([], {
  color: "#ffd865",
  weight: 3,
  interactive: false,
}).addTo(map);
const sleigh = L.marker(points[0], {
  interactive: false,
  keyboard: false,
  zIndexOffset: 1000,
  icon: L.divIcon({
    html: pixel("santa", 36),
    iconSize: [36, 36],
    iconAnchor: [18, 27],
    className: "santa-marker",
  }),
}).addTo(map);
const date = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
find("#schedule").textContent =
  `Santa takes off ${date(stops[0].arrivalTime)} and returns ${date(stops[last].arrivalTime)}. Play the route anytime or follow the clock.`;

const markers = stops.slice(0, last).map((stop, i) => {
  const marker = L.marker(points[i], {
    title: stop.city,
    alt: stop.city,
    icon: L.divIcon({
      className: "waypoint",
      iconSize: [28, 28],
      html: "<span></span>",
    }),
  })
    .addTo(map)
    .bindTooltip(stop.city);
  marker.getElement()?.setAttribute("aria-label", "Visit " + stop.city);
  marker.on("click", () => jump(i));
  return marker;
});

// London and Paris nearly coincide at world scale. Separate nearby targets
// in screen pixels and draw a short leader back to each true coordinate.
function spaceMarkers() {
  const original = markers.map((marker) =>
    map.latLngToLayerPoint(marker.getLatLng()),
  );
  const centers = original.map((p) => p.clone());
  for (let pass = 0; pass < 12; pass++) {
    let changed = false;
    centers.forEach((a, i) => {
      for (const b of centers.slice(i + 1)) {
        const dx = Math.abs(a.x - b.x),
          dy = Math.abs(a.y - b.y);
        if (dx >= 29 || dy >= 29) continue;
        const axis = dx >= dy ? "x" : "y";
        const gap =
          Math.ceil((29 - Math.max(dx, dy)) / 2) * (a[axis] > b[axis] ? 1 : -1);
        a[axis] += gap;
        b[axis] -= gap;
        changed = true;
      }
    });
    if (!changed) break;
  }
  markers.forEach((marker, i) => {
    const { x, y } = centers[i].subtract(original[i]);
    const el = marker.getElement()!;
    el.style.translate = x + "px " + y + "px";
    el.style.setProperty("--length", Math.hypot(x, y) + "px");
    el.style.setProperty("--angle", Math.atan2(-y, -x) + "rad");
  });
}
spaceMarkers();
map.on("zoomend", spaceMarkers);
stops.forEach((stop, i) => {
  menu.add(
    new Option(
      `${i + 1}. ${stop.city}${i === last ? " · Return" : ""}`,
      String(i),
    ),
  );
});

type Mode = "clock" | "playing" | "paused";
let mode: Mode = "clock";
let position = 0,
  current = -1,
  frame = 0,
  previous = 0;

function show(p: number) {
  position = Math.min(last, Math.max(0, p));
  const i = Math.floor(position);
  const next = stops[i + 1];
  const stop = stops[i];
  const f = next && animated() ? position - i : 0;
  const loc = L.latLng(
    stop.lat + f * ((next?.lat ?? 0) - stop.lat),
    stop.lng + f * ((next?.lng ?? 0) - stop.lng),
  );
  sleigh.setLatLng(loc);
  trail.setLatLngs([...points.slice(0, i + 1), loc]);
  seek.value = String(position);
  seek.setAttribute(
    "aria-valuetext",
    stop.city + (next ? " to " + next.city : " · Home"),
  );
  if (current === i) return;
  current = i;
  if (!map.getBounds().pad(-0.08).contains(loc))
    map.panTo(loc, { animate: false });
  find("#city").textContent = stop.city;
  find("#arrival").textContent = stop.country + " · " + date(stop.arrivalTime);
  find("#fact").textContent = stop.funFact.replace(/^\S+\s/, "");
  find("#total-deliveries").textContent = stop.deliveries.toLocaleString();
  find("#current-stop").textContent = `Stop ${i + 1} of ${stops.length}`;
  find("#next-city").textContent = next
    ? "Next · " + next.city
    : "Journey complete";
  menu.value = String(i);
  markers.forEach((marker, j) =>
    marker.getElement()?.classList.toggle("visited", j <= i),
  );
  if (mode === "playing") tone(74 + (i % 7));
  if (i === last && mode === "playing") award("flight");
}
function controls() {
  const clock = mode === "clock";
  sync.disabled = clock;
  sync.textContent = clock ? "Clock on" : "Use clock";
  const phase = flightAt().phase;
  find("#status").textContent = clock
    ? phase === "waiting"
      ? "Awaiting takeoff"
      : phase === "home"
        ? "Back home"
        : "In flight"
    : position >= last
      ? "Back home"
      : mode === "playing"
        ? "Replay in flight"
        : position > 0
          ? "Replay paused"
          : "Ready for takeoff";
  play.innerHTML =
    mode === "playing"
      ? icon("Pause") + " Pause"
      : icon("Play") +
        (clock && phase === "flying"
          ? "Play replay"
          : position === last
            ? "Play again"
            : position === 0
              ? "Start journey"
              : "Resume");
}
function jump(p: number) {
  cancelAnimationFrame(frame);
  mode = "paused";
  show(p);
  controls();
}
function step(now: number) {
  const dt = Math.min(150, now - previous);
  previous = now;
  show(position + (dt * Number(speed.value)) / 3500);
  if (position === last) jump(last);
  else frame = requestAnimationFrame(step);
}
function clock() {
  if (mode !== "clock") return;
  show(flightAt().position);
  controls();
}
play.onclick = () => {
  if (mode === "playing") {
    jump(position);
    return;
  }
  if (mode === "clock" || position >= last) show(0);
  mode = "playing";
  controls();
  previous = performance.now();
  frame = requestAnimationFrame(step);
};
sync.onclick = () => {
  cancelAnimationFrame(frame);
  mode = "clock";
  clock();
};
find("#reset-btn").innerHTML = icon("RotateCcw");
find("#reset-btn").onclick = () => {
  jump(0);
  overview();
};
find("#overview").innerHTML = icon("MapPinned");
find("#overview").onclick = () => overview();
menu.onchange = () => jump(Number(menu.value));
seek.max = String(last);
seek.oninput = () => jump(seek.valueAsNumber);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && mode === "playing") jump(position);
  else clock();
});
new ResizeObserver(() => {
  map.invalidateSize();
  overview();
}).observe(find("#map"));
setInterval(clock, 1000);
clock();
