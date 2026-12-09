# 给乐乐的梦幻圣诞惊喜

网址：https://txx.app/love/
仓库：https://github.com/zwthys-cyber/love-site

当前版本依据用户提供的 `ScreenRecording_12-09-2026 12-42-37_1.mov` 制作：紫青色、羽毛笔触的手绘风圣诞树，镜头由近及远，带轻微视差、独立飞动的蝴蝶、星星、雪花、流星与自动烟花。头像与吉伊在树下送礼，情书逐字出现并自动跟随滚动。

树的主画面是透明绘画素材，动画是独立代码层。这是 2.5D 呈现，不是原录屏的完整 3D 模型或原始分层工程。

## 源码与素材

- `src/index.html`：页面结构、称呼、按钮和文案。
- `src/style.css`：基础布局、拆礼物和情书样式。
- `src/fantasy.css`：紫青色手绘风配色和树下角色布局。
- `src/tree.js`：树素材合成、推拉镜头、轻微视差、浮岛、蝴蝶与星星。
- `src/scene.js`：画布调度、点击星光、爱心粒子和彩蛋礼物。
- `src/weather.js`：雪花、梦幻夜空和自动烟花。
- `src/app.js`：拆礼物、逐字情书、滚动跟随、吉伊彩蛋与可选音乐。情书在 `letterText` 中修改。
- `src/assets/avatar.jpg`：用户的小黑猫头像，原图仍保留在项目根目录。
- `src/assets/chiikawa.svg`：抱着爱心的吉伊插画。
- `src/assets/fantasy-tree-v1.png`：当前透明树素材，1115 × 1410，RGBA PNG。
- `docs/artwork-generation.md`：内置图像生成工具的完整提示词、参考来源和素材用途。
- `scripts/build.py`：合并代码、样式、头像与树素材，生成可离线打开的单文件 HTML。
- `scripts/check.cjs`：GitHub 上的浏览器验收。
- `scripts/deploy.sh`：接收已生成的 HTML，备份并原子替换，校验 HTTPS 内容，失败自动恢复。

## 修改与构建

修改 `src/` 后推送到 GitHub。`.github/workflows/build.yml` 会执行语法检查、构建和浏览器验收，最后上传网页及截图。Node 测试依赖由 `package.json` 与 `package-lock.json` 固定。

构建、语法检查和浏览器验收统一在 GitHub runner 运行。验收使用 runner 预装的 Chrome，`PLAYWRIGHT_CHANNEL=chrome`，并准备截图需要的中文字体。生产服务器不安装构建依赖、不运行构建或浏览器测试。

页面本身无第三方脚本、字体、图片或音频请求。音乐是浏览器合成的轻柔旋律，点击“拆开这份心意”后自动开始播放；头像和树素材都嵌入网页。

## 验收范围

390×844、320×568、1440×900：图片加载、近景到全景镜头、蝴蝶、雪花、自动烟花、礼物响应、爱心、情书、音乐、拖动视差、横向溢出、关闭按钮位置及减少动态效果偏好。页面没有重播按钮。

情书正文独立滚动，打字时跟随新文字；手动往上翻会暂停跟随，回到底部恢复。标题和操作按钮保持可见。点击“一次读完”或启用减少动态效果时，完整情书从开头展示；正常逐字播放继续跟随新内容。

## 部署 GitHub 产物

下载成功 Actions 运行的 `love-site-提交SHA` 附件并解压，部署其中 `dist/index.html`：

```bash
cd /opt/love-site
bash scripts/deploy.sh /绝对路径/下载的产物/dist/index.html
```

发布不需要重启 Nginx。当前部署记录在 `outputs/current-deploy.json`，下载的产物和截图在 `outputs/actions/运行ID/`，发布前备份在 `backups/`，均不加入 Git。

## 恢复旧版

```bash
install -m 644 backups/选择的文件.html /var/www/txx.app/love/.index.html.new
mv /var/www/txx.app/love/.index.html.new /var/www/txx.app/love/index.html
```

Nginx 配置：`/etc/nginx/sites-available/txx.app`。站点目录：`/var/www/txx.app/love/`。`/love` 和旧 `/jinfang/` 会跳转到 `/love/`。证书和续期沿用现有域名设置。

开场文案为“我带来了你最喜欢的吉伊”，爱心符号保留；情书落款为“喵喵喵～”。页面无顶部烟花按钮，烟花持续自动绽放。爱心文字“只偏爱你 / 乐乐”按粒子爱心的实际边界居中。音乐由拆礼物的点击自动启动，以兼容手机浏览器的用户手势要求，音乐按钮仍能暂停和恢复。

最新细节：头像下称呼为“哥哥”，情书以“Dear 乐乐，”开头。音乐随拆礼物自动播放，顶部仅有可静音图标，无播放状态文字。爱心使用预计算的固定目标位置，文字只淡入、不逐帧移动；移动端粒子数量降低，避免排序、对象分配和反复布局，文字周围也保留阅读空间。

纪念日：祝福标题上方显示“我们相识的第 × 天”，2026 年 11 月 28 日（相识的夜晚）计第 1 天。按北京时间的自然日计算，每天零点自动更新，返回页面也会校正，不受访问者设备时区影响。日期配置在 `src/app.js`，纪念文字在 `src/index.html`。GitHub 验收覆盖首日、北京时间跨日、海外时区及跨年。

手机布局：树的大小和位置按标题区与页脚之间的实际可用空间计算，窗口高度变化时重新布局，避免 Safari 工具栏占用高度后标题压到树顶；GitHub 覆盖 393×710、393×680、393×844 连续调整视口。
