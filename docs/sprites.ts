// Hand-plotted sprites. One character equals one pixel in both the village and arcade.
const colors: Record<string, string> = {
  k: "#171437",
  b: "#663143",
  c: "#ab5532",
  t: "#e88c48",
  s: "#ffc291",
  p: "#ff8292",
  r: "#fa3644",
  d: "#b2153c",
  m: "#7b1842",
  w: "#fffdf1",
  i: "#c3e6ff",
  l: "#7ea3e4",
  n: "#3852a1",
  y: "#ffe35d",
  a: "#ffac26",
  o: "#df651d",
  g: "#27d594",
  e: "#09816c",
  f: "#095265",
  u: "#9157da",
};
const art = {
  santa: `
......kkkkkk
....kkrrrrrrkk
...krrrppprrrrk
..krrrppprrrddk
.krrrdrrrrrrdddk
.krddrrddddddddk
kwwwkwwwwwwwwwwwk
kwiikwwwwwwwwwwik
.kk.kissssssssik
...kwsskksskksswk
...kwsskksskksswk
...kwppssrrssppwk
...kiwwwwwwwwwwik
....kiwwwbbwwwik
....kkiwwwwwwikk
......kiwwwwik
.......kkkkkk`,
  gift: `
...kkk....kkk
..kyyyk..kyyyk
..kawyykkyyak
...kaayyyyaak
.kkkkkkkkkkkkkk
kprrrrryyrrrrrrk
krrrprryyrrrrrdk
kddddddaaddddddk
.kkkkkkkkkkkkkk
.krprrryyrrrddk
.krprrryyrrrddk
.krrrrryyrrrddk
.krrrrryyrrrddk
.kdddddaadddddk
..kkkkkkkkkkkk`,
  star: `
.......o
......oyo
......oyo
.....owyyo
.....owyyo
oooooyyyyyaoooo
oywwyyyyyyyyyao
.oyyyyyyyyyyao
..oyyyyyyyyao
...oyyyyyyao
...oyyyyyyao
..oyyyyaayyao
..oyyao.oayao
..oao.....oao
..o.........o`,
  mail: `
.kkkkkkkkkkkkkkk
kwwwwwwwwwwwwwwwk
killwwwwwwwwwllik
kwillwwwwwwwlliwk
kwwillwwwwwlliwwk
kwwwillwwwlliwwwk
kwwwwiirrriiwwwwk
kwwwilrrprrliwwwk
kwwilidrdrdiliwwk
kwiliiiddiiiiiilk
killiiiiiiiiiillk
.kkkkkkkkkkkkkkk`,
  heart: `
..kkk...kkk
.krprk.krprk
krwrrrkrprrrk
krprrrrrrrrrk
krrrrrrrrrrdk
.krrrrrrrrdk
..krrrrrrdk
...krrrrdk
....krrdk
.....kdk
......k`,
  tree: `
......y
....aywya
.....aya
....kgggk
...kgewggk
..kegrgeggk
.kefggggayek
...kkeggekk
..kggwggrek
.keeaggggggk
kefgggrggfeek
..kkeggggek
.kgggegggggk
keegyrgggeyek
kffeeeffeeffk
.....ktk
....kccck`,
  bell: `
.....ooo
....oywyo
...ooaaooo
..oyyywyyao
..oywyyyaao
.oywyyyyyaao
.oyyyyyyyaao
.oyyyyyyyaao
oaaaaaaaaaaao
oywwyyyyyyyyo
.ooooooooooo
.....oao
.....ooo`,
  pad: `
...kkkkkk...kkkkkk
..kwwwwwwkkkwwwwwwk
.kwwiiiiiiiiiiiiiwwk
.kiiinniiiiiiiiigiiik
.kinnnnniiiiiriiaiik
kiiiinniiiiiiiiuiiilk
kiiiiinnilllliiiiiilk
kiiiiiiiiiiiiiiiiiilk
klllllkkkkkkkkklllllk
klllnk.........knlllk
knnnk...........knnnk
.kkk.............kkk`,
  hat: `
............rrrrr
.........rrrrrrrrrr
.......rrrppprrrrddr
.....rrrppprrrrdrrrd
....rrpprrrrrddd.drd
...rrprrrrrrrddd..dd
..rrrrrrrrrrrrddd.wwww
..rrrrrrrrrrrrrddwwwwww
.wwwwwwwwwwwwwwwwwwwwii
wwwwwwwwwwwwwwwwwwiiii
wwiiiiiiiiiiiiiiiw
.iiiiiiiiiiiiiiii`,
  sleigh: `
.............rrrr
...........rrrpprrr
..........rrrrrrrrr
.........wwrddddddd
.........wiwwwwwwwww
...t.......wssssksw
..ctt.....wwssssksrr
..cyc...rrwwsppwwww
.cttttc.rrriwwwwww
cttttttcrrrriwwww.ww.....yy
cttttttcrrrrrdddrrwi....yrry
yrrrdttcrrrrddddrr....yrrdd
.yrrrdyrrrrrrddddddyyyrrrd
..yrrrryyyyyyyyyyyyrrrrrd
...yrrrrrrrrrrrrrrrrrrrd
....ydddddddddddddddddy
.....yyyyyyyyyyyyyyyyy....y
.......a..........a......yy
..yyyyyyyyyyyyyyyyyyyyyyyy`,
  deer: `
.........a..a..a
.........aaaa..a
..........a...aa
.........aaaaaa
......tc....ttt
.......ctttttttt
.........ctttwkt
..........cttktttrr
..........ctttsssdr
.........rrrctss
w.......trrycw
sctttttttrcsw
.cttttttttcsw
.cttsttsttcs
..ccccccccc
...cc....cc`,
  coal: `
...kkk
..kllnkk
.klnnnnnk
klnnknnnk
knnkkkknnk
knkkkkkkk
.kkkkkkk`,
};
export type Sprite = keyof typeof art;
const cache = new Map<Sprite, HTMLCanvasElement>();
export function sprite(name: Sprite) {
  const saved = cache.get(name);
  if (saved) return saved;
  const canvas = document.createElement("canvas");
  const rows = art[name].trim().split("\n");
  canvas.width = Math.max(...rows.map((row) => row.length));
  canvas.height = rows.length;
  const brush = canvas.getContext("2d")!;
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (!colors[c]) return;
      brush.fillStyle = colors[c];
      brush.fillRect(x, y, 1, 1);
    }),
  );
  cache.set(name, canvas);
  return canvas;
}

const pixelUrls = new Map<Sprite, string>();
export function pixel(name: Sprite, size = 26) {
  if (!pixelUrls.has(name)) pixelUrls.set(name, sprite(name).toDataURL());
  return `<img alt="" class="pixel" width="${size}" src="${pixelUrls.get(name)}">`;
}

export function paintSleigh(
  ctx: CanvasRenderingContext2D,
  tick: number,
  team = 1,
) {
  const bob = Math.round(0.9 * Math.sin(tick * 0.006));
  ctx.drawImage(sprite("sleigh"), 0, 6 + bob);
  for (let d = 0; d < team; d++) {
    const dx = 36 + 26 * d;
    const phase = tick * 0.015 + d * 2;
    const y = Math.round(2 * Math.sin(phase / 2)) - d * 2;
    // Curved reins and two pairs of legs in opposite phases of a gallop.
    ctx.fillStyle = "#f9ba53";
    for (let i = 0; i < 19; i++) {
      const t = i / 19;
      const from = d ? y + 13 : 15 + bob;
      ctx.fillRect(
        dx - 11 + i,
        Math.round(from + (y + 10 - from) * t + 2 * Math.sin(t * Math.PI)),
        1,
        1,
      );
    }
    for (const x of [3, 9]) {
      for (const sign of [-1, 1]) {
        const reach = Math.round(
          (x === 3 ? -2 : 2) + sign * 3 * Math.sin(phase),
        );
        ctx.fillStyle = sign === 1 ? "#e38b47" : "#ad542e";
        for (let i = 0; i < 5; i++)
          ctx.fillRect(dx + x + Math.round((reach * i) / 4), y + 15 + i, 2, 1);
        ctx.fillStyle = "#421e3c";
        ctx.fillRect(dx + x + reach, y + 19, 2, 2);
      }
    }
    ctx.drawImage(sprite("deer"), dx, y);
  }
}
