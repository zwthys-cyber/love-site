# 给乐乐的星光惊喜

网址：https://txx.app/love/

这个目录是后续修改、构建和发布的源项目。页面为纯静态网站，不依赖 npm、CDN、外部字体或音频服务。音乐由浏览器本地合成，仅在访客点击音乐按钮后播放。

## 目录

- `src/index.html`：页面结构、名字、按钮和文案。
- `src/assets/avatar.jpg`：你提供的小黑猫头像，原图仍保留在项目根目录。
- `src/assets/chiikawa.svg`：抱着爱心的吉伊插画，后续可替换。构建时两张图片均嵌入 HTML，线上不请求外站图片。
- `src/style.css`：配色、信封、手机布局和过渡动画。
- `src/scene.js`：透视粒子场景、粉色螺旋树、星光盘、3D 镜头拉远、拖动旋转与环绕礼物。开场镜头在 `frame()` 内，由 `camera`、`progress`、`zoom` 控制，7 秒从近景拉到全景。
- `src/weather.js`：分层六角雪花、极光幕、远山和烟花。烟花自动在镜头拉远后绽放，也能点击按钮触发；粒子数有上限，减少动态效果偏好下使用静态绽放。
- `src/app.js`：拆礼物、爱心切换、吉伊彩蛋、逐字情书和音乐；情书正文在 `letterText` 中。
- `scripts/build.py`：把源码合并成独立 HTML。
- `scripts/deploy.sh`：接收 GitHub 构建产物，备份、原子替换和校验 HTTPS 内容；校验失败自动恢复。
- `scripts/check.cjs`：浏览器验收脚本，需要单独提供 Playwright 环境。
- `dist/index.html`：生成的完整页面，可单文件离线打开，也可上传静态托管。
- `backups/`：每次发布前的网页备份，不加入 Git。

## 修改与发布

修改 `src/` 并提交到 GitHub，GitHub Actions 会执行构建、语法检查、浏览器验收和打包。服务器只下载、备份和部署已经构建好的 HTML，不执行构建或浏览器测试。

从成功的 Actions 运行下载构建附件并解压，部署其 `dist/index.html`：

```bash
cd /opt/love-site
bash scripts/deploy.sh /绝对路径/下载的产物/dist/index.html
```

发布脚本会原子替换网页、校验线上 HTTPS 内容，失败时恢复旧版。不需要重启 Nginx。

## 浏览器检查

检查涵盖 390×844、320×568、1440×900 三种尺寸：拆礼物、爱心切换、情书打字与读完、关闭、音乐开关、横向溢出、减少动态效果偏好和 JavaScript 错误。还检查头像图片加载、吉伊彩蛋、镜头由近及远、拖动旋转，以及三个环绕礼物的点击响应。

```bash
FONTCONFIG_FILE=/tmp/love-qa/fonts.conf \
LD_LIBRARY_PATH=/tmp/love-qa/libs/usr/lib64 \
PLAYWRIGHT_MODULE=/tmp/love-qa/node_modules/playwright node scripts/check.cjs
```

以上为开发诊断的调用方式。日常构建与浏览器检查统一在 GitHub runner 执行，截图随 Actions 产物上传。服务器上以前准备的 `/tmp/love-qa` 仅为历史诊断环境，不再用于构建或测试。

## 恢复旧版

选择 `backups/` 内需要的文件，原子替换后检查网址：

```bash
install -m 644 backups/选择的文件.html /var/www/txx.app/love/.index.html.new
mv /var/www/txx.app/love/.index.html.new /var/www/txx.app/love/index.html
```

## 服务器配置

Nginx 配置在 `/etc/nginx/sites-available/txx.app`，网页目录为 `/var/www/txx.app/love/`。`/love` 会跳转到 `/love/`，旧 `/jinfang/` 链接也会跳转到 `/love/`。域名证书与续期沿用现有站点配置。

## GitHub 自动构建

已准备 `.github/workflows/build.yml`。推送 `main`、创建 PR 或手动触发时，GitHub 托管的 Ubuntu runner 会安装依赖、检查 JS、构建页面，并使用 Chromium 验证三种屏幕尺寸及镜头动画，最后上传网页与截图产物。

`package.json` 和 `package-lock.json` 固定浏览器测试依赖；线上页面仍不需要 npm。构建产物在对应 Actions 运行的 `love-site-提交SHA` 附件中，完整网页位于 `dist/index.html`。

仓库：https://github.com/zwthys-cyber/love-site 。此工作流仅负责构建和检查，暂未配置从 GitHub 自动部署到服务器。现有网站继续由 Nginx 提供服务，地址不变。

当前效果：称呼统一为乐乐；烟花默认自动升空、每约 3 秒交替绽放，手机单朵基础直径约为屏宽的 68%，带自然散点、短拖尾和重力下坠。圣诞树采用分层光粒、双股丝带和 30 颗动态挂饰。所有构建、语法检查和浏览器验收在 GitHub 执行。

页面不提供重播按钮；每次打开礼物自动播放开场，之后烟花持续自动绽放。

视觉风格：香槟金与玫瑰粉，金色流星、树底三重光环、珠光挂饰和金色细节情书。

情书正文有独立滚动区域，打字时自动跟随到底部；手动往上浏览会暂停跟随，回到底部恢复，标题和操作按钮保持可见。

树体结构由 `src/tree.js` 绘制：发光粒子核心、闪烁星芒和透明星尘树体；没有实体枝叶或木质表面。烟花使用随机三维方向投影成散点花束，带短拖尾、不同寿命和重力下坠。


当前树体以用户录屏为准：银白与粉色光粒汇成透明锥形树，外绕双股螺旋光带，底部为光粒核心与悬浮星光环。保留由近及远镜头、自动烟花、雪花、乐乐称呼、吉伊和自动滚动情书。不使用实体绿色松树或木质树干。

GitHub 验收使用 Ubuntu runner 预装的 Chrome，通过 `PLAYWRIGHT_CHANNEL=chrome` 选择，避免每次重装浏览器及系统依赖；仅单独准备截图所需的中文字体。

## 12 月 9 日手绘风参考版本

最新参考是 `ScreenRecording_12-09-2026 12-42-37_1.mov`。当前主树使用 `src/assets/fantasy-tree-v1.png` 的透明绘画素材，紫青色羽毛笔触、弯曲树冠和珠光挂饰。`src/tree.js` 负责镜头推拉、轻微视差、漂浮底座、星星和独立飞动的蝴蝶；`src/fantasy.css` 负责对应配色。该方案是绘画素材结合 2.5D 动画，不是把截图伪称为完整 3D 模型。

素材使用内置图像生成工具制作；完整提示词、用途和文件位置见 `docs/artwork-generation.md`。构建会将素材嵌入独立 HTML，网页不请求第三方图片。源码和素材均保存在仓库中。
