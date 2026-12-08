# 给史金芳的星光惊喜

网址：https://txx.app/love/

这个目录是后续修改、构建和发布的源项目。页面为纯静态网站，不依赖 npm、CDN、外部字体或音频服务。音乐由浏览器本地合成，仅在访客点击音乐按钮后播放。

## 目录

- `src/index.html`：页面结构、名字、按钮和文案。
- `src/assets/avatar.jpg`：你提供的小黑猫头像，原图仍保留在项目根目录。
- `src/assets/chiikawa.svg`：抱着爱心的吉伊插画，后续可替换。构建时两张图片均嵌入 HTML，线上不请求外站图片。
- `src/style.css`：配色、信封、手机布局和过渡动画。
- `src/scene.js`：透视粒子场景、粉色螺旋树、星光盘、3D 镜头拉远、拖动旋转与环绕礼物。开场镜头在 `frame()` 内，由 `camera`、`progress`、`zoom` 控制，7 秒从近景拉到全景。
- `src/weather.js`：分层六角雪花、极光幕、远山和烟花。烟花自动在镜头拉远后绽放，也能点击按钮触发；粒子数有上限，减少动态效果偏好下使用静态绽放。
- `src/app.js`：拆礼物、重播、爱心切换、吉伊彩蛋、逐字情书和音乐；情书正文在 `letterText` 中。
- `scripts/build.py`：把源码合并成独立 HTML。
- `scripts/deploy.sh`：构建、语法检查、备份、原子替换、HTTPS 内容校验；校验失败自动恢复。
- `scripts/check.cjs`：浏览器验收脚本，需要单独提供 Playwright 环境。
- `dist/index.html`：生成的完整页面，可单文件离线打开，也可上传静态托管。
- `backups/`：每次发布前的网页备份，不加入 Git。

## 修改与发布

修改 `src/`，不要直接修改线上网页或 `dist/`。

```bash
cd /opt/love-site
python3 scripts/build.py
node --check src/scene.js
node --check src/weather.js
node --check src/app.js
bash scripts/deploy.sh
```

构建需要 Python 3，语法检查需要 Node.js，发布还需要 curl 及写入站点目录的权限。不需要重启 Nginx。

## 浏览器检查

检查涵盖 390×844、320×568、1440×900 三种尺寸：拆礼物、爱心切换、情书打字与读完、关闭、音乐开关、横向溢出、减少动态效果偏好和 JavaScript 错误。还检查头像图片加载、吉伊彩蛋、镜头由近及远与重播、拖动旋转，以及三个环绕礼物的点击响应。

```bash
FONTCONFIG_FILE=/tmp/love-qa/fonts.conf \
LD_LIBRARY_PATH=/tmp/love-qa/libs/usr/lib64 \
PLAYWRIGHT_MODULE=/tmp/love-qa/node_modules/playwright node scripts/check.cjs
```

服务器浏览器测试依赖和测试截图位于临时目录 `/tmp/love-qa`，不属于页面运行依赖。迁移到其他机器时，另行准备 Playwright 与 Chromium。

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
