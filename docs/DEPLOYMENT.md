# DEPLOYMENT

Apache 静态部署说明。目标：把 `dist/` 原样放到站点根目录，由 `.htaccess` 处理规范化、缓存、压缩与安全头。

## 一、环境要求

| 项目 | 要求 |
|---|---|
| Web 服务器 | Apache 2.4+ |
| 必需模块 | `mod_rewrite`、`mod_headers` |
| 推荐模块 | `mod_expires`、`mod_deflate`、`mod_brotli`、`mod_mime` |
| 目录 | 静态文件根目录，`AllowOverride All`（`.htaccess` 需要生效） |
| PHP / Node | **不需要**。纯静态，无运行时 |

## 二、构建

```bash
# 安装依赖（若本机沙箱限制子进程，需关闭 postinstall 脚本）
npm install --ignore-scripts

# 生产构建：Astro 生成 HTML → Pagefind 生成搜索索引
npm run build
```

产物结构：

```
dist/
  index.html
  brands/ clients/ guides/ knowledge/ pricing/ recommend/ subscription/ lab/ diagnostics/ tools/
  pagefind/              # 搜索索引，由 pagefind --site dist 生成
  _astro/                # 带哈希的 CSS/JS
  favicon.svg
  robots.txt
  .htaccess
  sitemap-index.xml
  sitemap-0.xml
  rss.xml
```

> 注意：不要用 `npm run build | head` 之类会提前关闭管道的命令，否则 Pagefind 可能没写完。

## 三、部署步骤

1. 备份现有站点（如果是从旧站迁移）。
2. 清空目标目录（保留必要的服务端配置除外），上传 `dist/` 内**全部内容**，包括隐藏文件 `.htaccess`。
   ```bash
   rsync -av --delete dist/ user@host:/var/www/clash-verge.world/
   ```
3. 确认文件权限：目录 `755`，文件 `644`，属主为 Web 服务用户可读。
4. 确认 `AllowOverride All` 已对该目录生效，否则 `.htaccess` 会被忽略。
5. 打开 `https://clash-verge.world/`，按第五节的清单逐项验证。

## 四、`.htaccess` 行为说明

`public/.htaccess` 会随构建复制到 `dist/`，包含：

| 段 | 行为 |
|---|---|
| HTTPS 规范化 | `HTTP → HTTPS` 301；同时判断 `X-Forwarded-Proto`，适配 CDN/反代 |
| 域名规范化 | `www → 非 www` 301；规则前加了协议判断，避免与 HTTPS 规则互相嵌套造成循环 |
| 重复斜杠 | `//` → `/` 301 |
| 404 | `ErrorDocument 404 /404.html` |
| 缓存 | HTML/XML 不缓存；带哈希的 CSS/JS 一年 immutable；图片 30 天；Pagefind 1 小时 |
| 压缩 | `mod_deflate`；有 `mod_brotli` 时同时启用 Brotli |
| 安全头 | `X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options`、`Permissions-Policy`、`COOP` |
| 保护 | 禁止访问 `.git`、`package.json`、`tsconfig.json`、`astro.config.*` |

**HSTS 默认未启用**，需确认全站 HTTPS 稳定后再取消注释：

```apache
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
```

### 反向代理 / CDN 场景

如果站点在 Nginx、Cloudflare 或负载均衡后面：

- 确认上游传递 `X-Forwarded-Proto: https`，否则 HTTPS 规则会误判并产生循环。
- 若上游已做 HTTPS 与 www 跳转，建议注释掉 `.htaccess` 中的 1.1 / 1.2 两段，避免重复跳转。

## 五、部署后验证清单

| # | 检查 | 预期 |
|---|---|---|
| 1 | `http://clash-verge.world/` | 301 → `https://clash-verge.world/` |
| 2 | `https://www.clash-verge.world/` | 301 → `https://clash-verge.world/` |
| 3 | `https://clash-verge.world/robots.txt` | 200，包含 `Sitemap: https://clash-verge.world/sitemap-index.xml` |
| 4 | `https://clash-verge.world/sitemap-index.xml` | 200，指向 `sitemap-0.xml` |
| 5 | `https://clash-verge.world/sitemap-0.xml` | 200，约 204 条 URL |
| 6 | `https://clash-verge.world/rss.xml` | 200，XML 可解析 |
| 7 | `https://clash-verge.world/sitemap/` | 200，HTML 网站地图可点击 |
| 8 | `https://clash-verge.world/search/?q=Clash` | 200，输入框可用，能返回结果 |
| 9 | `https://clash-verge.world/不存在的路径` | 404 状态码 + 自定义 404 页面 |
| 10 | `https://clash-verge.world/pagefind/pagefind.js` | 200，`Content-Type` 为 JavaScript |
| 11 | 响应头 | 含 `X-Content-Type-Options: nosniff`、`Referrer-Policy` |
| 12 | CSS/JS | 带 `Cache-Control: public, max-age=31536000, immutable` |
| 13 | HTML | `Cache-Control: public, max-age=0, must-revalidate` |
| 14 | 压缩 | `Content-Encoding: br` 或 `gzip` |
| 15 | 一个品牌页、一个工具页、一篇教程 | 页面完整、无样式缺失、控制台无报错 |

命令行快速检查：

```bash
curl -I http://clash-verge.world/
curl -s https://clash-verge.world/robots.txt
curl -s https://clash-verge.world/sitemap-0.xml | head -20
curl -I https://clash-verge.world/pagefind/pagefind.js
```

## 六、索引提交

1. `robots.txt` 已声明 sitemap，无需额外配置。
2. 上线后到 Google Search Console 与 Bing Webmaster Tools 提交
   `https://clash-verge.world/sitemap-index.xml`。
3. 如有需要，用 `scripts/indexnow/` 下的脚本提交**变更过的** URL（不要全量重提）。
   密钥文件已在 `public/` 下，构建后应可通过
   `https://clash-verge.world/e0f5962139f3f4e9ce1ee072a4275095.txt` 访问。

## 七、更新流程

```bash
# 1. 修改数据或内容
#    - 品牌/套餐：src/data/brands/
#    - 客户端：src/data/clients/clients.ts
#    - 文章：src/content/{guides,knowledge,diagnostics,comparisons,reviews}
#    - 专题：src/content/topics/{section}/

# 2. 本地校验
npm run validate:data
npm run topics:normalize
npm run build
npm run validate:links
npm run audit:seo
npm run seo:maps          # 重新生成关键词与缺口报告

# 3. 部署
rsync -av --delete dist/ user@host:/var/www/clash-verge.world/
```

数据层改动后必须重新构建，因为价格与榜单是构建期静态生成的。

## 八、回滚

保留上一版 `dist/` 的完整备份（例如 `dist-2026-11-30.tar.gz`）。
回滚只需把备份解压覆盖回站点根目录，无需数据库迁移。

## 九、常见问题

| 现象 | 原因 | 处理 |
|---|---|---|
| 全站 500 | `.htaccess` 语法错误或模块缺失 | 用 `<IfModule>` 包裹；检查 `httpd -t` |
| 重定向循环 | 上游已做 HTTPS/www 跳转 | 注释 `.htaccess` 中 1.1 / 1.2 段 |
| 页面 200 但内容为空 | 上传了源文件而非 `dist/` | 确认根目录是 `dist/` 的内容 |
| 搜索无结果 | `dist/pagefind/` 缺失 | 重新执行 `npx pagefind --site dist` |
| 样式丢失 | `_astro/` 未上传或缓存了旧 HTML | 上传完整 `dist/`，清理 CDN 缓存 |
| `.htaccess` 不生效 | `AllowOverride None` | 改为 `AllowOverride All` 或把规则写进 vhost |
