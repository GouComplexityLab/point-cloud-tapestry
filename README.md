# 图灵工坊·点云反应扩散斑图的艺术

**简体中文**　/　[English](README.en.md)　　[启动工作室](#快速开始)　·　[五款试穿](#一款印花五种配色)　·　[数据与算法](#斑纹从哪里来)

一条裙子的点云，怎样长出像孔雀羽毛一样的金色斑纹？在「图灵工坊」里，你可以看着斑点沿裙面生长，拉动裙摆，打开微风，再让五位模特穿上同一幅印花。

[![《一步生花》中文版，39 秒动态预览。点击打开带配乐的 MP4](docs/images/in-bloom-zh.webp)](media/bloom-zh.mp4?raw=true)

**《一步生花》 · 二十二号苟博士出品**

开场先展示旋转的「点云」，约第 3 秒过渡到「布面」。印花随裙摆迎风起伏，第 8 秒转完一周，五位模特依次出场。第 33 秒五人同框，第 37 秒进入片尾。

上方按原速展示全片，预览无声。点画面获取带配乐的中文版，或完整解压后双击 [index.html](index.html)，在播放器中点选青岚、知夏、晚棠、如澈或星遥，直接跳到相应片段。

[中文横版 · 39 秒](media/bloom-zh.mp4?raw=true)　·　[英文横版 · 39 秒](media/bloom-en.mp4?raw=true)　·　[中文竖版 · 39 秒](media/bloom-vertical.mp4?raw=true)　·　[旋转与微风 · 8 秒](media/breeze.mp4?raw=true)

## 快速开始

从 GitHub 的 **Code → Download ZIP** 下载项目并完整解压。保留文件夹结构，让工作室能找到定妆照和影片。

| 想做什么 | 在解压后的文件夹中打开 |
| --- | --- |
| Windows 中文设计 | 双击 [start.bat](start.bat) |
| Windows 英文设计 | 双击 [start-en.bat](start-en.bat)，或运行 `start.bat en` |
| 直接用浏览器设计 | [中文工作室](纹序·中文工作室.html) 或 [English studio](Turing%20Atelier%20·%20English.html) |
| 先看影片 | [双语放映页](index.html) 可切换横竖版、选看章节、下载影片和封面 |

工作室可离线运行，推荐使用 Edge 或 Chrome。无需安装 Python、Blender 或插件。导入文件在浏览器本地处理。GitHub 仓库里的 HTML 链接用于查看文件，运行页面请使用本地副本或已部署的网站。

![中文工作室。左侧拖动布料，右侧依次选择点云、方程、材质和配色](docs/images/desktop.jpg)

## 试做一件「鎏金孔雀」

1. **看花纹生长。** 打开默认的一步裙，保留 Brusselator、种子 `3071`、密度 `1.00` 和缎面。点左下角的播放键，或拖动时间条，在 21 帧中选出喜欢的一帧。
2. **看同一帧的三种表现。** 切换「点云」「浓度场」「布面」。浓度场中相邻的深浅区域，经过色阶映射，会形成布面上金色的圈和孔雀绿的底。
3. **试试垂感。** 抓住裙摆向外拖，松手看它回弹。拖空白处旋转，滚轮缩放。打开「微风」和「自转」，用旁边的调节按钮改变风力和柔软度。
4. **换一个变量。** 改用 Gray–Scott 后点「生成并渲染」，观察环斑变成分叉纹。切换版型、方程、种子或密度后需重新生成。改配色和材质会立即生效。

| ① 点云 · 采样位置 | ② 浓度场 · 反应扩散 | ③ 布面 · 色阶与光泽 |
| :---: | :---: | :---: |
| ![点云显示](docs/images/points.jpg) | ![反应扩散浓度场](docs/images/field.jpg) | ![缎面鎏金孔雀印花](docs/images/fabric.jpg) |

## 一款印花，五种配色

在 **定妆画册 → 试穿当前印花** 中，五位模特使用同一帧的斑纹和你选定的布面光泽，各自保留定妆配色。回到工作室，你原来选中的颜色仍然有效。

![五位模特从左至右穿着孔雀绿、瓷白蓝、绯红、黑白和紫金色的一步裙](docs/images/fit-zh.jpg)

| 出场 | 定妆照 · 点击看原图 | 风格 | 裙装配色 |
| --- | --- | --- | --- |
| 00:08 | [青岚](media/look01.png) | 新中式 | 鎏金孔雀 · 孔雀绿与金色 |
| 00:13 | [知夏](media/look02.png) | 轻法式 | 瓷上青 · 瓷白与钴蓝 |
| 00:18 | [晚棠](media/look03.png) | 海派复古 | 绯霞 · 酒红与绯红 |
| 00:23 | [如澈](media/look04.png) | 都会极简 | 月蚀 · 墨黑与暖白 |
| 00:28 | [星遥](media/look05.png) | 鎏金晚宴 | 紫晶流金 · 紫晶与金色 |

五位模特为项目用 AI 生成的虚构成年人。试穿把印花投影到照片里各自的腰臀和裙摆轮廓上。即使设计的是长裙，试穿仍显示照片中的一步裙正面，适合比较纹样和配色，无法预测尺码。定妆照和宣传片是预制作品，改参数不会改写它们。

## 两件可交互的作品

| 一步裙 · 鎏金孔雀 | 丹宁伞裙 · 瓷上青 |
| :---: | :---: |
| [![鎏金孔雀一步裙](examples/一步裙·鎏金孔雀.png)](examples/一步裙·鎏金孔雀.html) | [![瓷上青丹宁伞裙](examples/Porcelain-Air.png)](examples/Porcelain-Air.html) |
| Brusselator · 3071 · 1.00 · 缎面 | Gray–Scott · 1049 · 1.25 · 哑光 |
| [交互网页](examples/一步裙·鎏金孔雀.html) · [GLB](examples/一步裙·鎏金孔雀.glb) · [PNG](examples/一步裙·鎏金孔雀.png) | [交互网页](examples/Porcelain-Air.html) · [GLB](examples/Porcelain-Air.glb) · [PNG](examples/Porcelain-Air.png) |

双击示例 HTML 可直接旋转、吹风和拉扯。用「导出作品」保存自己的版本。**交互 HTML** 保留当前姿态、帧和参数，可单独分享。**两种 PNG** 分别保存当前画面和展开印花。**GLB** 保存当前布料形状及贴图。**PLY** 保存表面采样点和场值。分享前请留意，独立 HTML 会嵌入导入模型的部分坐标。

## 斑纹从哪里来

- **裙型**　内置一步裙、丹宁伞裙、学院褶裙和及踝长裙。想试自己的数据，可先导入 [denim.ply](data/denim.ply) 并选择 +Y 朝上。支持 PLY、XYZ、TXT、CSV、OBJ 顶点和 NPY 坐标矩阵。每个示例含 8 万点。单层、腰口朝上、轮廓闭合的裙装效果较好。[点云来源、授权和导入方法](data/README.md)
- **斑图**　默认案例采用 320 万点的预计算结果，使用最近点延拓与半隐式傅里叶扩散，参考 [Macdonald、Merriman 与 Ruuth 的论文](https://doi.org/10.1073/pnas.1221408110)。更换计算条件后，浏览器在点云拟合的裙面上用 193 × 129 个采样位置做有限体积计算。可选 Brusselator、Schnakenberg 和 Gray–Scott。[方程与参数](data/MODELS.md)
- **布料**　96 × 64 格的约束布面负责形变，纹样跟随布料坐标运动。展开印花包含设计性的腰头、渐变和缝线。用于生产前仍需核对版型尺寸与印制工艺。

## 构建与发布

日常使用直接打开成品页面。要修改代码，可编辑 [src](src) 后在项目根目录执行以下命令。构建使用 Python 3.10 以上版本的标准库，数值测试使用 Node.js 20 以上版本。

```powershell
python -X utf8 build.py
python -X utf8 build.py --check
node tests/import.test.cjs
node tests/solver.cjs --all
```

[发布与测试指南](docs/PUBLISH.md)　·　[36 组计算记录](tests/solver-log.txt)　·　[影片核验记录](production/delivery.json)　·　[手机界面](docs/images/mobile.jpg)

## 素材与署名

一步裙、丹宁伞裙和学院褶裙来自 vinish.dev，原模型采用 CC BY 4.0。及踝长裙来自 Mint，原模型采用 CC0 1.0。项目针对裙型进行了采样、曲面拟合、印花设计和布料模拟。分享时请保留[逐款署名与改动说明](data/README.md)及[影片、人物与音乐说明](media/credits.txt)。上述模型许可仅适用于各自的源资产，本仓库未指定统一的代码或媒体许可。
