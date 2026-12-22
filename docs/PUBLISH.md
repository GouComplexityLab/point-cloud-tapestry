# 发布与测试 · Publishing and testing

[中文主页](../README.md) · [English overview](../README.en.md) · [English instructions](#english)

## 中文

### 上传 GitHub

1. 新建空仓库。将本目录**里面的文件和子目录**放在仓库根目录，让 README.md、index.html、start.bat 与 media 处于同一级。可以使用 GitHub Desktop，也可以在网页选择 **Add file → Upload files**。网页一次最多上传 100 个文件，每个文件上限 25 MiB。本发布副本按这两项限制整理。[GitHub 上传说明](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)
2. 请保留 `.gitattributes`、`.gitignore`、`.nojekyll`，并确认 media 下有 4 部影片、5 张定妆照、3 张封面和 credits.txt。外层下载压缩包、缓存和原始采样档案无需提交。
3. 打开仓库首页和 [英文说明](../README.en.md)。动态预览使用本仓库里的 39 秒 WebP，点击可获取有声 MP4。GitHub 文件页以源码或下载方式提供 HTML。
4. 如需在线交互，进入 **Settings → Pages**，选择 **Deploy from a branch**，选定存放文件的分支和根目录 `/ (root)` 后保存。部署完成后打开 Pages 显示的网址。首页是 [双语影片播放器](../index.html)，右上方可进入工作室。分享英文入口时在网址末尾加 `#en`。启用公开站点前请确认发布范围。[GitHub Pages 配置说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

### 在本机检查

双击 BAT 即可运行。命令行的 `/check` 只打印将要打开的本地页面路径，便于在不启动浏览器的情况下检查文件。下面的基础检查使用 Python 3.10+ 和 Node.js 20+。工作室用户无需安装它们。

```powershell
.\start.bat /check
.\start-en.bat /check
python -X utf8 build.py --check
python -X utf8 tests/release.py
node tests/import.test.cjs
node tests/solver.cjs --all
```

如需在浏览器里自动测试，另装 Edge、Playwright。影片解码检查使用 imageio-ffmpeg。测试会检查真实画布上的五种裙装颜色、语言切换、帧变化、拉扯、微风、导入、导出、影片以及无 WebGL 时的软件绘制。

```powershell
python -m pip install playwright imageio-ffmpeg
python -X utf8 tests/studio_test.py
python -X utf8 production/verify.py
```

### 文件位置

| 目录 | 内容 |
| --- | --- |
| [src](../src) | 界面、求解器、布料、材质和导出逻辑，内含控制网格、显示点和参考场 |
| [data](../data/README.md) | 四个 PLY 样本、[方程](../data/MODELS.md)和署名 |
| [examples](../examples) | 两套独立 HTML、GLB 和 PNG |
| [media](../media/credits.txt) | 影片、封面和人物定妆图。另见[画册截图](images/gallery.jpg)与[放映页截图](images/cinema.jpg) |
| [production](../production) | [拍摄时的记录](../production/capture-report.json)、[发布版校验值](../production/delivery.json)和影片验证脚本 |
| [tests](../tests) | 导入、数值、浏览器和发布核验。更新示例用 `python -X utf8 tests/examples.py`，更新文档截图用 `python -X utf8 tests/preview.py --all`，二者会覆盖对应输出 |

三部 39 秒宣传片共用 8 秒的开场和新版配乐。开场先展示点云，约第 3 秒过渡到布面，整圈旋转共 240 帧。上传前可对照 [录制记录](../production/capture-report.json) 检查开场，并按 [发布清单](../production/delivery.json) 核验影片和定妆照。

## English

### Publishing the project

1. Create an empty repository. Put the **contents** of this folder at the repository root so README.md, index.html, start.bat and media sit side by side. Use GitHub Desktop or **Add file → Upload files**. This distribution fits the browser limits of 100 files per upload and 25 MiB per file. [GitHub upload guide](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)
2. Keep `.gitattributes`, `.gitignore` and `.nojekyll`. Check that media contains four films, five portraits, three covers and credits.txt. Leave the outer ZIP, caches and full point archives out of the repository.
3. Check both README files. Each displays a silent 39-second animated WebP linked to a full MP4 with music. Repository links to HTML files open the file view.
4. To make the interactive pages available online, open **Settings → Pages**, choose **Deploy from a branch**, select the branch containing the project, choose `/ (root)` and save. Once deployed, the Pages URL opens the [film player](../index.html#en). Append `#en` for English. The studio is available from the header. Check the intended audience before enabling a public site. [GitHub Pages guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

### Local checks

Run the two command blocks in the Chinese section from the repository root. The first uses Python 3.10+ and Node.js 20+. The BAT launchers accept `/check` to print the target path without opening a browser. The second block adds optional browser and media checks using Edge, Playwright and imageio-ffmpeg.

The [browser suite](../tests/studio_test.py) checks rendered waist colors, language and frame changes, fabric interaction, imports, exports, media playback and software rendering. Run `python -X utf8 tests/preview.py --all` to refresh screenshots or `python -X utf8 tests/examples.py` to regenerate example exports. These commands replace their respective outputs.

All three 39-second films share the same eight-second opening and extended score. Around the third second, the rotating point cloud gives way to printed fabric. The [capture report](../production/capture-report.json) documents all 240 frames of the turn. The [delivery manifest](../production/delivery.json) holds the hashes of the distributed films and portraits.
