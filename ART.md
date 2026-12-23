# Christmas Fun artwork

The built-in image_gen tool produced the village and arcade illustrations. WebP exports are bundled locally. The game sprites, interface decorations and animation are drawn in code.

## [Village](docs/art/village.webp)

Wide 2:1 landscape background artwork for an original high-end 16-bit Christmas village game. Stunning, meticulously hand-pixelled retro pixel art, visible crisp square pixels, lovingly crafted like a tiny world. No text, no interface. A magical North Pole at midnight. TOP HALF: lots of open negative space for me to overlay a game title later. A gorgeous rich deep dark ink blue starry sky with sparse tiny glittering white and buttery gold cross stars, gently glowing soft teal turquoise northern lights sweeping diagonally along far left and right edges of sky, fading to midnight indigo in the middle. A beautiful small, pale buttery glowing pixel crescent moon at upper right x=84%, y=22%. Keep central half of sky quiet and dark. BOTTOM HALF: enchanting snow-covered Alpine village at Christmas, straight-on view, snowcapped lavender mountains in distance, dense blue spruce forests, multiple layered cottages with steep roofs, warm bright golden windows contrasting icy blue snow, chimneys, glowing Christmas lights and red ribbons. Two especially charming distinct larger detailed buildings, a red wooden toy workshop at the left and a cozy timber lodge with a round clock tower on the right, snow piled on roofs, garlands of colored lights. At bottom center in town square a very beautiful medium-sized symmetrical dark green decorated Christmas tree with glowing star topper, gold and red baubles, strings of sparkling lights, little presents at its base, its top star NO HIGHER than halfway up the image. A path in the snow leads up to it. Little lampposts, dark blue pine boughs framing the bottom corners, wooden fences. Charming lived-in details, a snowman with red scarf. Rich saturated colors, incredible cozy light and atmosphere. No lettering, no signs, no people, no big snowflakes, no borders, no panels, no vignette, no UI. A single wide full-bleed scene.

## [Arcade](docs/art/games.webp)

A sprite sheet of three separate beautiful landscape illustrations for a retro Christmas arcade. Vertical 2:3 sheet. THREE HORIZONTAL wide strips STACKED VERTICALLY flush against each other, each a separate 2:1 full bleed scene of exactly one third the height of the sheet. Same crisp vibrant colorful retro 16 bit pixel art throughout, chunky purposeful visible square pixels, strong contrast, totally charming and instantly readable. NO TEXT OR LETTERS ANYWHERE. No borders, no margins, no frames or gaps. Every key subject is centered in the middle of its own strip, leave padding top and bottom for cropping.
TOP STRIP: Action game. Close side view of a cheerful little pixel Santa Claus, red hat and white beard, flying through a blue starry winter night sky on a red and gold sleigh stacked with gifts pulled by a single leaping brown reindeer with antlers, going to the right. Snowy rooftop chimneys beneath him, sparkling gold trail, dynamic. Turquoise, cobalt and cherry red.
MIDDLE STRIP: Card matching game. A group of three big Christmas gift boxes with gorgeous bows, one tall red with gold ribbon, one purple with pale pink ribbon and one green with a red ribbon. Golden sparkles, sitting on the wooden floor by a glowing cozy fireplace hung with stockings, pine garland and fairy lights, piles of gifts in the background, warm reds oranges purples gold.
BOTTOM STRIP: Puzzle game. A close up of a lovely little green fir tree shining with joy with luminous multicolored large round Christmas light bulbs, garlands, and a bright golden five-point star on top. Softly glowing snow, dark evergreen pine forest and purple and pink twilight sky with stars behind, magical violet and pink and green color scheme.
All three images must be the same size, stacked top to bottom like a film strip. Pure illustrations, no text, no typography, no UI.

## [Lighthouse Lane](docs/art/story.webp)

Illustrator's sprite sheet for a tiny Christmas storybook, a clean 2 column by 3 row grid of SIX equal-sized rectangular panels flush next to each other. Aspect of full sheet 4:3 landscape. Each individual scene is twice as wide as tall. NO gaps or borders. Exactly six separate illustrations. Beautiful whimsical retro 16-bit pixel art with crisp visible squares and painterly pixel shading, rich starry indigo skies, Christmas red, warm golden glowing windows and icy blue snow at night. Cozy and funny. Same old kindly plump Santa Claus with fluffy white beard and classic red outfit in all panels. Pip is a little round SNOWMAN with a red knit hat, red scarf, twig arms and carrot nose. Scenes in reading order:
TOP LEFT: The inside of Santa's little wooden office with red stockings, lantern, a desk and computer monitor, the jolly Santa in red at his computer desk holding a cookie, listening to the window.
TOP RIGHT: Little Pip the snowman outdoors tapping on frosty window glass with one twig hand and holding a small red parcel tied with yellow ribbon. His curious face peers in.
MIDDLE LEFT: A blue holographic map of a little winding road of nine miniature glowing pixel cottages with small golden dots, floating in a dark blue workshop. No people.
MIDDLE RIGHT: Humor. Close up of surprised Santa in round spectacles and curious Pip the little snowman side by side, both astonished and peering down into a laptop together, blue screen light on their faces.
BOTTOM LEFT: At a remote lighthouse on snowy rocks by the sea a friendly elderly woman lighthouse keeper in a yellow wool beanie and navy coat unwraps a shiny brass telescope from a red gift box.
BOTTOM RIGHT: Stunning star-filled wide panorama from a snowy mountain hilltop, Santa and Pip from behind standing close together watch a distant little striped lighthouse shining its golden beam far across the indigo sea, green northern lights.
No text anywhere, no lettering or watermark, no frames or captions. All rows equal height, all columns equal width.

## Sound

The built-in Sound tool generated the [village music](docs/art/north-pole.mp3) and [English reading](docs/art/lighthouse.mp3). The reading follows the six verses in [story.en.json](story.en.json) with the page cues in [storybook.ts](docs/storybook.ts). Both files are local MP3 exports. No account or API key is needed for playback.

An original, light, charming instrumental theme for a 16-bit winter village game at Christmas. Cozy music box celesta with a lilting memorable melody, soft pizzicato strings and a mellow round bass, little jingle bells, a few sparkling retro game synth twinkles in the distance. Gently dancing at 90 bpm in a major key. Open on the celesta, warm string harmonies enter, a contrasting brief clarinet phrase, return to the opening, resolving softly with a tiny natural bell tail to loop back to the start. Clean balanced stereo studio game soundtrack. Instrumental throughout.

## Carols

[The four instrumental arrangements and timing files](https://rocketkaraoke.com/songs/) are by RocketKaraoke, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The lyrics come from this project’s existing carols.json. The browser uses the local [MP3s](docs/art/carols) and [adapted line timings](docs/songbook.ts).

| Original recording                                                                                                                       | Edits                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| [Jingle Bells](https://updates.rocketkaraoke.com/songs/jingle-bells/jingle-bells.mp3)                                                    | First verse and final chorus             |
| [Deck the Halls](https://updates.rocketkaraoke.com/songs/deck-the-halls/deck-the-halls.mp3)                                              | First and final verses                   |
| [We Wish You a Merry Christmas](https://updates.rocketkaraoke.com/songs/we-wish-you-a-merry-christmas/we-wish-you-a-merry-christmas.mp3) | First verse, refrain and closing reprise |
| [Silent Night](https://updates.rocketkaraoke.com/songs/silent-night/silent-night.mp3)                                                    | Full recording                           |

For the three shortened tracks, the joins use 80 ms crossfades. The matching .lrc files are available next to each original MP3 under the same name.
