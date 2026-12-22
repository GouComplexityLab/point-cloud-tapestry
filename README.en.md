# Turing Atelier · The Art of Reaction–Diffusion on Point Clouds

[简体中文](README.md)　/　**English**　　 [Quick start](#quick-start) · [Five colorways](#one-print-five-colorways) · [How it works](#how-it-works)

How does a cloud of points turn into a skirt covered with gold rings? Watch a pattern grow across the fabric, pull the hem, add a breeze and see five models wear the same print.

[![In Bloom. The full 39-second preview links to the English MP4 with sound.](docs/images/in-bloom-en.webp)](media/bloom-en.mp4?raw=true)

**In Bloom · A Dr. Gou No. 22 Production**

The skirt begins its turn in **Points** view. Around the third second, the points give way to **Fabric** and the print moves with the hem in the breeze. The skirt completes its turn at eight seconds, when the first model appears. All five looks share the screen at 33 seconds, followed by the closing title and credit at 37 seconds.

The animation above plays the full film at its original speed without sound. Click it for the English MP4 with music. To jump to a specific look, open [index.html](index.html#en) in the extracted folder, switch to English and select a model.

[English · 39 s](media/bloom-en.mp4?raw=true)　·　[Chinese · 39 s](media/bloom-zh.mp4?raw=true)　·　[Chinese portrait cut · 39 s](media/bloom-vertical.mp4?raw=true)　·　[Turn in the breeze · 8 s](media/breeze.mp4?raw=true)

## Quick start

On GitHub, choose **Code → Download ZIP**. Extract the entire folder and keep its structure so the studio can find the portraits and films.

| To do this | Open this file in the extracted folder |
| --- | --- |
| Launch in English on Windows | Double-click [start-en.bat](start-en.bat) or run `start.bat en` |
| Launch in Chinese on Windows | Double-click [start.bat](start.bat) |
| Open the studio directly in a browser | [English](Turing%20Atelier%20·%20English.html) or [中文](纹序·中文工作室.html) |
| Watch the campaign | [Bilingual film player](index.html#en) with chapter buttons, alternate cuts and downloadable posters |

The studio works offline in Edge or Chrome. No Python, Blender or plugins are required to run it. The browser processes imports locally. HTML links in a GitHub repository lead to files. Open the local copies or use a deployed website to run the pages.

![The English studio with a draggable skirt on the left and point cloud, equation, finish and palette controls on the right](docs/images/english.jpg)

## Make a Gilded Peacock skirt

1. **Watch the pattern grow.** Start with the default pencil skirt, Brusselator, seed `3071`, density `1.00` and satin. Press play in the lower left or scrub through all 21 frames.
2. **Read the same frame three ways.** Switch between **Points**, **Field** and **Fabric**. The palette maps neighboring concentrations to the golden rings and deep green ground.
3. **Try the drape.** Pull the hem and release it. Drag the background to orbit and scroll to zoom. Turn on **Breeze** and **Spin**, then use the adjacent settings to adjust wind and softness.
4. **Change one variable.** Try Gray–Scott and select **Simulate & render** to explore branching forms. Run the simulation again after changing the shape, equation, density or seed. Finish and palette changes apply immediately.

| ① Surface samples | ② Concentration field | ③ Printed satin |
| :---: | :---: | :---: |
| ![Colored sample points](docs/images/points.jpg) | ![Concentration field](docs/images/field.jpg) | ![Gilded Peacock satin](docs/images/fabric.jpg) |

## One print, five colorways

Choose **Lookbook → Try my print**. All five looks use the selected frame and fabric finish. Each model keeps her own campaign colorway. Returning to the studio preserves the palette you selected there.

![Qinglan in teal, Zhixia in porcelain blue, Wantang in crimson, Ruche in black and ivory, and Xingyao in amethyst and gold](docs/images/fit.jpg)

| Chapter | Full portrait | Styling | Skirt colorway |
| --- | --- | --- | --- |
| 00:08 | [Qinglan](media/look01.png) | Modern Chinese | Gilded Peacock · teal and gold |
| 00:13 | [Zhixia](media/look02.png) | Parisian chic | Porcelain Blue · ivory and cobalt |
| 00:18 | [Wantang](media/look03.png) | Shanghai retro | Crimson Haze · burgundy and scarlet |
| 00:23 | [Ruche](media/look04.png) | Urban minimalism | Lunar Eclipse · black and warm white |
| 00:28 | [Xingyao](media/look05.png) | Evening glamour | Gilded Amethyst · violet and gold |

The five fictional adult models were created for this project with AI. The fitting view projects the print along the waist, hips and hem in each front photograph. It keeps those pencil-skirt silhouettes even when you design a longer skirt. Use it to compare color and pattern. It cannot predict garment sizing. The original campaign portraits and films remain unchanged.

## Two interactive designs

| Pencil skirt · Gilded Peacock | Denim A-line · Porcelain Air |
| :---: | :---: |
| [![Gilded Peacock skirt](examples/一步裙·鎏金孔雀.png)](examples/一步裙·鎏金孔雀.html) | [![Porcelain Air skirt](examples/Porcelain-Air.png)](examples/Porcelain-Air.html) |
| Brusselator · 3071 · 1.00 · satin | Gray–Scott · 1049 · 1.25 · matte |
| [Interactive HTML](examples/一步裙·鎏金孔雀.html) · [GLB](examples/一步裙·鎏金孔雀.glb) · [PNG](examples/一步裙·鎏金孔雀.png) | [Interactive HTML](examples/Porcelain-Air.html) · [GLB](examples/Porcelain-Air.glb) · [PNG](examples/Porcelain-Air.png) |

Open either example locally to change the view, start a breeze or pull the fabric. Use **Export** to save your own design. **Interactive HTML** preserves the pose, frame and settings in one shareable page. The two **PNG** options save a snapshot or flat print map. **GLB** stores the current drape and texture. **PLY** stores surface samples and field values. An exported HTML file embeds some coordinates from your imported garment. Keep this in mind when sharing a design.

## How it works

- **Geometry** · Start with a pencil, denim A-line, pleated or maxi skirt. To try the importer, open [denim.ply](data/denim.ply) and choose +Y up. It also accepts XYZ, TXT, CSV, OBJ vertices and NPY coordinate arrays. Each example cloud contains 80,000 samples. A single outer layer with a complete circumference and the waistband at the top works best. [Data, attribution and import guide](data/README.md)
- **Pattern** · The default design uses a precomputed 3.2-million-point field with closest-point extension and semi-implicit Fourier diffusion, following [Macdonald, Merriman and Ruuth](https://doi.org/10.1073/pnas.1221408110). For new settings, the browser solves a finite-volume model on 193 × 129 samples of a surface reconstructed from the cloud. Choose Brusselator, Schnakenberg or Gray–Scott. [Equations and coefficients](data/MODELS.md)
- **Cloth** · A 96 × 64 grid of constrained cells drives the drape. Material coordinates carry the pattern with the moving fabric. Waistbands, seams and gradients are design details. Verify physical measurements and print specifications before manufacture.

## Build and publish

The finished pages are ready to use. If you edit [src](src), rebuild them from the repository root with Python 3.10 or newer. The build uses only the standard library. Numerical tests use Node.js 20 or newer.

```powershell
python -X utf8 build.py
python -X utf8 build.py --check
node tests/import.test.cjs
node tests/solver.cjs --all
```

[Publishing and testing](docs/PUBLISH.md#english) · [36 solver checks](tests/solver-log.txt) · [Film verification](production/delivery.json) · [Mobile view](docs/images/mobile.jpg)

## Credits

The pencil, denim A-line and pleated skirts are based on vinish.dev assets under CC BY 4.0. The maxi skirt is based on a Mint asset under CC0 1.0. Adaptations include sampling, surface reconstruction, print design and cloth simulation. Keep the [asset credits and modifications](data/README.md) and [film, image and music credits](media/credits.txt) with the work. The model licenses apply to their respective source assets. No blanket license has been selected for this repository’s code or media.
