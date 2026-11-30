# IndexNow 提交工具

## 这是什么

IndexNow 是一个由搜索引擎共同支持的 URL 变更通知协议。提交后搜索引擎可能更快发现新页面或变更，
**但它不保证抓取，更不保证收录**。本站把它当作可选的加速手段，不作为日常 SEO 增长手段。

## 使用前提

1. 站点已通过 HTTPS 正式部署在 `https://clash-verge.world`。
2. 已在站点根目录放置 IndexNow 密钥文件：`public/{KEY}.txt`，内容为密钥本身。
   构建后应可通过 `https://clash-verge.world/{KEY}.txt` 访问。
3. 密钥**不得**写在公开的前端 JS、HTML 或提交到公开仓库的脚本里。
   本目录脚本从环境变量或参数读取密钥。

## 生成密钥文件

本项目已在 `public/` 下放置一个密钥文件：`e0f5962139f3f4e9ce1ee072a4275095.txt`
（内容与文件名相同，这是 IndexNow 协议要求）。构建后应可通过
`https://clash-verge.world/e0f5962139f3f4e9ce1ee072a4275095.txt` 访问。

如果要换成自己的密钥：

```powershell
# 生成 32 位十六进制密钥
$key = -join ((1..32) | ForEach-Object { '{0:x}' -f (Get-Random -Max 16) })
"$key" | Out-File -FilePath "public\$key.txt" -Encoding ascii -NoNewline
Write-Host "密钥文件：public\$key.txt"
# 删除旧的密钥文件，并把新密钥写入运行环境（不要写进脚本）
$env:INDEXNOW_KEY = $key
```

部署后确认旧密钥文件已从 `dist/` 移除，避免一个域名下存在多个密钥文件。

## 脚本

| 文件 | 用途 |
|---|---|
| `submit.ps1` | Windows PowerShell 版本 |
| `submit.bat` | Windows CMD 包装器 |
| `submit.py` | 跨平台 Python 版本 |

三个脚本行为一致：

1. 读取密钥（环境变量 `INDEXNOW_KEY` 或参数）。
2. 校验密钥格式与密钥文件可访问性。
3. 从参数、文件或 `dist/sitemap-0.xml` 读取待提交 URL。
4. 逐条或批量 POST 到 `https://api.indexnow.org/indexnow`。
5. 打印 HTTP 状态码并解释其含义。

## 状态码含义

| 状态 | 含义 |
|---|---|
| 200 | 提交被接受（不等于已抓取、更不等于已收录） |
| 202 | 提交被接受，等待处理 |
| 400 | 请求格式错误（URL 列表或密钥格式问题） |
| 403 | 密钥验证失败（密钥文件不可访问或内容不匹配） |
| 422 | URL 不属于该主机，或超出配额 |
| 429 | 请求过于频繁，需退避 |

## 使用规则

- **只提交新增、实质更新或删除的 URL。** 不要每天全量重提。
- 提交前先确认页面已经部署，返回 200。
- 不要提交 noindex 页面、404、搜索结果页。
- 不同搜索引擎的 IndexNow 端点不同，可按需指定；默认使用 `api.indexnow.org`。

## 示例

```powershell
# 提交单个 URL
$env:INDEXNOW_KEY = "<your-key>"
.\submit.ps1 -Urls "https://clash-verge.world/brands/guangsuyun/"

# 提交 sitemap 中最近修改的页面（由调用方传入）
.\submit.ps1 -FromFile "changed-urls.txt"
```

```bash
INDEXNOW_KEY="<your-key>" python submit.py --file changed-urls.txt
```

## 不做的事

- 不在构建流程里自动提交（避免每次构建都打扰搜索引擎）。
- 不把密钥写入仓库。
- 不把「提交成功」当成「收录成功」对外宣称。
