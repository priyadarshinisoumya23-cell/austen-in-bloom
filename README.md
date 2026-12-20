# Austen in Bloom

A painted garden, a Regency library with two books that open, three rooms at Pemberley and the lane by Longbourn, Barton Cottage with Marianne's meadow and the Willow Garden, and a museum gallery.

    npm install
    npm run dev

On Windows PowerShell, type `npm.cmd` in place of `npm`.

`npm run build` writes a static site to `dist/`, ready for any host.

## Using your own pictures

Replace the file, keep the name, reload. Nothing else to change.

| What | File | Shape |
| --- | --- | --- |
| Pride & Prejudice cover collage | `public/images/pride/cover.jpg` | tall, about 2:3 |
| Sense & Sensibility cover collage | `public/images/sense/cover.jpg` | tall, about 2:3 |
| Chapter pictures | `public/images/pride/01.webp` to `12.webp`, same in `sense/` | 900 x 1200 |
| View from the library window | `public/images/backgrounds/library-window.webp` | any |
| Gallery pictures | `public/images/paintings/`, then add an entry in `src/data/paintings.js` | any |

The leather, gold tooling, torn parchment and pressed flowers are added around the collage by `src/components/covers.js`.
To use a .jpg or .png for a chapter, change that chapter's `image` in `src/data/prideMoments.js` or `senseMoments.js`.

## Where things live

- `src/data/`: every chapter, quotation, reflection, painting and flower
- `src/pages/`: Home (the garden), House (Pemberley and Barton Cottage) and Gallery
- `src/components/`: Library, BookExperience, BookPage, PageTurn, BookCover, Navbar, LoadingScreen, MusicToggle, Letter, Journal
- `src/scenes/`: the 3D scenes. `roomkit.js` is the furniture workshop and `rooms3d.js` furnishes each room, and `outdoors3d.js` plants the lane and the Willow Garden
- `src/data/rooms.js`: what can be found in each room; `src/data/characters.js`: the portrait walls
- `src/garden/`: what the garden is made of
- `src/audio.js`: music, birds, hearth, rain and paper, generated in the browser
- `tools/`: the Python and C used to paint the chapter pictures. Not needed to run the site.

## Picture credits

- Both book covers were composed for this site from its own paintings, silhouettes and pressed flowers (`tools/collage.js`), with Austen's public-domain text.
- Claude Monet, *Water Lilies* and *Stacks of Wheat (End of Summer)*: Art Institute of Chicago, public domain, cropped.
- Claude Monet, *Water Lilies* (1919): The Metropolitan Museum of Art, public domain.
- Vincent van Gogh, *The Poet's Garden*; Gustave Caillebotte, *Paris Street; Rainy Day*; Georges Seurat, *A Sunday on La Grande Jatte*: Art Institute of Chicago, public domain, cropped.
- J. M. W. Turner, *The Wreck of a Transport Ship*: public domain.
- All chapter pictures and the other gallery pictures were made for this site.

The pictures in `public/images/rooms/` stand in for the rooms on devices without 3D. After changing a room, retake them with `python3 tools/shoot_rooms.py posters`.

`?flat` shows the version for devices without 3D.
