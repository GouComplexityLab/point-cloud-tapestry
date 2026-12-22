# 裙装点云 · Skirt point clouds

下面四个 PLY 采用二进制小端格式，均可直接拖入中文版或英文版。每个文件包含 80,000 个三维坐标，Y 朝上，Z 朝前。内置款式也可从下拉菜单选择。

Each little-endian PLY contains 80,000 XYZ samples, +Y up and +Z toward the front. Drop it into either language edition, or choose the corresponding built-in design from the garment menu.

| 数据 / Sample | 裙型 / Original asset | 作者 / Author | 许可 / License |
|---|---|---|---|
| [pencil.ply](pencil.ply) | [一步裙 · Pencil Skirt](https://vinish.dev/free-3d-models/pants-shorts-and-skirts#pencil-skirt) | vinish.dev | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [denim.ply](denim.ply) | [丹宁伞裙 · A-Line Denim Skirt](https://vinish.dev/free-3d-models/pants-shorts-and-skirts#a-line-denim-skirt) | vinish.dev | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [pleats.ply](pleats.ply) | [学院褶裙 · Pleated Plaid Skirt](https://vinish.dev/free-3d-models/pants-shorts-and-skirts#pleated-plaid-skirt) | vinish.dev | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [maxi.ply](maxi.ply) | [及踝长裙 · Long Maxi Skirt](https://mint.gg/free-3d-models/long-maxi-skirt) | Mint (mint.gg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

## 选取与改动

- 原始网格的来源与许可证沿用本地“一步裙”和“百裙图谱”的逐款记录，见 [sources.json](sources.json)。每款的完整采样文件含 320 万个表面点。每份随附的 PLY 从中抽取 8 万点，应用内独立显示其中 3 万点。点数表示表面采样密度，不能作为实测精度。
- 一步裙沿用原项目改款的版型、省道、褶皱和后开衩，内置款直接提取控制顶点。其余三款按角度和高度划分原点云，提取径向截面并平滑，转成 96 × 64 格的布面。所有款式均重新映射图案、着色并支持动态变形。横向和纵向保持等比，按展示空间统一缩放，各款展示尺寸不能用于量体。
- 转发时请保留上表中的原模型、作者、许可链接和相应改动说明。

## 导入自己的点云

1. 选取只有裙身的单层外表面，去掉人物、衣架、地板和远离裙身的孤点。腰头朝正轴方向，裙摆朝负轴方向。可自动判断轴向，也可手选 +X、+Y 或 +Z。建议使用覆盖全周、分布均匀的两万个以上采样点。
2. 支持 XYZ、TXT、CSV、OBJ 的 v 顶点、ASCII 或二进制 PLY 的标量顶点属性，以及 N × 3 或更多列的数值 NPY。默认读取前三列为 x、y、z。表头含 x、y、z 的 CSV 可以调整列序。忽略原颜色、面索引与法线。文件上限 256 MiB，至少需要 96 个有限坐标点。
3. 选择方程、密度和种子，然后开始模拟。浏览器在本机解析。大文件采用固定种子的蓄水池抽样，最多 16 万点参与轮廓拟合，最多 3 万点显示。共用 97 × 65 个布料节点。角向闭合，上端为腰头，后中缝在 u = 0/1。新导入的裙型将下方四分之一的后中缝设为可活动开衩。
4. 这种算法假设每个方向都有唯一的外轮廓。多层裙、深褶、自相交、带袖连衣裙或只有正面的扫描数据可能失真。导入随附 PLY 时会从稀疏子集重新拟合，与直接选择内置数据有所不同。

## Sampling and modifications

The earlier pencil-skirt and hundred-skirt projects sampled 3.2 million surface points per design from digital garments. Source identifiers, licenses, counts and checksums are in [sources.json](sources.json). The bundled PLY files each carry a deterministic 80,000-point subset. The app displays 30,000 per example. These are surface samples of modeled shapes with display scaling, unsuitable for physical measurement.

The first built-in shape retains the original adaptation's silhouette, darts, folds, back vent and control vertices. The others use smoothed radial sections estimated from the complete clouds. Their material patterns, colors and draping have been reworked. Keep the table of authors, source links, licenses and modification notes when sharing these designs.

## Importing a garment

1. Isolate a complete single-layer skirt. Remove the wearer, stand, floor and outliers. Orient the waistband toward a positive axis. Select Auto or +X, +Y, +Z. Prefer 20,000 or more evenly spaced points covering the full circumference.
2. Use XYZ, TXT, CSV, OBJ vertices, ASCII or binary PLY with scalar vertex properties, or numeric NPY arrays with at least three columns. Coordinates occupy the first three columns by default. CSV headers can specify a different x, y, z order. Original colors, faces and normals are ignored. Files must fit within 256 MiB and contain at least 96 finite points.
3. Choose the equation, density and seed, then run the simulation. All parsing runs locally. The importer uses deterministic reservoir sampling up to 160,000 points for fitting and 30,000 for display. It fits a 97 × 65 control lattice with the waistband at the top, u = 0/1 at the back seam and a movable vent in the bottom quarter.
4. A single radial envelope cannot resolve multiple layers, sleeves, folded-over fabric or incomplete scans. Re-importing a reduced PLY gives an approximate refit that can differ from the built-in design.

## 随附数据与复核 / Included data and verification

发布版带有四份 PLY 样本、用于绘制的 [控制网格与显示点](../src/inputs.js) 和 [一步裙参考场](../src/reference.json)。[来源记录](sources.json) 的 archive_source 字段用于追溯完整采样档案。每款 320 万点的原始采样档案另行保存，重建网页只需要本仓库文件。可从仓库根目录运行以下命令。

This edition includes the four PLY samples, [control meshes and display points](../src/inputs.js) and [reference field](../src/reference.json). The archive_source entries in [the manifest](sources.json) identify the full 3.2-million-point archives, which are stored separately. Everything needed to rebuild the two pages is included here. Run these checks from the project root.

```powershell
python -X utf8 build.py --check
node tests/import.test.cjs
```
