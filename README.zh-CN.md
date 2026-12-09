<div align="center">

<img src="assets/og-cover.png" alt="OnePeek 万能文件查看器封面" width="760" />

# OnePeek — Open-Core 离线万能文件查看器与 Windows 空格预览工具

**Windows 与 Android 离线极速预览 120+ 种格式：本仓库以 GNU GPLv3 开源社区版完整源码（Tauri 2 + Rust + Windows 空格键 QuickLook + 图片/SVG/PDF/网页/代码/压缩包/音视频）；官方免费发行版直接永久免费开放全部 120+ 种格式预览（含 CAD、3D、CDR/PSD/AI、医学影像、CAJ、Word `.docx`/`.doc` 与 Excel 彩虹列），可选 Pro 买断解锁改字编辑、切图拼图与 3D 修复报价导出等增值工具。**

[中文官网](https://onepeek.top/zh/) · [全格式可检索清单](https://onepeek.top/zh/formats/) · [网页在线试玩](https://try.onepeek.top/) · [English](README.md) · [最新版本](https://github.com/Hyuzhe/OnePeek-Viewer/releases/latest) · [微软商店](https://apps.microsoft.com/detail/9NG4WT49GTWV) · [YouTube 演示频道](https://www.youtube.com/@onepeek_top) · [提交 Bug](https://github.com/Hyuzhe/OnePeek-Viewer/issues/new?template=bug_report.md) · [申请支持新格式](https://github.com/Hyuzhe/OnePeek-Viewer/issues/new?template=format_request.md)

[![CI](https://github.com/Hyuzhe/OnePeek-Viewer/actions/workflows/ci.yml/badge.svg)](https://github.com/Hyuzhe/OnePeek-Viewer/actions/workflows/ci.yml)
[![在线试玩](https://img.shields.io/badge/在线试玩-try.onepeek.top-10b981)](https://try.onepeek.top/)
![GitHub release](https://img.shields.io/github/v/release/Hyuzhe/OnePeek-Viewer?color=10b981)
![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)
![平台](https://img.shields.io/badge/平台-Windows%20x64%20%7C%20Android-0ea5e9)
![隐私](https://img.shields.io/badge/隐私-100%25%20本地离线解析-6366f1)
![支持格式](https://img.shields.io/badge/支持格式-120%2B%20永久免费预览-f59e0b)

</div>

> **Open-Core 模式升级说明：** 本公开仓库完整开源 **OnePeek Community 社区版** 可从源码独立编译的全部代码（Tauri 2 + Rust 桌面壳、Windows 空格键 QuickLook 守护进程及基础查看器），采用 **GNU GPLv3** 协议。前往官网下载预编译的 **OnePeek 官方免费版**（[onepeek.top/zh](https://onepeek.top/zh/)），即可**永久免费预览全部 120+ 格式**（CAD/DWG、3D STEP/STL、CDR/PSD/AI、DICOM/NIfTI、CAJ、Word `.docx`/`.doc` A4 分页、Excel 彩虹列、PPTX、电子书）；**OnePeek Pro** 为可选买断制增值生产力工具（无损改字、PDF 页面管理、九宫格切图/拼图、3D 修复报价测距、高清导出等，附 7 天试用）。
>
> **免安装在线试玩（macOS / Linux / Windows / 手机）：** 打开 **[try.onepeek.top](https://try.onepeek.top/)** 直接在浏览器本地用 WebAssembly/WebGL 解码 STEP 三维装配体、DXF、GLB、PSD、CDR/CMX、AI、3D CT 与 Excel（100% 本地解析、零文件上传）。

---

## 社区开源版 · 官方免费预览版 · Pro 增值工具对比

| 能力 / 格式支持 | OnePeek Community (`GPL-3.0-only`, 本仓库源码) | 官方免费发行版 (`onepeek.top` / 微软商店) | OnePeek Pro (可选买断增值工具) |
| --- | :---: | :---: | :---: |
| **Tauri 2 + Rust 桌面壳 & Windows 空格键秒开预览** | 支持（完整源码） | **永久免费** | 支持 |
| **图片/SVG、PDF、HTML、Markdown、37 种代码、ZIP/7Z/RAR 与音视频** | 支持 | **永久免费** | 支持 |
| **网络依赖审计** | **零 HTTP / 网络请求 Crate** | 可选更新检查 | 联网激活码校验与更新 |
| **2D / 3D CAD 预览 (`DWG`, `DXF`, `STEP/STP`, `IGES`, `STL`, `3MF`, `GLB`)** | —（引导前往官方免费版） | **永久免费看** | + 网格修复、3D 打印/CNC 报价、两点测距、导出 STL/STEP |
| **平面原稿 (`CDR/CMX`, `PSD/PSB` 图层, `AI`) 与图片工坊** | —（引导前往官方免费版） | **永久免费看** | + 图片裁切、九宫格/四宫格切图、多图拼图、高清 PNG/PDF 导出 |
| **医学影像 (`DICOM/DCM`, `NIfTI .nii/.nii.gz`, `NRRD`, 三视图 + 3D)** | —（引导前往官方免费版） | **永久免费看** | + 患者隐私脱敏截图（导出纯净 PNG） |
| **学术与办公 (`CAJ/KDH/NH`, `EPUB/MOBI/AZW3`, `.docx/.doc` A4, `XLSX` 彩虹列, `PPTX`)** | —（引导前往官方免费版） | **永久免费看** | + DOCX/PPTX/PDF 无损改字、PDF 页面管理、XLSX 导出、CAJ 转 PDF |
| **配色主题方案** | 6 套配色全开放 | 默认主题免费 | 解锁全部 6 套配色主题 |

---

## 核心技术与隐私架构亮点（可自行审计源码）

- **依赖级物理断网保证：** 检查 [`src-tauri/Cargo.toml`](src-tauri/Cargo.toml) 和 [`src/services/fileBridge.ts`](src/services/fileBridge.ts) 可见，社区版**未引入任何 HTTP/网络客户端 Crate**，前端也零 `fetch()` 调用，从依赖层杜绝后台偷传文件。
- **Windows 原生空格键 QuickLook COM 探测：** [`src-tauri/src/quicklook_daemon.rs`](src-tauri/src/quicklook_daemon.rs) 与 [`src-tauri/src/shell_explorer.rs`](src-tauri/src/shell_explorer.rs) 通过 Win32 COM 查询 `IShellWindows` 与桌面视图选区，不向 `explorer.exe` 注入 DLL 钩子，双击即跑、驻留托盘按空格秒弹。
- **随机令牌保护的本地 Range 媒体流与多格式压缩引擎：** [`src-tauri/src/media_server.rs`](src-tauri/src/media_server.rs) 为视频/音频提供 `127.0.0.1` 令牌校验切片流，[`src-tauri/src/archive_service.rs`](src-tauri/src/archive_service.rs) 支持在 `ZIP`、`7Z`、`RAR`、`TAR` 内层直接点选预览内部文件。

---

## 从源码编译 OnePeek Community 社区版

### 环境要求
- **Node.js 20+** 与 **npm**
- **Rust 1.89+** (`rustup`)
- Windows 需安装 Visual Studio C++ 构建工具及系统自带 WebView2 Runtime

### 构建与测试命令

```bash
git clone https://github.com/Hyuzhe/OnePeek-Viewer.git
cd OnePeek-Viewer
npm install

# 开发模式启动社区版桌面端
npm run tauri dev

# 打包社区版生产二进制文件
npm run build
npm run tauri build

# 运行 Rust 单元测试（文本编码探测、关联纹理路径、HTML 沙箱、压缩包解压、自启快捷方式、媒体流鉴权）
cd src-tauri
cargo test
```

---

## 实机预览截图（OnePeek Pro 渲染效果）

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/previews/zh/cad.webp" alt="OnePeek CAD 图纸预览" /><br />
      <strong>CAD 工程图纸 (DWG / DXF)</strong><br />
      <sub>开源示例：<code>floorplan.dxf</code></sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/previews/zh/model3d.webp" alt="OnePeek 三维 STEP/STL 预览" /><br />
      <strong>三维模型与网格 (STEP / IGES / STL / GLB)</strong><br />
      <sub>开源示例：<code>Ventilator.stp</code></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="assets/previews/zh/psd.webp" alt="OnePeek PSD/CDR/AI 设计稿预览" /><br />
      <strong>平面与矢量设计 (PSD / CDR / AI)</strong><br />
      <sub>开源示例：<code>slices.psd</code></sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/previews/zh/dicom.webp" alt="OnePeek DICOM/NIfTI 医学影像预览" /><br />
      <strong>医学影像 (DICOM / NIfTI)</strong><br />
      <sub>开源示例：<code>CT_Philips.nii.gz</code></sub>
    </td>
  </tr>
</table>

---

## 实机视频演示与行业场景指南

| 适用角色 / 场景 | 实机演示视频 (YouTube) | 完整场景说明 (`onepeek.top/zh/`) |
| --- | --- | --- |
| **工程制造 · 外贸采购 · 3D** | [免装 CAD 看 DXF 图层与 STEP 装配体](https://www.youtube.com/watch?v=scIk-85YL1U) | [工程与 3D 场景指南](https://onepeek.top/zh/for/engineers/) |
| **平面印刷 · UI 设计 · 插画** | [免开 PS 开关 PSD 图层并无损缩放 CDR/AI](https://www.youtube.com/watch?v=Et-W2zS4fTI) | [平面与 UI 设计场景指南](https://onepeek.top/zh/for/designers/) |
| **临床医生 · 口腔 CBCT · 科研** | [纯本地 DICOM / NIfTI 三视图与 3D 骨窗](https://www.youtube.com/watch?v=KCoBGhrma44) | [医学 CT 与隐私场景指南](https://onepeek.top/zh/for/medical/) |
| **日常办公 · 财务 · 高校论文** | [按空格秒开 PPTX、Excel 与 PDF/CAJ](https://www.youtube.com/watch?v=kXq0Uot14Ec) | [办公科研指南](https://onepeek.top/zh/for/office/) · [空格预览对比](https://onepeek.top/zh/quicklook-alternative/) |

---

## 支持格式检索目录（120+ 格式）

点击进入 **[onepeek.top/zh/formats/](https://onepeek.top/zh/formats/)** 即时搜索 18 大类 120+ 格式与对应工具说明：

| 分类 | 常见支持格式 |
| --- | --- |
| **二维 / 三维 CAD** | [DWG](https://onepeek.top/zh/open/dwg/) · [DXF](https://onepeek.top/zh/open/dxf/) · [STEP / STP](https://onepeek.top/zh/open/stp/) · [IGES / IGS](https://onepeek.top/zh/open/igs/) |
| **三维打印与网格** | [STL](https://onepeek.top/zh/open/stl/) · [3MF](https://onepeek.top/zh/open/3mf/) · [GLB / glTF](https://onepeek.top/zh/open/glb/) |
| **设计与矢量源稿** | [CorelDRAW (CDR)](https://onepeek.top/zh/open/cdr/) · [Photoshop (PSD)](https://onepeek.top/zh/open/psd/) · [Illustrator (AI)](https://onepeek.top/zh/open/ai/) |
| **医学影像** | [DICOM (DCM)](https://onepeek.top/zh/open/dcm/) · [NIfTI (NII / NII.GZ)](https://onepeek.top/zh/open/nii/) |
| **学术文献与电子书** | [CAJ](https://onepeek.top/zh/open/caj/) · [PDF](https://onepeek.top/zh/open/pdf/) · [EPUB](https://onepeek.top/zh/open/epub/) · [MOBI](https://onepeek.top/zh/open/mobi/) |
| **Office 办公文档** | [Word (DOCX)](https://onepeek.top/zh/open/docx/) · [Excel (XLSX)](https://onepeek.top/zh/open/xlsx/) · [PowerPoint (PPTX)](https://onepeek.top/zh/open/pptx/) |

---

## 官方下载渠道（自动同步最新版本）

| 下载渠道 / 平台 | 安装方式 | 入口地址 |
| --- | --- | --- |
| **Microsoft Store（微软商店）** | 官方签名 MSIX 安装包（支持自动更新） | [微软商店获取 OnePeek](https://apps.microsoft.com/detail/9NG4WT49GTWV) |
| **官方网站下载中心** | Windows 绿色便携单文件 EXE & Android APK + 实时 SHA-256 | [onepeek.top/zh/download](https://onepeek.top/zh/download/) |
| **GitHub Releases** | 历史与最新预编译发行包说明 | [Latest GitHub Release](https://github.com/Hyuzhe/OnePeek-Viewer/releases/latest) |
| **浏览器在线试玩沙盒** | 免安装纯本地 WebAssembly / WebGL（全平台） | [try.onepeek.top](https://try.onepeek.top/) |

---

## 开源协议与授权说明

- **OnePeek Community 社区版（本仓库源码）：** 基于 **GNU General Public License v3.0 (`GPL-3.0-only`)** 开源，任何人均可自由研究、编译与二次分发遵循 GPLv3 的衍生作品，详见 [`LICENSE`](LICENSE)。
- **OnePeek 官方免费版（Windows / Android）：** 全部 120+ 格式本地离线预览永久免费、零广告（见 [onepeek.top/zh/download](https://onepeek.top/zh/download/)）。
- **OnePeek Pro 增值工具版（可选买断）：** 软件内赠 7 天 Pro 工具试用；中国区一次性买断 **\$10** 至 **\$49**（约 **¥70** 起，支持支付宝，详见 [onepeek.top/zh/](https://onepeek.top/zh/)）；海外区 **\$19** 至 **\$79**，均享购后 14 天无忧退款。官方扩展格式引擎与 Pro 增值工具代码保留商业闭源授权。

---

## 开源示例文件致谢

上述实机截图使用以下开源公开测试文件在 OnePeek 中直接渲染：

- `floorplan.dxf` — [`jscad/sample-files`](https://github.com/jscad/sample-files)
- `flange.dxf` — [`qcad/qcad`](https://github.com/qcad/qcad)
- `Ventilator.stp` — [`tpaviot/pythonocc-demos`](https://github.com/tpaviot/pythonocc-demos)
- `as1-oc-214.stp` — `CAx-IF / NIST AP214 Benchmark`
- `DamagedHelmet.glb` — [`KhronosGroup/glTF-Sample-Assets`](https://github.com/KhronosGroup/glTF-Sample-Assets)
- `slices.psd` — [`layervault/psd.rb`](https://github.com/layervault/psd.rb)
- `anime_character.psd` — [`852wa/Anime2.5DRig`](https://github.com/852wa/Anime2.5DRig)
- `flag.cdr` — [`wholegroup/vector`](https://github.com/wholegroup/vector)
- `IllustratorAppIcons.ai` — [`downtownjakebrown/IllustratorAppIcons`](https://github.com/downtownjakebrown/IllustratorAppIcons)
- `CT_Philips.nii.gz` — [`niivue/niivue-demo-images`](https://github.com/niivue/niivue-demo-images)

---

## 问题反馈与技术支持

- **Bug / 渲染异常 / 崩溃反馈：** [提交 Bug Issue](https://github.com/Hyuzhe/OnePeek-Viewer/issues/new?template=bug_report.md)
- **新格式支持申请：** [提交格式需求 Issue](https://github.com/Hyuzhe/OnePeek-Viewer/issues/new?template=format_request.md)
- **客服与授权邮箱：** [support@onepeek.top](mailto:support@onepeek.top)
