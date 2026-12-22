# 裙面反应扩散 · Reaction–diffusion on skirts

## 两种计算路径

**原始案例**　选择第一条一步裙、Brusselator、密度 1.00 和种子 3071 时，程序读取原案例的预计算结果。原计算在 320 万点上采用最近点延拓和半隐式傅里叶扩散，网格为 150 × 240 × 120，间距 0.022，时间步长 0.05，共 340 步。A = 3，B = 9.42，Dᵤ = 0.00324074，Dᵥ = 0.00771605。该路径保留原定妆与影片参考的印花。

**实时计算**　换裙型、导入点云或改变任一求解参数后，浏览器在本地工作线程执行 [solver.js](../src/solver.js)。程序把 97 × 65 个裙面控制点双线性细分为 193 × 129 个采样位置，在三维空间量取顺着布面的边长，用局部面积和边长加权的有限体积通量近似曲面拉普拉斯算子。合拢的后缝共享节点，开衩两侧分离，边界无通量。两种浓度以显式欧拉法同时推进，步长受扩散稳定性限制。

## 参数 · Parameters

两种组分满足 ∂ₜu = Dᵤ Δₛu + f，∂ₜv = Dᵥ Δₛv + g。Both species evolve on the skirt surface. The table gives live solver coefficients at density 1.00.

| 模型 / Model | f | g | 参数 / Constants | Dᵤ | Dᵥ | 终止时间 / End time |
| --- | --- | --- | --- | ---: | ---: | ---: |
| Brusselator | A − (B + 1)u + u²v | Bu − u²v | A = 3, B = 9.42 | 3.18 | 3.18 / 0.42 | 23 |
| Schnakenberg | a − u + u²v | b − u²v | a = 0.1, b = 0.9 | 0.49 | 6.86 | 85 |
| Gray–Scott | F(1 − u) − uv² | uv² − (F + k)v | F = 0.035, k = 0.059 | 0.143 | 0.0715 | 1600 |

实时计算把平均采样间距作为长度单位。密度 ρ 在 0.65 到 1.55 之间变化，两个扩散系数同时除以 ρ²。增大 ρ 通常会产生更细密的斑纹。前两种模型从均匀平衡态附近的微扰开始，Gray–Scott 从局部有限浓度扰动开始。相同的几何、模型、密度和种子可重现结果。

**限制**　适合单层、有序、局部近似正交的裙面。极短或极长边及过小控制面积会被正则化。实时结果会与原始三维傅里叶求解存在差别。时间是无量纲模拟时间。色标取终态 u 的第 1.5 和 98.5 百分位，21 帧共用该范围。384 × 256 的动画和 1536 × 1024 的终态纹理均经过三次插值，纹理像素数不表示求解点数。微风和拉扯作用于成衣与印花的显示位置，化学反应在静止裙面上计算。

## Computational paths

**Reference case.** The first pencil skirt with Brusselator, density 1.00 and seed 3071 loads the precomputed 3.2-million-point study. It used closest-point extension and semi-implicit Fourier diffusion on a 150 × 240 × 120 grid with spacing 0.022, 340 steps of 0.05, A = 3, B = 9.42, Dᵤ = 0.00324074 and Dᵥ = 0.00771605.

**Live runs.** Changing geometry, importing a point cloud or adjusting a solver setting starts a local web worker. Bilinear subdivision refines the 97 × 65 control positions to 193 × 129 samples. The surface Laplacian uses finite-volume fluxes weighted by physical edge lengths and local areas in 3D. The back seam shares nodes down to the vent. The vent edges are separate, and boundaries carry zero flux. Both species advance by explicit Euler steps subject to a diffusion stability limit.

Mean edge length sets the spatial unit. Both diffusion coefficients are divided by density squared, so increasing density from 0.65 toward 1.55 generally produces finer motifs. The first two models use small perturbations near equilibrium. Gray–Scott starts with localized finite perturbations. Repeating the geometry, model, density and seed reproduces the design.

**Limits.** This method assumes a single sheet with approximately orthogonal local directions. Extreme edge lengths and tiny control areas are regularized. Live patterns can differ from the 3-D Fourier solution. Time is dimensionless. All 21 frames share a scale from the final u field's 1.5th to 98.5th percentiles. Cubic interpolation provides 384 × 256 animation frames and a 1536 × 1024 final texture. These sizes describe display resolution. Wind and pulling deform the printed garment after the reaction–diffusion calculation on its rest shape.

## 验证 · Checks

在项目根目录运行 / Run from the project folder

```text
node tests/solver.cjs --all
```

[36 组测试记录 / 36 test cases](../tests/solver-log.txt)  
列顺序 / Columns — skirt index, model, density, runtime, step count, low, high, normalized mean, normalized standard deviation.

