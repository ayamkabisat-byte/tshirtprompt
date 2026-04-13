import React, { useState, useEffect, useMemo } from 'react';

// Helper: HSL to HEX
const hslToHex = (h, s, l) => {
  l /= 100;
  const a = s * Math.min(l, 1 - l) / 100;
  const f = n => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

// ─── DATA ────────────────────────────────────────────────────────────────────

const TATTOO_PLACEMENTS = [
  { id: 'arm-sleeve',  label: 'Full Lengan (Sleeve)',    prompt: 'designed as a full arm sleeve tattoo wrapping continuously around the arm' },
  { id: 'upper-arm',  label: 'Lengan Atas / Bahu',       prompt: 'designed to be placed boldly on the upper arm and shoulder' },
  { id: 'forearm',    label: 'Lengan Bawah (Forearm)',   prompt: 'designed to fit vertically along the forearm' },
  { id: 'full-chest', label: 'Full Dada',                prompt: 'designed as a symmetrical, expansive full chest tattoo piece' },
  { id: 'full-back',  label: 'Full Punggung',            prompt: 'designed as a massive, highly detailed full back piece tattoo' },
  { id: 'outer-thigh',label: 'Paha Luar',               prompt: 'designed to flow naturally along the outer thigh' },
  { id: 'calf',       label: 'Betis',                    prompt: 'designed to wrap around the calf muscle' },
  { id: 'neck',       label: 'Leher',                    prompt: 'designed as a striking, visible neck tattoo' },
  { id: 'hand',       label: 'Punggung Tangan',          prompt: 'designed to be placed boldly on the back of the hand' },
];

const LOGO_MATERIALS = [
  { id: 'guts',  label: 'Guts & Gears',      prompt: 'made of heavy rusted metal, exposed mechanical guts, rusty gears, and peeling paint' },
  { id: 'flame', label: 'Burning Flame',      prompt: 'made entirely of intense burning fire, glowing embers, and dynamic scorching smoke' },
  { id: 'mummy', label: 'Mummy Bandage',      prompt: 'wrapped tightly in ancient dusty mummy bandages, distressed cloth, and cobwebs' },
  { id: 'gold',  label: 'Liquid Gold',        prompt: 'made of pure solid 24k gold, highly polished, with luxurious liquid gold dripping' },
  { id: 'bush',  label: 'Overgrown Nature',   prompt: 'made of overgrown wild nature, twisting roots, lush green bushes, leaves, and moss' },
  { id: 'cake',  label: 'Delicious Cake',     prompt: 'made of delicious frosted cake, colorful buttercream icing, dripping chocolate, and sprinkles' },
];

const STYLE_CATS = [
  { title: 'Streetwear & Subculture', styles: [
    { id: 'subtle-chest',         label: 'Subtle Chest Emblem (Iconic)' },
    { id: 'jdm-racing-vector',    label: 'JDM & Racing Car Vector' },
    { id: 'western-racing-vector',label: 'American Muscle & Euro Racing' },
    { id: 'vintage-moto-lineart', label: 'Vintage Moto Line-Art' },
    { id: 'moto-bobber-cult',     label: 'Bobber Cult & Lowbrow Moto Art' },
    { id: 'bootleg-punk',         label: 'Bootleg Punk Rock' },
    { id: 'bootleg-metal',        label: 'Bootleg Metal Band' },
    { id: 'metal-manson',         label: 'Brutal Metal (Markus Manson)' },
    { id: 'bootleg-hiphop',       label: 'Bootleg Hip Hop' },
    { id: 'cyber-techwear',       label: 'Cyberpunk Techwear' },
    { id: 'cyber-mecha',          label: 'Mecha Panel Vector Style' },
    { id: 'vaporwave-acid',       label: 'Vaporwave / Acid Graphic' },
    { id: 'mixed-collage',        label: 'Zine / Mixed Media Collage' },
    { id: 'skate-laflamme',       label: 'Skate Punk (Felix Laflamme)' },
  ]},
  { title: 'Traditional, Tattoo & Heritage', styles: [
    { id: 'wayang-kulit',            label: 'Wayang Kulit (Manzur Ghozaali)' },
    { id: 'japan-sukajan',           label: 'Sukajan (Yokosuka Jacket Art)' },
    { id: 'japan-ukiyoe',            label: 'Ukiyo-e (Woodblock Print)' },
    { id: 'tattoo-irezumi',          label: 'Irezumi (Traditional Japanese)' },
    { id: 'tattoo-sailor',           label: 'Traditional Sailor / Flash Tattoo' },
    { id: 'tattoo-pointillism',      label: 'Pointillism / Dotwork Tattoo' },
    { id: 'tattoo-blackwork-chicano',label: 'Blackwork & Chicano Tattoo Flash' },
  ]},
  { title: 'Posters, Propaganda & Vintage Ads', styles: [
    { id: 'poster-wanted',   label: 'One Piece Wanted Poster' },
    { id: 'poster-hope',     label: 'Obama HOPE Poster Style' },
    { id: 'poster-unclesam', label: 'Uncle Sam (I Want You)' },
    { id: 'poster-ww2',      label: 'WW2 Propaganda (We Can Do It)' },
    { id: 'poster-soviet',   label: 'Communist/Soviet Propaganda' },
    { id: 'iklan-jadul',     label: 'Iklan Jadoel Indonesia' },
    { id: 'sticker-nyeleneh',label: 'Sticker Jadoel Nyeleneh' },
  ]},
  { title: 'Mascot & Character Art', styles: [
    { id: 'parody-comic-mascot', label: 'Retro Comic Mascot (Parody)' },
    { id: 'storybook-ink',       label: 'Vintage Storybook Ink & Wash' },
    { id: 'retro-rubberhose',    label: '1930s Rubber Hose Cartoon' },
    { id: 'vector-bazzier',      label: 'Clean Mascot Vector (Bazzier)' },
  ]},
  { title: 'Anime & Manga Art', styles: [
    { id: 'anime-shonen',            label: 'Dynamic Shonen Anime (Full Color)' },
    { id: 'anime-extreme-perspective',label: 'Extreme Perspective Street-Anime' },
    { id: 'anime-sumie',             label: 'Sumi-e Ink Brush (Black & White)' },
    { id: 'anime-ukiyoe-kaiju',      label: 'Ukiyo-e Kaiju (Monster Woodblock)' },
  ]},
  { title: 'Modern Pop Art & Games', styles: [
    { id: 'pop-persona',   label: 'Dynamic Pop-Punk (Persona UI)' },
    { id: 'wpap',          label: 'WPAP (Wedha Pop Art)' },
    { id: 'pop-murakami',  label: 'Takashi Murakami (Superflat)' },
    { id: 'pop-kaws',      label: 'KAWS (Vinyl Toy Art)' },
    { id: 'pop-kusama',    label: 'Yayoi Kusama (Polka/Nets)' },
    { id: 'pop-warhol',    label: 'Andy Warhol (Silkscreen)' },
    { id: 'street-haring', label: 'Keith Haring (Line Art)' },
    { id: 'street-stencil',label: 'Banksy (Stencil)' },
  ]},
  { title: 'Fine Art & Movements', styles: [
    { id: 'cubism',             label: 'Cubism (Picasso)' },
    { id: 'surrealism-general', label: 'Surrealism (General Dreamscape)' },
    { id: 'surrealism-dali',    label: 'Surrealism (Salvador Dali)' },
    { id: 'surrealism-magritte',label: 'Surrealism (Rene Magritte)' },
    { id: 'surreal-collage',    label: 'Surrealist Photomontage' },
    { id: 'abstract-geometric', label: 'Abstract Geometric (Bauhaus/Kandinsky)' },
    { id: 'pure-abstract-geo',  label: 'Pure Minimalist Geometry' },
    { id: 'geometric-lineart',  label: 'Geometric Line-Art (Clear Silhouette)' },
  ]},
  { title: 'Graphic & Print Tech', styles: [
    { id: 'badge-vintage-luxury',label: 'Vintage Luxury Badge (Ornamental)' },
    { id: 'badge-retro-outdoor', label: 'Retro Outdoor Badge (Patch)' },
    { id: 'scribble-art',        label: 'Neon Scribble Art' },
    { id: 'scribble-kookylove',  label: 'Neon Scribble Silhouette (Kookylove)' },
    { id: 'comic-cover',         label: 'American Comic Book Cover' },
    { id: 'risograph',           label: 'Risograph Print Texture' },
    { id: 'banknote',            label: 'Banknote Engraving (Intaglio)' },
    { id: 'vintage-travel',      label: 'Vintage Travel Poster (WPA)' },
    { id: 'retro-vintage',       label: 'Retro Vintage Graphic' },
    { id: 'typographic',         label: 'Typographic Driven' },
    { id: 'typo-technical',      label: 'Technical Blueprint Typography' },
    { id: 'minimalist',          label: 'Minimalist Graphic' },
    { id: 'anime-mumford',       label: 'Intricate Graphic (Dan Mumford)' },
  ]},
];

const STYLE_DATA = {
  'subtle-chest': "a minimalist, subtle pocket-sized chest emblem, featuring a highly recognizable iconic silhouette, simplified flat design, limited colors, and an understated streetwear aesthetic. Designed to be a small logo surrounded by ample negative space.",
  'jdm-racing-vector': "a highly detailed, dynamic vector illustration of a JDM tuner or racing car, featuring an aggressive low-angle perspective, crisp bold outlines, vibrant glossy paint reflections, intricate mechanical details, racing decals, and a high-octane streetwear apparel aesthetic.",
  'western-racing-vector': "a highly detailed, dynamic vector illustration of an American muscle car or European track racing car, featuring an aggressive low-angle perspective, crisp bold outlines, vibrant glossy paint reflections, intricate mechanical details, western racing decals, and a high-octane motorsport apparel aesthetic.",
  'vintage-moto-lineart': "a clean, retro vintage motorcycle t-shirt graphic illustration, featuring highly detailed mechanical line-art with crisp thick black outlines, flat vector coloring with absolutely no gradients, a nostalgic muted color palette, and a classic motor-culture club apparel aesthetic.",
  'moto-bobber-cult': "a gritty, lowbrow chopper and bobber motorcycle club aesthetic, featuring rough, hand-drawn underground comic styles, skulls, vintage motorcycle engines, winged eyeballs, and retro outlaw biker motifs with a bold graphic execution.",
  'bootleg-punk': "a Punk Rock aesthetic with messy elements, heavy leather textures, metal studs, safety pins, and a rebellious, energetic attitude.",
  'bootleg-metal': "a Metalhead aesthetic with dark grunge textures, heavy denim/leather imagery, gothic elements, pentagrams, chains, and a fierce, powerful vibe.",
  'metal-manson': "a brutal death metal and dark fantasy aesthetic inspired by Markus Manson, featuring intricate biomechanical or grotesque demonic elements, highly detailed dark linework, skulls, and a menacing, aggressive atmosphere.",
  'bootleg-hiphop': "an Old School 90s Rap Tee aesthetic, featuring a fisheye lens perspective, large gold chains, retro track jackets, oversized sunglasses, and a confident swagger.",
  'cyber-techwear': "a futuristic Cyberpunk Techwear mecha aesthetic, featuring tactical darkwear, mechanized armor accents, high-tech gear, sci-fi HUD overlays, and industrial warning labels.",
  'cyber-mecha': "a highly detailed Japanese Mecha vector aesthetic, redesigning the subject with intricate mechanical paneling, sharp robotic armor lines, futuristic techwear decals, and precise cell-shading.",
  'vaporwave-acid': "a surreal Vaporwave and Acid Graphic aesthetic, featuring classical statue busts, 80s retro-futuristic wireframe grids, floating random geometric shapes, and a neon glow.",
  'mixed-collage': "a chaotic mixed media scrapbook collage, featuring cutout magazine elements, torn paper edges, ransom note lettering, masking tape strips, and a DIY punk zine aesthetic.",
  'skate-laflamme': "a highly detailed, energetic skate-punk graphic aesthetic inspired by Felix Laflamme. Features grotesque, highly expressive characters with exaggerated features and bulging eyes. Characterized by bold, clean black ink outlines, a rich highly saturated vibrant color palette, and intricate macabre textures.",
  'wayang-kulit': "an intricate Indonesian Wayang Kulit (shadow puppet) illustration inspired by Manzur Ghozaali, featuring a flat 2D leather puppet aesthetic, traditional ornate Javanese filigree carving (tatah sungging), gold leaf detailing, jointed articulated limbs, and classic batik motifs.",
  'japan-sukajan': "a classic Japanese Sukajan (souvenir jacket) illustration style, featuring iconic oriental motifs like dragons, tigers, koi, or sakura, rendered as a crisp, bold vector graphic with dynamic, fluid shapes and vibrant contrasting colors.",
  'japan-ukiyoe': "an authentic Japanese Ukiyo-e woodblock print aesthetic, featuring graceful sweeping linework, a traditional muted color palette, stylized motifs like classic Edo-period waves or cherry blossoms, and a flat, painterly composition.",
  'tattoo-irezumi': "a traditional Japanese Irezumi tattoo aesthetic, featuring strong wind bars, finger waves, dark mikiri background clouds, bold black outlines, and classical ukiyo-e woodblock print styling.",
  'tattoo-sailor': "a traditional Americana Sailor Jerry flash tattoo aesthetic, featuring extremely bold black outlines, a limited palette of solid reds, yellows, and greens, heavy black whip shading, and classic maritime or rebel motifs.",
  'tattoo-pointillism': "a highly detailed pointillism dotwork tattoo aesthetic, featuring meticulous stippling shading techniques, pure black ink dots of varying density to create depth, fine micro-liner details, geometric framing, and a clean, minimalist monochrome tattoo flash vibe.",
  'tattoo-blackwork-chicano': "a high-contrast blackwork tattoo flash aesthetic, inspired by traditional Chicano and old-school tattoo art. Features bold black outlines, solid black fill shading, vintage pin-up girls, sugar skulls, roses, and classic rebel motifs. Strictly monochromatic black and white ink.",
  'poster-wanted': "a classic anime bounty wanted poster aesthetic, featuring a crinkled vintage parchment paper background, a prominent stylized portrait sketch in the center, and a layout leaving room for 'WANTED' and bounty currency texts.",
  'poster-hope': "an iconic Shepard Fairey 'HOPE' poster aesthetic, featuring a stylized duotone/quadtone stencil portrait with high-contrast flat vector shapes, heavily utilizing a strict palette of navy blue, light blue, beige, and pastel red.",
  'poster-unclesam': "a classic WWI 'I Want You' recruitment propaganda poster aesthetic, featuring a dramatic direct eye-contact pose, an authoritative foreshortened pointing finger towards the viewer, vintage lithograph painting style, and patriotic colors.",
  'poster-ww2': "a classic WW2 American propaganda poster aesthetic reminiscent of 'We Can Do It', featuring strong dynamic poses, rolled-up sleeves, vintage 1940s commercial illustration styling, flat vibrant colors, and halftone printing textures.",
  'poster-soviet': "a classic Soviet/Communist propaganda poster aesthetic, featuring stark constructivist layouts, powerful heroic poses looking towards the horizon, dramatic low-angle perspective, bold red and gold/yellow color palettes, and heavy industrial or agricultural motifs.",
  'iklan-jadul': "an authentic Indonesian vintage newspaper advertisement (Iklan Jadul) aesthetic from the 1950s-1970s, featuring classic hand-drawn line-art illustrations with detailed cross-hatching shading, monochromatic black ink on faded newsprint paper, retro typography layouts, and nostalgic local commercial art vibes.",
  'sticker-nyeleneh': "a quirky vintage Indonesian truck/angkot window decal sticker (Stiker Nyeleneh) aesthetic, featuring high-contrast solid flat colors like neon yellow, bright green, and hot pink against a solid black background, paired with bold retro 3D blocky typography with heavy drop shadows, and a local comedic bootleg street-art vibe.",
  'parody-comic-mascot': "a nostalgic retro comic book mascot aesthetic, perfect for anthropomorphic or pop-culture parody designs, featuring bold black brush-inked outlines, flat vibrant colors heavily shaded with vintage halftone dots, and a humorous, stylized graphic illustration vibe.",
  'storybook-ink': "a whimsical vintage children's storybook illustration aesthetic, featuring charming anthropomorphic animal characters, textured pen-and-ink outlines, soft earthy watercolor or gouache coloring, and a nostalgic, cozy, hand-drawn feel.",
  'retro-rubberhose': "an authentic 1930s rubber hose animation cartoon aesthetic, featuring characteristic pie-cut eyes, rounded noodle-like limbs, white gloves, bouncy vintage proportions, and a nostalgic, whimsical yet slightly mischievous retro coloring style.",
  'vector-bazzier': "a clean, highly detailed vector mascot illustration inspired by premium microstock graphics, featuring crisp bold outlines, precise flat cell-shading, dynamic sleek curves, and a highly polished professional modern vector aesthetic.",
  'anime-shonen': "a highly dynamic, vibrant full-color anime illustration, featuring intense shonen action poses, crisp cel-shading, glowing energy aura effects, sharp bold black outlines, and a high-quality modern digital manga cover aesthetic.",
  'anime-extreme-perspective': "a highly dynamic, vibrant street-punk anime aesthetic, featuring an extreme fisheye lens perspective, dramatic foreshortening of limbs, thick expressive sketchy outlines, bold graphic color blocking, and a chaotic, rebellious, energetic composition.",
  'anime-sumie': "a dramatic traditional Japanese Sumi-e ink brush illustration, featuring heavy black ink splatters, rough expressive calligraphy-like brushstrokes, striking high contrast, and a gritty monochromatic manga ink wash aesthetic.",
  'anime-ukiyoe-kaiju': "an authentic Japanese Ukiyo-e woodblock print illustration style, re-imagining the subject as a traditional Japanese kaiju or yokai monster. Features bold, hand-carved black outlines, flat traditional colors (indigo, vermilion, moss green), visible Washi paper texture.",
  'pop-persona': "a highly dynamic, stylized pop-punk graphic illustration inspired by the Persona 5 UI aesthetic, featuring an aggressive diagonal composition, sharp jagged geometric shapes, high-contrast flat colors (primarily bold red, stark black, and pure white), heavily layered with halftone dot patterns.",
  'wpap': "a vibrant WPAP (Wedha's Pop Art Portrait) aesthetic, featuring faceted geometric shapes constructed strictly with straight lines (absolutely no curves), filled with bright, highly contrasting flat pop-art colors.",
  'pop-murakami': "a Superflat Pop Art aesthetic inspired by Takashi Murakami, featuring hyper-colorful smiling flowers, anime-inspired flat shading, psychedelic manga elements, and a glossy commercial art finish.",
  'pop-kaws': "an urban designer toy aesthetic inspired by KAWS, featuring vinyl figure proportions, signature crossed-out 'XX' replacing the eyes, cartoonish yet melancholic pop-culture parodies, and clean street-art line work.",
  'pop-kusama': "a hallucinatory Pop Art aesthetic inspired by Yayoi Kusama, featuring dense repetitive fields of polka dots, infinity net patterns, organic pumpkin-like shapes, and high-contrast vibrant colors.",
  'pop-warhol': "a vibrant Pop Art silkscreen aesthetic inspired by Andy Warhol, featuring high-contrast flat colors, stark halftone dot patterns, and bold graphic outlines.",
  'street-haring': "a dynamic 80s street-art aesthetic inspired by Keith Haring, featuring thick, bold continuous outlines, kinetic motion lines, and simplified but energetic flat-colored figures.",
  'street-stencil': "a provocative street art stencil aesthetic inspired by Banksy, featuring high-contrast black and white stencil spray paint on a textured concrete wall background, with a single striking accent color.",
  'cubism': "an abstract Cubist aesthetic inspired by Pablo Picasso, featuring fragmented geometric planes, multiple simultaneous viewpoints, flattened perspective, and reconstructed angular forms.",
  'surrealism-general': "a bizarre surrealistic figure, existing within an abstract dreamscape with impossible physics, mind-bending optical illusions, and atmospheric lighting.",
  'surrealism-dali': "a bizarre surrealistic dreamscape inspired by Salvador Dali, featuring melting elements, barren desert landscapes, distorted reality, and a dreamlike atmospheric lighting.",
  'surrealism-magritte': "a clever surrealistic aesthetic inspired by Rene Magritte, featuring paradoxical juxtapositions, bowler hats, cloudy blue skies inside rooms, obscured faces, and philosophical visual illusions.",
  'surreal-collage': "a bizarre Dadaist surreal photomontage, resembling a vintage hand-cut paper collage, featuring seemingly unrelated vintage magazine clippings, anatomical parts, and retro machinery.",
  'abstract-geometric': "a highly abstract geometric deconstruction inspired by Bauhaus and Suprematism art, featuring the subject broken down into intersecting thin black lines, floating primitive shapes (circles, arcs, triangles, rectangles), and flat textured shapes resembling a modern avant-garde Kandinsky painting.",
  'pure-abstract-geo': "an ultra-minimalist abstract geometric deconstruction. The subject's literal silhouette is entirely discarded, replaced by a clever overlapping arrangement of basic vector primitives (solid rectangles, circles, arcs, sharp triangles) and thin intersecting straight black lines.",
  'geometric-lineart': "a clean geometric line-art aesthetic where the subject's clear silhouette is filled with intersecting lines and distinct polygon shapes, colored flatly like stained glass, keeping the form highly recognizable but stylized geometrically.",
  'badge-vintage-luxury': "a classic premium vintage badge logo aesthetic, featuring elegant ornamental filigree, intricate decorative borders, premium quality label design, classic serif typography, and a sophisticated retro barbershop or apothecary aesthetic.",
  'badge-retro-outdoor': "a colorful retro outdoor adventure badge or patch logo aesthetic, featuring geometric badge shapes (shields, hexagons, circles), folded vintage ribbon banners, flat vector illustrations of nature or classic objects, and a muted nostalgic color palette.",
  'scribble-art': "a striking scribble art aesthetic, where the main subject is intricately formed entirely out of energetic, rough, overlapping vibrant neon colored lines on a dark canvas, creating a luminous sketched appearance.",
  'scribble-kookylove': "a striking scribble art aesthetic inspired by Kookylove 77, featuring energetic, rough, overlapping vibrant neon colored lines creating the environment, while the main subject is rendered as a stark, solid black silhouette utilizing negative space on a dark canvas.",
  'comic-cover': "a classic Golden Age American comic book cover aesthetic, featuring dynamic action framing, dramatic comic inking, bold black outlines, halftone color patterns, action bursts, and a vintage pulp paper texture.",
  'risograph': "an authentic Risograph print aesthetic, featuring vibrant overlaying semi-transparent ink colors, distinct misregistration (offset layers), heavy grain, stippling, and a tactile lo-fi paper texture.",
  'banknote': "a classic Banknote Intaglio Engraving style, featuring intricate Guilloche patterns, fine continuous line-art, highly detailed cross-hatching shading, and the aesthetic of antique currency design.",
  'vintage-travel': "a stylized illustration typical of 1930s WPA vintage travel posters, featuring flat vector-like shapes, bold simplified shading, warm nostalgic palettes, and a classic graphic art aesthetic.",
  'retro-vintage': "a nostalgic 70s/80s retro illustration style, featuring sunbursts, palm trees, and vintage comic book shading.",
  'typographic': "a bold, structural typographic-driven composition, relying heavily on giant letterforms, grids, and text as the primary graphic element.",
  'typo-technical': "a highly structured technical typography aesthetic, resembling futuristic blueprints or industrial spec sheets, featuring precise drafting lines, grid backgrounds, mechanical schematics, and clean, utilitarian sans-serif fonts.",
  'minimalist': "a clean, minimalist line-art or duotone vector style illustration, stripping away unnecessary details with a focus on negative space.",
  'anime-mumford': "a highly detailed, intricate graphic illustration inspired by Dan Mumford, featuring swirling dynamic bold linework, epic scale, glowing neon highlights against deep dark backgrounds, and distinct, clear color separation (flat colors, no gradients) for a pristine screen-print aesthetic.",
};

const GRAPHIC_OVERRIDES = {
  'subtle-chest': "a minimalist, subtle pocket-sized chest emblem of an object or symbol, featuring a highly recognizable iconic silhouette, simplified flat design, limited colors, and an understated streetwear aesthetic. Designed to be a small logo surrounded by ample negative space.",
  'jdm-racing-vector': "a highly detailed, dynamic vector composition focusing entirely on a JDM tuner or racing car, featuring an aggressive low-angle perspective, crisp bold outlines, vibrant glossy paint reflections, intricate wheel and mechanical details, racing decals, and a high-octane streetwear apparel aesthetic without human figures.",
  'western-racing-vector': "a highly detailed, dynamic vector composition focusing entirely on an American muscle car or European track racing car without human figures.",
  'vintage-moto-lineart': "a clean, retro vintage motorcycle t-shirt graphic composition, focusing purely on a highly detailed classic motorbike, featuring crisp black line-art, flat vector coloring, and a nostalgic muted color palette without human characters.",
  'moto-bobber-cult': "a gritty, lowbrow chopper and bobber motorcycle club composition, featuring custom motorcycle parts, skulls, vintage engines, winged eyeballs, and retro outlaw biker motifs without drawing full human characters.",
  'bootleg-punk': "a chaotic punk rock composition featuring a gritty punk skull with a mohawk, safety pins, spiked leather textures, and rebellion motifs.",
  'bootleg-metal': "a dark metal composition featuring a fierce demonic skull, pentagrams, heavy chains, and gothic motifs.",
  'metal-manson': "a brutal death metal and dark fantasy composition inspired by Markus Manson, featuring intricate biomechanical or grotesque demonic elements, highly detailed dark linework, a massive skull centerpiece, and a menacing atmosphere.",
  'bootleg-hiphop': "an old-school hip-hop composition focused on objects like a retro boombox, gold chains, and cassette tapes shot with an extreme wide-angle fisheye lens effect.",
  'cyber-techwear': "a futuristic Cyberpunk Techwear composition focusing purely on mecha armor parts, tactical darkwear gear, drones, and high-tech weaponry, decorated with sharp vector shapes, sci-fi HUD overlays, and dense technical micro-text.",
  'cyber-mecha': "a highly detailed Japanese Mecha vector illustration, rendering the central objects with intricate mechanical paneling, sharp robotic armor lines, futuristic techwear decals, and precise cell-shading.",
  'vaporwave-acid': "a surreal Vaporwave and Acid Graphic composition, featuring classical statue busts, 80s retro-futuristic wireframe grids, floating geometric shapes, and a neon glow without human characters.",
  'mixed-collage': "a chaotic mixed media scrapbook collage, featuring cutout newspaper graphics, vintage magazine elements, torn paper edges, masking tape strips, overlapping distressed textures, and a DIY punk zine aesthetic without human characters.",
  'skate-laflamme': "a highly detailed, energetic skate-punk graphic composition inspired by Felix Laflamme, focusing on monstrous elements, skulls, or mutated objects with grotesque designs, bold outlines, and rich saturated colors without human characters.",
  'poster-wanted': "a classic anime bounty wanted poster aesthetic, featuring vintage parchment paper background, a prominent stylized sketch of an object or artifact in the center, and 'WANTED' text layout.",
  'poster-hope': "an iconic Shepard Fairey 'HOPE' poster aesthetic focusing on an object or symbol, featuring a stylized duotone stencil with high-contrast flat vector shapes, strictly using navy blue, light blue, beige, and pastel red.",
  'poster-unclesam': "a vintage recruitment propaganda poster aesthetic featuring an authoritative central object or patriotic symbol, vintage lithograph painting style, and patriotic colors.",
  'poster-ww2': "a classic WW2 American propaganda poster featuring strong industrial or patriotic objects, vintage 1940s commercial illustration styling, flat vibrant colors, and halftone printing textures.",
  'poster-soviet': "a classic Soviet/Communist propaganda poster focusing on industrial machinery, agricultural tools, or glowing stars, featuring stark constructivist layouts and bold red and gold color palettes.",
  'iklan-jadul': "an authentic Indonesian vintage newspaper advertisement (Iklan Jadul) graphic layout from the 1950s-1970s, focusing on classic hand-drawn line-art product illustrations with detailed cross-hatching shading, monochromatic black ink, and retro typography.",
  'sticker-nyeleneh': "a quirky vintage Indonesian truck/angkot window decal sticker graphic design, featuring high-contrast solid flat colors like neon yellow, bright green, and hot pink against solid black, with bold retro 3D blocky typography and heavy drop shadows without human characters.",
  'parody-comic-mascot': "a nostalgic retro comic book mascot aesthetic for anthropomorphic objects or animal parodies, featuring bold black brush-inked outlines, flat vibrant colors shaded with vintage halftone dots.",
  'storybook-ink': "a whimsical vintage children's storybook illustration featuring charming anthropomorphic animals or objects, textured pen-and-ink outlines, soft earthy watercolor coloring.",
  'retro-rubberhose': "an authentic 1930s rubber hose animation cartoon aesthetic applied to anthropomorphic everyday objects, with pie-cut eyes, rounded noodle-like limbs, white gloves, and bouncy vintage proportions.",
  'vector-bazzier': "a clean, highly detailed vector mascot logo or object illustration with crisp bold outlines, precise flat cell-shading, dynamic sleek curves, and a polished modern vector aesthetic.",
  'anime-shonen': "a highly dynamic, vibrant full-color anime composition, featuring intense energy aura effects, crisp cel-shading, sharp bold black outlines, and a high-quality modern digital manga cover aesthetic applied to the central objects.",
  'anime-extreme-perspective': "a highly dynamic, vibrant street-punk anime composition focusing on the central objects, featuring extreme fisheye lens perspective, dramatic foreshortening, thick expressive outlines, bold graphic color blocking.",
  'anime-sumie': "a dramatic traditional Japanese Sumi-e ink brush composition, featuring heavy black ink splatters, rough expressive calligraphy-like brushstrokes, and a gritty monochromatic manga ink wash aesthetic applied to the central objects.",
  'anime-ukiyoe-kaiju': "an authentic Japanese Ukiyo-e woodblock print composition re-imagining the central objects as traditional Japanese kaiju or yokai monsters, with bold hand-carved outlines, flat traditional colors, and visible Washi paper texture.",
  'wayang-kulit': "an intricate Indonesian Wayang Kulit (shadow puppet) composition transforming the central objects into flat 2D leather puppets with traditional ornate Javanese filigree carving, gold leaf detailing, and control sticks (gapit).",
  'japan-sukajan': "a classic Japanese Sukajan illustration composition focusing on iconic oriental motifs like twin dragons, fierce tigers, or hannya masks amidst sakura and waves, rendered as crisp bold vector graphics.",
  'japan-ukiyoe': "an authentic Japanese Ukiyo-e woodblock print composition focusing on the central objects, featuring graceful sweeping linework, traditional muted color palette, and classic Edo-period motifs without human characters.",
  'tattoo-irezumi': "a traditional Japanese Irezumi tattoo composition focusing purely on elements like koi fish, oni masks, or lotus flowers, surrounded by strong wind bars, finger waves, dark mikiri background clouds, and bold black outlines.",
  'tattoo-sailor': "a traditional Americana Sailor Jerry flash tattoo sheet composition, focusing purely on classic maritime or rebel motifs like anchors, swallows, daggers, or roses, with bold black outlines and a limited palette.",
  'tattoo-pointillism': "a highly detailed pointillism dotwork tattoo composition, focusing purely on objects or symbols, featuring meticulous stippling shading, pure black ink dots, geometric framing, and a clean minimalist monochrome tattoo flash vibe.",
  'tattoo-blackwork-chicano': "a high-contrast blackwork tattoo flash composition focusing on objects, skulls, and flora with bold black outlines, solid black fill shading, sugar skulls, roses, and classic rebel motifs in strict monochromatic black and white.",
  'pop-persona': "a highly dynamic, stylized pop-punk graphic composition inspired by the Persona 5 UI aesthetic, featuring an aggressive diagonal layout, sharp jagged geometric panels, high-contrast flat colors (red, black, white), heavily layered with halftone dots, without rendering human characters.",
  'wpap': "a vibrant WPAP (Wedha's Pop Art Portrait) aesthetic, featuring faceted geometric shapes constructed strictly with straight lines (no curves), filled with bright, highly contrasting flat pop-art colors.",
  'pop-murakami': "a Superflat Pop Art composition inspired by Takashi Murakami, featuring hyper-colorful smiling flowers, anime-inspired flat shading, psychedelic manga elements.",
  'pop-kaws': "an urban designer toy aesthetic inspired by KAWS, featuring vinyl figure proportions, crossed-out 'XX' eyes, cartoonish yet melancholic pop-culture parodies, and clean street-art line work.",
  'pop-kusama': "a hallucinatory Pop Art composition inspired by Yayoi Kusama, featuring dense repetitive fields of polka dots, infinity net patterns, organic pumpkin-like shapes, and high-contrast vibrant colors.",
  'pop-warhol': "a vibrant Pop Art silkscreen composition inspired by Andy Warhol, featuring everyday objects repeated in grid panels, high-contrast flat colors, stark halftone dot patterns, and bold graphic outlines.",
  'street-haring': "a dynamic 80s street-art composition inspired by Keith Haring, featuring thick bold continuous outlines, kinetic motion lines, and simplified energetic flat-colored figures.",
  'street-stencil': "a provocative street art stencil composition inspired by Banksy, featuring symbolic objects (balloons, rats, or flowers) in high-contrast black and white spray paint on textured concrete, with a single striking accent color.",
  'cubism': "an abstract Cubist composition inspired by Pablo Picasso, featuring fragmented geometric planes, multiple simultaneous viewpoints, flattened perspective, and reconstructed angular forms.",
  'surrealism-general': "a bizarre surrealistic dreamscape composition, featuring impossible physics, mind-bending optical illusions, abstract floating objects, and atmospheric lighting.",
  'surrealism-dali': "a bizarre surrealistic dreamscape composition inspired by Salvador Dali, featuring melting clocks, barren desert landscapes, distorted reality, and dreamlike atmospheric lighting.",
  'surrealism-magritte': "a clever surrealistic composition inspired by Rene Magritte, featuring paradoxical juxtapositions, bowler hats, green apples, cloudy blue skies, and clean philosophical visual illusions.",
  'surreal-collage': "a bizarre Dadaist surreal photomontage, resembling a vintage hand-cut paper collage, featuring seemingly unrelated vintage magazine clippings, anatomical parts, and retro machinery.",
  'abstract-geometric': "a highly abstract geometric composition inspired by Bauhaus, De Stijl, and Suprematism art, featuring floating primitive shapes (circles, triangles, rectangles), intersecting thin black lines, and flat textured colors without any realistic forms.",
  'pure-abstract-geo': "an ultra-minimalist abstract geometric graphic layout where the central concept's literal silhouette is entirely discarded, replaced by overlapping vector primitives (solid rectangles, circles, arcs, sharp triangles) and thin intersecting straight black lines.",
  'geometric-lineart': "a clean geometric line-art layout where the central objects' clear silhouettes are preserved but completely filled with intersecting lines and distinct polygon shapes, colored flatly like stained glass.",
  'badge-vintage-luxury': "a classic premium vintage badge logo composition, featuring elegant ornamental filigree, intricate decorative borders, premium quality label layout, classic serif typography, and a sophisticated retro aesthetic.",
  'badge-retro-outdoor': "a colorful retro outdoor adventure badge or patch logo composition, featuring geometric badge shapes (shields, hexagons, circles), folded vintage ribbon banners, flat vector illustrations, and a muted nostalgic color palette without human characters.",
  'scribble-art': "a striking scribble art composition where the central objects are intricately formed entirely out of energetic, rough, overlapping vibrant neon colored lines on a dark canvas, creating a luminous sketched appearance without solid silhouettes.",
  'scribble-kookylove': "a striking scribble art composition inspired by Kookylove 77, featuring energetic neon colored lines forming the background, while the central objects are rendered as stark, solid black silhouettes utilizing negative space on a dark canvas.",
  'comic-cover': "a classic Golden Age American comic book cover focusing entirely on dynamic objects or environments, featuring dramatic comic inking, bold black outlines, halftone color patterns, and a vintage pulp paper texture.",
  'risograph': "an abstract graphic composition rendered in an authentic Risograph print aesthetic, featuring vibrant overlaying semi-transparent ink colors, distinct misregistration, heavy grain, stippling, and a tactile lo-fi paper texture.",
  'banknote': "an intricate graphic composition rendered in a classic Banknote Intaglio Engraving style, featuring complex Guilloche geometric patterns, fine continuous line-art, detailed cross-hatching, and the distinguished aesthetic of antique currency design.",
  'vintage-travel': "a stylized illustration typical of 1930s WPA vintage travel posters, featuring flat vector-like shapes, bold simplified shading, warm nostalgic palettes.",
  'retro-vintage': "a nostalgic 70s/80s retro illustration style, featuring sunbursts, palm trees, and vintage comic book shading.",
  'typographic': "a bold, structural typographic-driven composition, relying heavily on giant letterforms, grids, and text as the primary graphic element.",
  'typo-technical': "a highly structured technical typography composition, resembling futuristic blueprints or industrial spec sheets, featuring precise drafting lines, grid backgrounds, mechanical schematics, and clean utilitarian sans-serif fonts as the primary visual element.",
  'minimalist': "a clean, minimalist line-art or duotone vector style illustration, stripping away unnecessary details with a focus on negative space.",
  'anime-mumford': "a highly detailed, intricate graphic illustration inspired by Dan Mumford, featuring swirling dynamic bold linework, epic scale, glowing neon highlights against deep dark backgrounds, and distinct color separation for a pristine screen-print aesthetic, focusing on environments or epic objects.",
};

const EDGE_DATA = {
  'distressed-heavy': "The entire design is contained within a heavily distressed, prominent, ragged grunge border of torn edges, rough cuts, ink bleed, and heavily cracked screen-print texture.",
  'distressed-light': "The edges feature a subtle worn-out vintage fade, with light halftone dot patterns and minor grain.",
  'clean': "The design features razor-sharp, clean vector-style edges with a perfectly crisp rectangular border.",
  'organic-contour': "The design features clean, sharp edges that organically contour to the shape of the artwork. There is absolutely NO rectangular background box or harsh bounding frame; it looks like a die-cut sticker.",
  'soft-fade': "The edges of the design smoothly and organically fade out into the background, blending seamlessly without any sharp borders or boxes.",
};

const STYLE_OVERRIDES = {
  'pop-kaws': "CRUCIAL DETAIL: Replace the character's eyes entirely with the signature crossed-out 'XX' typical of KAWS vinyl toys.",
  'skate-laflamme': "CRUCIAL DETAIL: The character's eyes MUST be exaggerated, bulging, and popping out of their sockets in a grotesque lowbrow style.",
  'metal-manson': "CRUCIAL DETAIL: Ensure the linework is extremely intricate and brutal, incorporating skulls or dark fantasy motifs prominently.",
  'japan-sukajan': "Ensure the graphic style remains a flat, printable 2D vector illustration, NOT a photorealistic photo of an actual embroidered jacket.",
  'scribble-kookylove': "CRUCIAL DETAIL: The foreground elements and main subjects MUST be completely solid black silhouettes utilizing negative space, contrasting heavily against the bright neon scribbled background.",
  'abstract-geometric': "CRUCIAL DETAIL: The subject MUST be completely deconstructed into basic geometric primitives (circles, half-circles, arcs, triangles, rectangles) and intersecting thin lines. Absolutely NO realistic rendering, NO detailed shading, and NO organic curves. It must look like a flat, highly stylized avant-garde abstract modern art graphic poster.",
  'pure-abstract-geo': "CRUCIAL DETAIL: DO NOT draw the literal character or their actual silhouette. Completely deconstruct the subject into a stylized, abstract pile of overlapping geometric vector primitives (thick rectangles, solid circles, semicircles, and intersecting thin straight lines). The subject's identity must ONLY be recognizable through their signature color palette.",
  'geometric-lineart': "CRUCIAL DETAIL: Preserve the recognizable silhouette of the subject, but fill the interior entirely with geometric polygon shapes and intersecting straight lines. Color each polygon flatly, resembling modern stained glass or low-poly vector art. Do not use gradients or organic shading.",
  'anime-shonen': "CRUCIAL DETAIL: The artwork MUST have a pristine modern anime aesthetic with distinct, crisp cel-shading, vibrant solid colors, bold black outlines, and dramatic glowing energy or aura visual effects.",
  'anime-sumie': "CRUCIAL DETAIL: The artwork MUST be rendered heavily using traditional black ink brushstrokes (Sumi-e style), heavily utilizing aggressive ink splatters, rough edges, and dynamic calligraphy-like sweeping lines. Keep it primarily monochromatic with optional striking singular color accents.",
  'anime-extreme-perspective': "CRUCIAL DETAIL: The composition MUST heavily utilize an extreme fisheye lens perspective with dramatic, aggressive foreshortening. Render with thick, sharp, expressive sketchy outlines and bold, vibrant flat color blocking. Emphasize a rebellious, energetic, and chaotic street-punk anime energy.",
  'cyber-mecha': "CRUCIAL DETAIL: The design MUST heavily incorporate precision drafting lines, industrial warning decals, and dense technical micro-text or blueprint schematics seamlessly integrated into the graphic.",
  'typo-technical': "CRUCIAL DETAIL: The design MUST heavily incorporate precision drafting lines, industrial warning decals, and dense technical micro-text or blueprint schematics seamlessly integrated into the graphic.",
  'pop-persona': "CRUCIAL DETAIL: The composition MUST be aggressively diagonal and skewed, constructed with overlapping jagged shapes and blocks. If text is included, the typography MUST be bold, heavy sans-serif, heavily skewed, and dynamically angled across the layout.",
  'comic-cover': "CRUCIAL DETAIL: Format the entire composition as a vintage American comic book cover, complete with a top title header block, issue number corner box, dramatic action bursts, and authentic comic layout.",
  'jdm-racing-vector': "CRUCIAL DETAIL: The vehicle MUST be rendered in a pristine, sharp 'car-tooned' vector-art style with bold black outlines, hyper-glossy stylized reflections, highly detailed rims/wheels, and an aggressive, dynamic stance (like drifting or speeding). Incorporate street racing, JDM culture, or track elements.",
  'western-racing-vector': "CRUCIAL DETAIL: The vehicle MUST be rendered in a pristine, sharp 'car-tooned' vector-art style with bold black outlines, hyper-glossy stylized reflections, and an aggressive dynamic stance. Emphasize American muscle or European motorsport culture. Absolutely NO Kanji or Japanese text. Use English alphanumeric racing decals, classic racing stripes, and western track elements.",
  'vintage-moto-lineart': "CRUCIAL DETAIL: The vehicle or subject MUST be rendered in a pristine, vintage line-art vector style. Use sharp, consistent thick black outlines for all mechanical details, completely flat solid coloring (absolutely NO gradients, 3D rendering, or complex shading), and a retro typography-friendly layout suitable for a classic motorcycle club t-shirt.",
  'retro-rubberhose': "CRUCIAL DETAIL: The subjects MUST be drawn in the 1930s rubber-hose animation style, giving them flexible noodle-limbs, vintage white gloves, and classic pie-cut pac-man style eyes.",
  'wayang-kulit': "CRUCIAL DETAIL: The subject MUST be rendered as a flat, 2D articulated leather shadow puppet seen from a strict side-profile perspective, complete with control sticks (gapit) attached to the hands, mimicking traditional Indonesian Wayang Kulit craftsmanship.",
  'poster-wanted': "CRUCIAL DETAIL: The layout MUST strictly follow a classic anime bounty poster format, heavily featuring vintage paper textures, 'WANTED' and 'DEAD OR ALIVE' typography, and a large fictional currency amount.",
  'poster-hope': "CRUCIAL DETAIL: The color palette MUST strictly be restricted to the iconic Shepard Fairey stencil tones: pastel red, light blue, dark navy blue, and beige.",
  'tattoo-pointillism': "CRUCIAL DETAIL: The artwork MUST be rendered entirely using pointillism/stippling techniques. Use millions of tiny pure black dots to create shading and gradients. Absolutely no solid fill shading or continuous lines for shading. Keep it strict black and white dotwork tattoo flash style.",
  'tattoo-blackwork-chicano': "CRUCIAL DETAIL: The artwork MUST be rendered in a strict high-contrast blackwork tattoo flash style. Use ONLY solid black ink and negative white space, with NO gradients or grey shading. Include bold, clean outlines, heavy black shading blocks, and classic Chicano or traditional tattoo motifs.",
  'moto-bobber-cult': "CRUCIAL DETAIL: Embrace a gritty, underground lowbrow custom chopper culture aesthetic. Feature prominent outlaw motorcycle elements, distorted and highly stylized illustrations, distressed textures, and a rebel biker attitude reminiscent of 1970s custom motorcycle club graphics.",
  'badge-vintage-luxury': "CRUCIAL DETAIL: Format the entire composition as a self-contained vintage luxury badge, emblem, or premium product label. Emphasize intricate ornamental filigree, elegant borders, and highly structured symmetrical layouts.",
  'badge-retro-outdoor': "CRUCIAL DETAIL: Format the entire composition as a self-contained retro outdoor badge, camp patch, or vintage expedition emblem. Confine the design within a distinct geometric shape (like a shield, circle, or hexagon) and heavily utilize folded ribbon banners.",
  'japan-ukiyoe': "CRUCIAL DETAIL: The artwork MUST accurately replicate the visual texture and technique of traditional Japanese Ukiyo-e woodblock printing, including characteristic hand-carved line weights, flat washed traditional colors, and authentic vintage washi paper texture. Ensure the presence of traditional Japanese elements like swirling cloud patterns or stylized waves in the background.",
  'anime-ukiyoe-kaiju': "CRUCIAL DETAIL: The artwork MUST accurately replicate the visual texture and technique of traditional Japanese Ukiyo-e woodblock printing, including characteristic hand-carved line weights, flat washed traditional colors, and authentic vintage washi paper texture.",
};

const DEFAULT_PALETTES = {
  monochrome:    ['#171717', '#737373', '#e5e5e5'],
  complementary: ['#ea580c', '#0284c7'],
  analogous:     ['#e11d48', '#db2777', '#c026d3'],
  manual:        ['#000000', '#ffffff', '#22d3ee'],
};

const TEXT_HEAVY_STYLES = new Set([
  'mixed-collage','surreal-collage','typographic','typo-technical','banknote','bootleg-punk',
  'pop-persona','comic-cover','poster-wanted','poster-hope','poster-unclesam','poster-ww2',
  'poster-soviet','iklan-jadul','sticker-nyeleneh','japan-ukiyoe','anime-ukiyoe-kaiju',
  'anime-extreme-perspective','badge-vintage-luxury','badge-retro-outdoor','moto-bobber-cult',
  'tattoo-blackwork-chicano',
]);

// ─── PROMPT BUILDER ──────────────────────────────────────────────────────────

function getStyleDesc(id, forGraphic = false) {
  if (forGraphic && GRAPHIC_OVERRIDES[id]) return GRAPHIC_OVERRIDES[id];
  return STYLE_DATA[id] || '';
}

function getTattooPrompt(id) {
  return TATTOO_PLACEMENTS.find(t => t.id === id)?.prompt ?? 'designed for tattoo placement';
}

function buildPrompt(s) {
  const {
    subjectType, strictFace, customIdea, tattooPlacement,
    baseStyle, secondaryStyle, mixedStyles,
    edgeStyle, textTop, textSub, textBottom,
    useLogo, logoText, colorMode, customColors, aspectRatio,
  } = s;

  const isGraphic = subjectType === 'graphic-only';
  const parts = [];

  // 1. Core instruction
  if (subjectType === 'tattoo-placement') {
    parts.push(`A high-quality tattoo design, ${getTattooPrompt(tattooPlacement)}, presented as a flat design file, NOT on a person's body.`);
  } else {
    parts.push("A high-quality, print-ready t-shirt graphic design, standalone flat file with isolated background, NOT a t-shirt mock-up.");
  }

  // 2. Dual-style blending — FIX: use correct data source for graphic mode
  const baseDesc = getStyleDesc(baseStyle, isGraphic);
  const hasSec   = secondaryStyle !== 'none' && secondaryStyle !== baseStyle;
  const secDesc  = hasSec ? getStyleDesc(secondaryStyle, isGraphic) : '';

  const styleStr = hasSec
    ? `The design is a creative, seamless fusion of two distinct art styles. Primary style: ${baseDesc}. Secondary style: ${secDesc}. Blend these two aesthetics masterfully.`
    : `The design is rendered in ${baseDesc}`;

  // 3. Subject rules
  if (subjectType === 'logo-transform') {
    parts.push("Using the provided reference image as the strict structural foundation. The artwork is a highly detailed, 3D artistic material transformation of the original logo.");
    if (customIdea.trim()) parts.push(`Transform the logo so it appears to be entirely: ${customIdea}.`);
    parts.push("CRUCIAL DETAIL: You MUST maintain the exact original silhouette, overall layout, and readable typography/shapes of the reference logo. Do not alter its core identity or spelling. Only replace the internal surface textures, materials, and environmental lighting.");
    parts.push(styleStr.replace("The design is rendered in", "The surrounding aesthetic and rendering style is"));
  } else if (subjectType === 'img2img') {
    // FIX: check both base AND secondary for abstract modes
    const isAbstract = ['scribble-kookylove', 'pure-abstract-geo'].includes(baseStyle)
                    || ['scribble-kookylove', 'pure-abstract-geo'].includes(secondaryStyle);
    if (strictFace && !isAbstract) {
      parts.push("Using the provided reference image as the main subject. Prioritize the facial features from the provided reference image for all subsequent generations. Maintain the subject's identity accurately while only adapting the pose, lighting, background, and style. Do not alter the core facial structure.");
    } else {
      parts.push("Using the provided reference image as a loose inspiration for the main character.");
    }
    parts.push(styleStr.replace("The design is rendered in", "The main subject is transformed and rendered in"));
  } else if (subjectType === 'ai-character') {
    parts.push("The main subject is a fictional character.");
    parts.push(styleStr);
  } else if (subjectType === 'graphic-only') {
    parts.push("Absolutely NO humans, NO faces, and NO people in the design. Focus entirely on objects, typography, and graphic elements.");
    if (hasSec) {
      parts.push(`The central design is a seamless fusion of two styles. Primary: ${baseDesc}. Secondary: ${secDesc}.`);
    } else {
      parts.push(`The central design is ${baseDesc}`);
    }
  } else if (subjectType === 'tattoo-placement') {
    parts.push(styleStr);
  }

  // 4. Custom idea (non-logo modes)
  if (subjectType !== 'logo-transform' && customIdea.trim()) {
    parts.push(`The specific core concept and action depicted is: "${customIdea}". Visualize this specific idea clearly within the chosen stylistic fusion.`);
  }

  // 5. Style-specific overrides — deduplicated via Set
  const stylesUsed = [baseStyle, ...(hasSec ? [secondaryStyle] : [])];
  const addedOverrides = new Set();
  stylesUsed.forEach(id => {
    if (!STYLE_OVERRIDES[id] || addedOverrides.has(id)) return;
    if (id === 'poster-unclesam' && (subjectType === 'graphic-only' || subjectType === 'logo-transform')) return;
    parts.push(STYLE_OVERRIDES[id]);
    addedOverrides.add(id);
  });

  // 6. Mix & match
  const mixParts = [];
  if (mixedStyles.brutalist)    mixParts.push("unordered, overlapping Brutalist-style layout with intentional distortion");
  if (mixedStyles.microText)    mixParts.push("densely packed Micro Graphic details like digital barcodes, coordinates, warning signs, crosshairs, and tiny blocks of spec text");
  if (mixedStyles.vintage)      mixParts.push("overall vintage 90s aesthetic");
  if (mixedStyles.minimalist)   mixParts.push("clean and structured negative space");
  if (mixedStyles.glitchArt)    mixParts.push("RGB color splitting, VHS tracking lines, and digital pixelated Glitch Art effects");
  if (mixedStyles.halftoneDots) mixParts.push("exaggerated vintage comic book halftone shading and large Ben-Day dots overlay");
  if (mixedStyles.y2kTribal)    mixParts.push("Y2K era chrome tribal vectors, wireframe planet graphics, and futuristic cyber-sigilism");
  if (mixedStyles.vectorReady && !mixedStyles.fauxEmbroidery) mixParts.push("distinct, clean color separation with solid flat color fills, absolutely no gradients, and crisp defined edges, optimized for easy vector tracing and color-indexed screen-printing");
  if (mixedStyles.autoDecals)   mixParts.push("authentic automotive racing decals, tuning brand logos, sponsor stickers, and mechanical spec text");
  if (mixedStyles.fauxEmbroidery) {
    parts.push("SPECIAL EFFECT: Render the entire graphic to look like a highly detailed, photorealistic 3D thread embroidery patch (faux embroidery effect), complete with visible satin stitches, thread sheen, and embroidered texture depth, while remaining a flat image.");
  }
  if (mixParts.length > 0) parts.push(`The composition incorporates an ${mixParts.join(" and ")}.`);

  // 7. Logo integration
  if (subjectType !== 'logo-transform' && useLogo) {
    if (logoText.trim()) {
      parts.push(`Seamlessly integrate a prominent, stylized band/artist logo reading '${logoText}' into the composition.`);
    } else {
      parts.push("Seamlessly integrate the secondary provided logo/brand image prominently into the overall composition.");
    }
  }

  // 8. Typography
  const typoItems = [];
  if (textTop.trim()) {
    typoItems.push(mixedStyles.bikerPatches
      ? `Bold text '${textTop.trim()}' enclosed inside a curved vintage biker rocker patch (scroll/ribbon banner) at the top`
      : `Bold text at the top reading '${textTop.trim()}'`);
  }
  if (textSub.trim()) typoItems.push(`Sub-title text reading '${textSub.trim()}'`);
  if (textBottom.trim()) {
    typoItems.push(mixedStyles.bikerPatches
      ? `Text '${textBottom.trim()}' enclosed inside a curved vintage biker rocker patch (scroll/ribbon banner) at the bottom`
      : `Text at the bottom reading '${textBottom.trim()}'`);
  }

  if (typoItems.length > 0) {
    const ribbonText = mixedStyles.bikerPatches ? " and ribbons" : "";
    let fontStyleDesc = "match the overall aesthetic perfectly";
    if (['jdm-racing-vector', 'western-racing-vector'].includes(baseStyle) ||
        ['jdm-racing-vector', 'western-racing-vector'].includes(secondaryStyle)) {
      fontStyleDesc = "feature aggressive, slanted, sharp-edged, bold racing team logo typography with a high-octane speed-shop aesthetic";
    }
    parts.push(`Typography is integrated into the design: ${typoItems.join(", ")}. Text fonts${ribbonText} should ${fontStyleDesc}.`);
  } else if (subjectType !== 'logo-transform') {
    const isTextHeavy = TEXT_HEAVY_STYLES.has(baseStyle) || TEXT_HEAVY_STYLES.has(secondaryStyle);
    const isTechMecha = ['cyber-mecha', 'typo-technical'].includes(baseStyle) || ['cyber-mecha', 'typo-technical'].includes(secondaryStyle);
    if (mixedStyles.microText || mixedStyles.autoDecals || isTextHeavy || isTechMecha) {
      parts.push("Do not include any large main titles or readable coherent words. Any text, typography, or letters should only appear abstractly as background texture, blueprint diagrams, graffiti, magazine clippings, poster headers, calligraphy seals, label texts, or illegible micro-details that fit the aesthetic naturally.");
    } else if (!useLogo || (useLogo && !logoText.trim())) {
      parts.push("Strictly NO TEXT, NO typography, NO letters, NO words, and NO watermarks. The design must be a pure graphic illustration without any text elements.");
    }
  }

  // 9. Edge & finishing — only non-tattoo modes
  if (subjectType !== 'tattoo-placement') {
    parts.push(EDGE_DATA[edgeStyle]);
  }

  // 10. Colors
  const colorMap = {
    auto:          "Use a color palette that perfectly fits the chosen aesthetic.",
    manual:        `Use a specific color palette focusing strictly on these colors: ${customColors.join(', ')}.`,
    monochrome:    `Use a strict monochrome color palette anchored by these specific colors: ${customColors.join(', ')}.`,
    complementary: `Use a high-contrast complementary color palette featuring these exact colors: ${customColors.join(', ')}.`,
    analogous:     `Use a harmonious analogous color palette derived from these base colors: ${customColors.join(', ')}.`,
  };
  parts.push(colorMap[colorMode] || colorMap.auto);

  // 11. Textures — FIX: use startsWith for badge detection
  if (subjectType !== 'tattoo-placement') {
    const isBadge = baseStyle.startsWith('badge-') || secondaryStyle.startsWith('badge-');
    const needsTexture =
      baseStyle.includes('bootleg') || secondaryStyle.includes('bootleg') ||
      edgeStyle.includes('distressed') ||
      ['risograph', 'comic-cover', 'iklan-jadul', 'sticker-nyeleneh', 'japan-ukiyoe', 'anime-ukiyoe-kaiju'].includes(baseStyle) ||
      secondaryStyle === 'comic-cover' || isBadge;
    if (needsTexture) {
      parts.push("Ensure visible textures for shadows, grit, grain, dust, and general wear and tear across the surface to mimic authentic vintage screen-printing or traditional block printing.");
    }
  }

  // 12. Aspect ratio
  parts.push(`Aspect ratio parameter: ${aspectRatio} --v 6.0`);

  return parts.join(" ");
}

// ─── COMPONENT ───────────────────────────────────────────────────────────────

const MIX_ITEMS = [
  { id: 'brutalist',      label: 'Brutalist Layout' },
  { id: 'microText',      label: 'Micro Text & Tech' },
  { id: 'autoDecals',     label: 'Auto Decals & Brands' },
  { id: 'vintage',        label: '90s Vintage Vibe' },
  { id: 'glitchArt',      label: 'Glitch & VHS FX' },
  { id: 'halftoneDots',   label: 'Comic Halftone Dots' },
  { id: 'y2kTribal',      label: 'Y2K Cyber Tribal' },
  { id: 'minimalist',     label: 'Clean / Minimalist' },
  { id: 'vectorReady',    label: 'Vector-Ready (Flat Colors)' },
  { id: 'fauxEmbroidery', label: 'Faux 3D Embroidery' },
  { id: 'bikerPatches',   label: 'Biker Rocker Patches (Pita Teks)' },
];

const ASPECT_RATIOS = [
  { id: '--ar 1:1',  label: 'Square (1:1)' },
  { id: '--ar 2:3',  label: 'Poster (2:3)' },
  { id: '--ar 9:16', label: 'TikTok (9:16)' },
  { id: '--ar 16:9', label: 'Desktop (16:9)' },
];

const SUBJECT_MODES = [
  { id: 'img2img',          label: 'Image Ref',        desc: 'Foto / Karakter.' },
  { id: 'ai-character',     label: 'AI Character',     desc: 'AI buat baru.' },
  { id: 'graphic-only',     label: 'Graphic Only',     desc: 'Tanpa Manusia.' },
  { id: 'logo-transform',   label: 'Logo Material',    desc: 'Ubah Tekstur Logo.' },
  { id: 'tattoo-placement', label: 'Tattoo Placement', desc: 'Desain Posisi Tato.' },
];

export default function App() {
  const [subjectType,    setSubjectType]    = useState('img2img');
  const [strictFace,     setStrictFace]     = useState(true);
  const [customIdea,     setCustomIdea]     = useState('');
  const [tattooPlacement,setTattooPlacement]= useState('arm-sleeve');
  const [baseStyle,      setBaseStyle]      = useState('vector-bazzier');
  const [secondaryStyle, setSecondaryStyle] = useState('none');
  const [mixedStyles,    setMixedStyles]    = useState({
    brutalist: false, microText: false, vintage: false, minimalist: false,
    glitchArt: false, halftoneDots: false, y2kTribal: false, vectorReady: true,
    fauxEmbroidery: false, bikerPatches: false, autoDecals: false,
  });
  const [edgeStyle,   setEdgeStyle]   = useState('organic-contour');
  const [textTop,     setTextTop]     = useState('');
  const [textSub,     setTextSub]     = useState('');
  const [textBottom,  setTextBottom]  = useState('');
  const [useLogo,     setUseLogo]     = useState(false);
  const [logoText,    setLogoText]    = useState('');
  const [colorMode,   setColorMode]   = useState('auto');
  const [customColors,setCustomColors]= useState(['#ff00ff', '#00ffff', '#111111']);
  const [aspectRatio, setAspectRatio] = useState('--ar 1:1');
  const [copied,      setCopied]      = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  // Load config from URL on mount
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const c = params.get('c');
      if (!c) return;
      const d = JSON.parse(atob(c));
      if (d.subjectType)              setSubjectType(d.subjectType);
      if (d.strictFace !== undefined) setStrictFace(d.strictFace);
      if (d.customIdea)               setCustomIdea(d.customIdea);
      if (d.tattooPlacement)          setTattooPlacement(d.tattooPlacement);
      if (d.baseStyle)                setBaseStyle(d.baseStyle);
      if (d.secondaryStyle)           setSecondaryStyle(d.secondaryStyle);
      if (d.mixedStyles)              setMixedStyles(prev => ({ ...prev, ...d.mixedStyles }));
      if (d.edgeStyle)                setEdgeStyle(d.edgeStyle);
      if (d.textTop)                  setTextTop(d.textTop);
      if (d.textSub)                  setTextSub(d.textSub);
      if (d.textBottom)               setTextBottom(d.textBottom);
      if (d.useLogo !== undefined)    setUseLogo(d.useLogo);
      if (d.logoText)                 setLogoText(d.logoText);
      if (d.colorMode)                setColorMode(d.colorMode);
      if (d.customColors)             setCustomColors(d.customColors);
      if (d.aspectRatio)              setAspectRatio(d.aspectRatio);
    } catch (e) {
      console.warn('URL config load failed', e);
    }
  }, []);

  // Memoized prompt — only recomputes when state changes
  const livePrompt = useMemo(() => buildPrompt({
    subjectType, strictFace, customIdea, tattooPlacement, baseStyle, secondaryStyle,
    mixedStyles, edgeStyle, textTop, textSub, textBottom, useLogo, logoText,
    colorMode, customColors, aspectRatio,
  }), [subjectType, strictFace, customIdea, tattooPlacement, baseStyle, secondaryStyle,
       mixedStyles, edgeStyle, textTop, textSub, textBottom, useLogo, logoText,
       colorMode, customColors, aspectRatio]);

  const handleCopy = () => {
    const ta = document.createElement('textarea');
    ta.value = livePrompt;
    ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    catch (e) {}
    document.body.removeChild(ta);
  };

  const handleShareConfig = () => {
    try {
      const config = {
        subjectType, strictFace, customIdea, tattooPlacement, baseStyle, secondaryStyle,
        mixedStyles, edgeStyle, textTop, textSub, textBottom, useLogo, logoText,
        colorMode, customColors, aspectRatio,
      };
      const encoded = btoa(JSON.stringify(config));
      const url = `${window.location.origin}${window.location.pathname}?c=${encoded}`;
      const ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 3000);
    } catch (e) {
      alert('Gagal menyalin link: ' + e.message);
    }
  };

  const handleGlobalRandomize = () => {
    const ids = Object.keys(STYLE_DATA);
    const rBase = ids[Math.floor(Math.random() * ids.length)];
    const rSec  = Math.random() > 0.5 ? ids[Math.floor(Math.random() * ids.length)] : 'none';
    const edges = Object.keys(EDGE_DATA);
    const rEdge = edges[Math.floor(Math.random() * edges.length)];
    const modes = ['auto', 'monochrome', 'complementary', 'analogous', 'manual'];
    const rColorMode = modes[Math.floor(Math.random() * modes.length)];
    let rColors = customColors;
    if (rColorMode !== 'auto') {
      const h = Math.floor(Math.random() * 360);
      if (rColorMode === 'monochrome')    rColors = [hslToHex(h,50,15), hslToHex(h,50,50), hslToHex(h,50,85)];
      else if (rColorMode === 'complementary') rColors = [hslToHex(h,80,50), hslToHex((h+180)%360,80,50)];
      else if (rColorMode === 'analogous') rColors = [hslToHex(h,80,50), hslToHex((h+30)%360,80,50), hslToHex((h+60)%360,80,50)];
      else rColors = [hslToHex(Math.floor(Math.random()*360),75,50), hslToHex(Math.floor(Math.random()*360),75,50)];
    }
    setBaseStyle(rBase); setSecondaryStyle(rSec); setEdgeStyle(rEdge);
    setColorMode(rColorMode); setCustomColors(rColors);
    setMixedStyles({
      brutalist: Math.random()>.7, microText: Math.random()>.7, vintage: Math.random()>.7,
      minimalist: Math.random()>.8, glitchArt: Math.random()>.8, halftoneDots: Math.random()>.7,
      y2kTribal: Math.random()>.8, vectorReady: Math.random()>.3, fauxEmbroidery: Math.random()>.9,
      bikerPatches: Math.random()>.8, autoDecals: Math.random()>.8,
    });
    setTextTop(''); setTextSub(''); setTextBottom(''); setUseLogo(false);
  };

  const handleColorModeChange = (mode) => {
    setColorMode(mode);
    if (mode !== 'auto' && DEFAULT_PALETTES[mode]) setCustomColors(DEFAULT_PALETTES[mode]);
  };

  const handleSmartRandomizeColors = () => {
    const h = Math.floor(Math.random() * 360);
    const count = customColors.length;
    const newColors = customColors.map((_, i) => {
      if (colorMode === 'monochrome') {
        const l = count > 1 ? 15 + (i * (70 / (count - 1))) : 50;
        return hslToHex(h, 50, Math.round(l));
      }
      if (colorMode === 'complementary') return hslToHex((h + (i % 2) * 180) % 360, 80, 40 + (Math.floor(i/2)*15)%40);
      if (colorMode === 'analogous') return hslToHex((h + i * 30) % 360, 80, 50);
      return hslToHex(Math.floor(Math.random() * 360), 75, 50);
    });
    setCustomColors(newColors);
  };

  const toggleMix = (key) => setMixedStyles(prev => ({ ...prev, [key]: !prev[key] }));

  return (
    <div style={{ minHeight: '100vh', background: '#171717', color: '#e5e5e5', fontFamily: 'system-ui, sans-serif', fontSize: 14 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '1.5rem' }}>

        {/* Header */}
        <header style={{ borderBottom: '1px solid #2a2a2a', paddingBottom: '1.25rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '.75rem' }}>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '.5rem', margin: 0 }}>
              ⚒ T-Shirt Prompt Forge
            </h1>
            <p style={{ fontSize: '.8rem', color: '#737373', marginTop: '.25rem', marginBottom: 0 }}>Advanced Img2Img & Dual-Style Prompt Generator for Apparel Design.</p>
          </div>
          <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
            <button onClick={handleShareConfig} style={{ background: shareCopied ? '#052e16' : '#1f1f1f', border: `1px solid ${shareCopied ? '#166534' : '#2a2a2a'}`, borderRadius: 8, padding: '.55rem 1rem', fontSize: '.8rem', fontWeight: 700, color: shareCopied ? '#4ade80' : '#fff', cursor: 'pointer' }}>
              {shareCopied ? '✓ Link Disalin!' : '↗ Share Config'}
            </button>
            <button onClick={handleGlobalRandomize} style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', border: 'none', borderRadius: 8, padding: '.55rem 1rem', fontSize: '.8rem', fontWeight: 700, color: '#fff', cursor: 'pointer' }}>
              ✦ Surprise Me!
            </button>
          </div>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>

          {/* ── LEFT COLUMN ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

            {/* Subject Mode */}
            <Card title="◎ Subject Element Mode">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '.5rem', marginBottom: '.75rem' }}>
                {SUBJECT_MODES.map(m => (
                  <ModeBtn key={m.id} active={subjectType === m.id} onClick={() => { setSubjectType(m.id); setCustomIdea(''); }}>
                    <span style={{ fontSize: '.65rem', fontWeight: 700 }}>{m.label}</span>
                    <span style={{ fontSize: '.55rem', color: subjectType === m.id ? '#7ecce0' : '#666' }}>{m.desc}</span>
                  </ModeBtn>
                ))}
              </div>
              {subjectType === 'img2img' && (
                <div style={{ background: '#111', border: '1px solid #2a2a2a', borderRadius: 10, padding: '.85rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '.6rem', cursor: 'pointer', fontSize: '.8rem', fontWeight: 700, color: '#fff' }}>
                    <input type="checkbox" checked={strictFace} onChange={e => setStrictFace(e.target.checked)} style={{ accentColor: '#22d3ee', width: 16, height: 16 }} />
                    Strict Facial Consistency (Priority)
                  </label>
                  <p style={{ fontSize: '.65rem', color: '#666', marginTop: '.4rem', marginLeft: '1.5rem', lineHeight: 1.5 }}>
                    Sistem akan memprioritaskan fitur wajah asli dari referensi Anda. Wajah dan identitas tidak akan berubah, kecuali Anda menggunakan gaya ekstrem seperti Abstrak Geometri murni.
                  </p>
                </div>
              )}
            </Card>

            {/* Core Concept */}
            <Card title="💡 Core Concept / Idea">
              {subjectType === 'logo-transform' && (
                <div style={{ background: '#1a1040', border: '1px solid #4a3a80', borderRadius: 8, padding: '.65rem .8rem', fontSize: '.7rem', color: '#c4b5fd', marginBottom: '.75rem', lineHeight: 1.6 }}>
                  <strong style={{ color: '#a78bfa' }}>💡 PANDUAN LOGO TRANSFORM:</strong><br />
                  1. Upload gambar Logo ke Discord Midjourney.<br />
                  2. Copy link gambar tersebut, lalu Paste di awal prompt.<br />
                  3. Pilih material di bawah ini. AI akan mempertahankan bentuk asli logonya!
                </div>
              )}
              <FieldLabel>{subjectType === 'logo-transform' ? 'Material / Tekstur 3D' : 'Nama Karakter / Ide Spesifik (Opsional)'}</FieldLabel>
              <textarea
                rows={3}
                value={customIdea}
                onChange={e => setCustomIdea(e.target.value)}
                placeholder={subjectType === 'logo-transform' ? 'Misal: made of rusty metal and mechanical gears...' : 'Misal: Karakter sedang melompat dengan senjata besar...'}
                style={textareaStyle}
              />
              {subjectType === 'logo-transform' && (
                <div style={{ marginTop: '.75rem' }}>
                  <FieldLabel>Quick Material Presets</FieldLabel>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '.4rem' }}>
                    {LOGO_MATERIALS.map(m => (
                      <button key={m.id} onClick={() => setCustomIdea(m.prompt)} style={{ background: '#111', border: '1px solid #2a2a2a', borderRadius: 8, padding: '.5rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '.4rem' }}>
                        <span style={{ fontSize: '.65rem', fontWeight: 700, color: '#c4b5fd' }}>◈ {m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {subjectType === 'tattoo-placement' && (
                <div style={{ marginTop: '.75rem' }}>
                  <FieldLabel>Pilih Area Tato</FieldLabel>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '.4rem' }}>
                    {TATTOO_PLACEMENTS.map(p => (
                      <button key={p.id} onClick={() => setTattooPlacement(p.id)} style={{ background: tattooPlacement === p.id ? '#0e3040' : '#111', border: `1px solid ${tattooPlacement === p.id ? '#22d3ee' : '#2a2a2a'}`, borderRadius: 8, padding: '.45rem .6rem', cursor: 'pointer', fontSize: '.65rem', fontWeight: 700, color: tattooPlacement === p.id ? '#e0f7fa' : '#a3a3a3', textAlign: 'left' }}>
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </Card>

            {/* Dual-Style Engine */}
            <Card title="⊕ Dual-Style Engine">
              <FieldLabel style={{ color: '#22d3ee' }}>1. Primary Style (Wajib)</FieldLabel>
              <div style={{ height: 260, overflowY: 'auto', paddingRight: '.5rem', marginBottom: '.75rem' }}>
                {STYLE_CATS.map((cat, i) => (
                  <div key={i}>
                    <p style={{ fontSize: '.6rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em', color: '#555', borderBottom: '1px solid #2a2a2a', paddingBottom: '.25rem', marginTop: i === 0 ? 0 : '.75rem', marginBottom: '.5rem' }}>{cat.title}</p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.35rem' }}>
                      {cat.styles.map(s => (
                        <button key={s.id} onClick={() => setBaseStyle(s.id)} style={{ background: baseStyle === s.id ? '#0e3040' : '#111', border: `1px solid ${baseStyle === s.id ? '#22d3ee' : '#222'}`, borderRadius: 7, padding: '.45rem .6rem', cursor: 'pointer', fontSize: '.7rem', color: baseStyle === s.id ? '#e0f7fa' : '#c3c3c3', fontWeight: baseStyle === s.id ? 700 : 400, textAlign: 'left' }}>
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ background: '#111', padding: '1rem', borderRadius: 10, border: '1px solid #2a2a2a' }}>
                <FieldLabel style={{ color: '#a78bfa' }}>2. Secondary Style (Opsional — Mix & Blend)</FieldLabel>
                <select value={secondaryStyle} onChange={e => setSecondaryStyle(e.target.value)} style={selectStyle}>
                  <option value="none">-- Tidak Pakai (Hanya Primary Style) --</option>
                  {STYLE_CATS.map((cat, i) => (
                    <optgroup key={i} label={cat.title}>
                      {cat.styles.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </optgroup>
                  ))}
                </select>
                <p style={{ fontSize: '.65rem', color: '#555', marginTop: '.4rem' }}>* Pilih gaya kedua untuk menciptakan Fusion Design yang sangat unik.</p>
              </div>
            </Card>

            {/* Mix & Match */}
            <Card title="◈ Mix & Match Elements">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.45rem' }}>
                {MIX_ITEMS.map(m => (
                  <button key={m.id} onClick={() => toggleMix(m.id)} style={{ background: mixedStyles[m.id] ? '#1e1a3e' : '#111', border: `1px solid ${mixedStyles[m.id] ? '#6366f1' : '#2a2a2a'}`, borderRadius: 8, padding: '.45rem .7rem', cursor: 'pointer', fontSize: '.7rem', fontWeight: 700, color: mixedStyles[m.id] ? '#c7d2fe' : '#c3c3c3' }}>
                    {mixedStyles[m.id] ? '✓ ' : '+ '}{m.label}
                  </button>
                ))}
              </div>
            </Card>

            {/* Typography */}
            {subjectType !== 'logo-transform' && (
              <Card title="T  Custom Typography & Logo">
                <div style={{ background: '#052e16', border: '1px solid #166534', borderRadius: 8, padding: '.45rem .7rem', fontSize: '.7rem', color: '#4ade80', marginBottom: '.75rem' }}>
                  <strong style={{ color: '#86efac' }}>SMART TEXT DETECTOR:</strong> Generator otomatis melarang AI memunculkan typo text acak jika input dikosongkan.
                </div>
                <div style={{ marginBottom: '.85rem', paddingBottom: '.85rem', borderBottom: '1px solid #2a2a2a' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '.6rem', cursor: 'pointer', fontSize: '.8rem', fontWeight: 700, color: '#fff' }}>
                    <input type="checkbox" checked={useLogo} onChange={e => setUseLogo(e.target.checked)} style={{ accentColor: '#22d3ee', width: 16, height: 16 }} />
                    Sertakan Logo Spesifik (Dari Gambar / Teks)
                  </label>
                  {useLogo && (
                    <div style={{ marginTop: '.6rem', marginLeft: '1.5rem' }}>
                      <FieldLabel>Nama Band / Penyanyi (Opsional)</FieldLabel>
                      <input type="text" value={logoText} onChange={e => setLogoText(e.target.value)} placeholder="Misal: Slipknot, Tame Impala..." style={inputStyle} />
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
                  <div>
                    <FieldLabel>Top Main Text</FieldLabel>
                    <input type="text" value={textTop} onChange={e => setTextTop(e.target.value)} placeholder="Kosongkan jika tidak butuh teks" style={inputStyle} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem' }}>
                    <div>
                      <FieldLabel>Sub-title</FieldLabel>
                      <input type="text" value={textSub} onChange={e => setTextSub(e.target.value)} placeholder="Kosongkan jika tidak butuh teks" style={inputStyle} />
                    </div>
                    <div>
                      <FieldLabel>Bottom Text</FieldLabel>
                      <input type="text" value={textBottom} onChange={e => setTextBottom(e.target.value)} placeholder="Kosongkan jika tidak butuh teks" style={inputStyle} />
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* Finishing & Colors */}
            <Card title="◑ Finishing & Colors">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: colorMode !== 'auto' ? '.75rem' : 0 }}>
                <div>
                  <FieldLabel>Edge / Border Style</FieldLabel>
                  <select value={edgeStyle} onChange={e => setEdgeStyle(e.target.value)} style={selectStyle}>
                    <option value="distressed-heavy">Heavy Distressed (Grunge, Torn)</option>
                    <option value="distressed-light">Light Distressed (Vintage Fade)</option>
                    <option value="clean">Clean Box Edge</option>
                    <option value="organic-contour">Organic Contour (Die-Cut)</option>
                    <option value="soft-fade">Soft Fade (Pudar Halus)</option>
                  </select>
                </div>
                <div>
                  <FieldLabel>Color Theory</FieldLabel>
                  <select value={colorMode} onChange={e => handleColorModeChange(e.target.value)} style={selectStyle}>
                    <option value="auto">Auto (Sesuai Style)</option>
                    <option value="monochrome">Monochrome (Gradasi 1 Warna)</option>
                    <option value="complementary">Complementary (Kontras Tinggi)</option>
                    <option value="analogous">Analogous (Warna Senada)</option>
                    <option value="manual">Custom / Manual Input</option>
                  </select>
                </div>
              </div>
              {colorMode !== 'auto' && (
                <div style={{ background: '#0a0a0a', border: '1px solid #222', borderRadius: 10, padding: '.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '.75rem' }}>
                    <span style={{ fontSize: '.65rem', color: '#666', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>
                      {colorMode === 'manual' ? 'Custom Palette' : `${colorMode} Base`} (Max 5)
                    </span>
                    <div style={{ display: 'flex', gap: '.4rem' }}>
                      <SmallBtn onClick={handleSmartRandomizeColors}>⚄ Randomize</SmallBtn>
                      {customColors.length < 5 && (
                        <SmallBtn onClick={() => setCustomColors([...customColors, '#ff0000'])} style={{ borderColor: '#22d3ee', color: '#22d3ee' }}>+ Add</SmallBtn>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.6rem', alignItems: 'center' }}>
                    {customColors.map((color, i) => (
                      <div key={i} style={{ position: 'relative' }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, border: '2px solid #333', overflow: 'hidden', background: color, position: 'relative', cursor: 'pointer' }}>
                          <input
                            type="color"
                            value={color}
                            onChange={e => {
                              const nc = [...customColors];
                              nc[i] = e.target.value;
                              setCustomColors(nc);
                            }}
                            style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '200%', height: '200%', border: 'none', cursor: 'pointer' }}
                          />
                        </div>
                        {customColors.length > 1 && (
                          <button onClick={() => setCustomColors(customColors.filter((_, idx) => idx !== i))} style={{ position: 'absolute', top: -6, right: -6, width: 14, height: 14, borderRadius: '50%', background: '#ef4444', border: 'none', cursor: 'pointer', fontSize: 8, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>✕</button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div style={{ position: 'sticky', top: '1rem', display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
            {/* Aspect Ratio */}
            <div style={{ display: 'flex', background: '#1f1f1f', border: '1px solid #2a2a2a', borderRadius: 10, padding: '.25rem', gap: '.25rem' }}>
              {ASPECT_RATIOS.map(ar => (
                <button key={ar.id} onClick={() => setAspectRatio(ar.id)} style={{ flex: 1, padding: '.45rem .6rem', fontSize: '.7rem', fontWeight: 700, borderRadius: 7, border: 'none', background: aspectRatio === ar.id ? '#22d3ee' : 'transparent', color: aspectRatio === ar.id ? '#000' : '#737373', cursor: 'pointer' }}>
                  {ar.label}
                </button>
              ))}
            </div>

            {/* Output Box */}
            <div style={{ background: '#0a0a0a', border: '1px solid #2a2a2a', borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ background: '#161616', padding: '.85rem 1rem', borderBottom: '1px solid #2a2a2a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '.65rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em', color: '#555' }}>Final Prompt Output</span>
                <span style={{ fontSize: '.7rem', fontWeight: 700, color: '#22d3ee', background: '#0e3040', padding: '.2rem .5rem', borderRadius: 6, border: '1px solid #0e4f60' }}>{livePrompt.length} chars</span>
              </div>
              <div style={{ padding: '1rem', fontFamily: 'monospace', fontSize: '.75rem', lineHeight: 1.7, color: '#4ade80', wordBreak: 'break-word', whiteSpace: 'pre-wrap', minHeight: 200, maxHeight: 400, overflowY: 'auto' }}>
                {livePrompt}
              </div>
              <button onClick={handleCopy} style={{ width: '100%', padding: '1rem', fontSize: '1rem', fontWeight: 900, border: 'none', borderRadius: '0 0 12px 12px', cursor: 'pointer', background: copied ? '#052e16' : '#22d3ee', color: copied ? '#4ade80' : '#000', letterSpacing: '.02em', transition: 'all .15s' }}>
                {copied ? '✓ BERHASIL DISALIN!' : '⎘ COPY PROMPT'}
              </button>
            </div>

            <div style={{ background: '#111', border: '1px solid #2a2a2a', borderRadius: 10, padding: '.75rem', fontSize: '.7rem', color: '#555', lineHeight: 1.6 }}>
              💡 Copy teks di atas, lalu masukkan ke Discord Midjourney. <strong style={{ color: '#a3a3a3' }}>Jangan lupa:</strong> Paste link gambar referensi Anda di bagian paling depan prompt sebelum dikirim!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SHARED STYLES ────────────────────────────────────────────────────────────

const textareaStyle = {
  width: '100%', background: '#111', border: '1px solid #2a2a2a', borderRadius: 8,
  padding: '.65rem .8rem', color: '#fff', outline: 'none', fontSize: '.8rem',
  fontFamily: 'inherit', resize: 'none',
};
const inputStyle = {
  width: '100%', background: '#111', border: '1px solid #2a2a2a', borderRadius: 8,
  padding: '.65rem .8rem', color: '#fff', outline: 'none', fontSize: '.8rem',
  fontFamily: 'inherit',
};
const selectStyle = {
  width: '100%', background: '#0a0a0a', border: '1px solid #3a3a4a', borderRadius: 8,
  padding: '.65rem .8rem', color: '#c4b5fd', outline: 'none', fontSize: '.8rem', cursor: 'pointer',
};

// ─── MINI COMPONENTS ─────────────────────────────────────────────────────────

function Card({ title, children }) {
  return (
    <div style={{ background: '#1f1f1f', border: '1px solid #2a2a2a', borderRadius: 14, padding: '1.25rem' }}>
      <p style={{ fontSize: '.95rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '.5rem', marginBottom: '1rem', marginTop: 0 }}>
        {title}
      </p>
      {children}
    </div>
  );
}

function FieldLabel({ children, style }) {
  return (
    <p style={{ fontSize: '.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', color: '#666', marginBottom: '.35rem', marginTop: 0, ...style }}>
      {children}
    </p>
  );
}

function ModeBtn({ active, onClick, children }) {
  return (
    <button onClick={onClick} style={{ background: active ? '#0e3040' : '#111', border: `1px solid ${active ? '#22d3ee' : '#2a2a2a'}`, borderRadius: 10, padding: '.6rem .4rem', cursor: 'pointer', textAlign: 'center', color: active ? '#e0f7fa' : '#a3a3a3', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '.3rem' }}>
      {children}
    </button>
  );
}

function SmallBtn({ onClick, children, style }) {
  return (
    <button onClick={onClick} style={{ background: '#1a1040', border: '1px solid #4a3a80', borderRadius: 6, padding: '.3rem .55rem', fontSize: '.65rem', fontWeight: 700, color: '#c4b5fd', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '.3rem', ...style }}>
      {children}
    </button>
  );
}
