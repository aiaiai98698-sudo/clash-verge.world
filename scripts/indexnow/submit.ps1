# IndexNow 提交脚本（PowerShell）
# 用法：
#   $env:INDEXNOW_KEY = "<key>"
#   .\submit.ps1 -Urls "https://clash-verge.world/..."
#   .\submit.ps1 -FromFile "changed-urls.txt"
#   .\submit.ps1 -FromSitemap "..\..\dist\sitemap-0.xml"
#
# 说明：提交成功只代表搜索引擎接受了通知，不代表已抓取或已收录。

param(
  [string[]]$Urls = @(),
  [string]$FromFile = "",
  [string]$FromSitemap = "",
  [string]$HostName = "clash-verge.world",
  [string]$Endpoint = "https://api.indexnow.org/indexnow",
  [string]$KeyFile = ""
)

$ErrorActionPreference = "Stop"

function Fail($message) {
  Write-Host "✗ $message" -ForegroundColor Red
  exit 1
}

# 1. 读取密钥
$key = $env:INDEXNOW_KEY
if ([string]::IsNullOrWhiteSpace($key)) {
  Fail "未设置环境变量 INDEXNOW_KEY。请先执行：`$env:INDEXNOW_KEY = '<your-key>'"
}
if ($key -notmatch '^[A-Za-z0-9-]{8,128}$') {
  Fail "密钥格式不合法（应为 8-128 位字母、数字或连字符）。"
}

# 2. 校验密钥文件
if ([string]::IsNullOrWhiteSpace($KeyFile)) {
  $KeyFile = Join-Path $PSScriptRoot "..\..\public\$key.txt"
}
if (-not (Test-Path $KeyFile)) {
  Write-Host "! 未找到本地密钥文件：$KeyFile" -ForegroundColor Yellow
  Write-Host "  请确认已部署 https://$HostName/$key.txt 且内容等于密钥本身。" -ForegroundColor Yellow
} else {
  $fileKey = (Get-Content -Raw -Path $KeyFile).Trim()
  if ($fileKey -ne $key) {
    Fail "密钥文件内容与环境变量不一致。"
  }
  Write-Host "✓ 密钥文件校验通过：$KeyFile"
}

# 3. 收集 URL
$targets = @()
if ($Urls.Count -gt 0) { $targets += $Urls }
if ($FromFile -ne "") {
  if (-not (Test-Path $FromFile)) { Fail "URL 文件不存在：$FromFile" }
  $targets += Get-Content -Path $FromFile | Where-Object { $_ -and $_.Trim() -ne "" }
}
if ($FromSitemap -ne "") {
  if (-not (Test-Path $FromSitemap)) { Fail "sitemap 不存在：$FromSitemap" }
  $xml = Get-Content -Raw -Path $FromSitemap
  $targets += [regex]::Matches($xml, '<loc>([^<]+)</loc>') | ForEach-Object { $_.Groups[1].Value }
}

if ($targets.Count -eq 0) {
  Fail "没有待提交的 URL。请用 -Urls、-FromFile 或 -FromSitemap 指定。"
}

# 去重 + 校验归属 + 排除不该提交的页面
$clean = @()
foreach ($u in ($targets | ForEach-Object { $_.Trim() } | Select-Object -Unique)) {
  if ($u -notmatch "^https://$([regex]::Escape($HostName))/") {
    Write-Host "! 跳过不属于本站的 URL：$u" -ForegroundColor Yellow
    continue
  }
  if ($u -match '/(search|404)(/|$)|sitemap') {
    Write-Host "! 跳过不应提交的 URL：$u" -ForegroundColor Yellow
    continue
  }
  $clean += $u
}

if ($clean.Count -eq 0) { Fail "过滤后没有可提交的 URL。" }
if ($clean.Count -gt 10000) { Fail "单次提交上限为 10000 条，请分批。" }

Write-Host "准备提交 $($clean.Count) 条 URL 到 $Endpoint"

# 4. 提交
$body = @{
  host        = $HostName
  key         = $key
  keyLocation = "https://$HostName/$key.txt"
  urlList     = $clean
} | ConvertTo-Json -Depth 4

try {
  $response = Invoke-WebRequest -Uri $Endpoint -Method Post -Body $body -ContentType "application/json; charset=utf-8" -TimeoutSec 30
  $code = [int]$response.StatusCode
} catch {
  if ($_.Exception.Response) {
    $code = [int]$_.Exception.Response.StatusCode
  } else {
    Fail "请求失败：$($_.Exception.Message)"
  }
}

switch ($code) {
  200 { Write-Host "✓ 提交被接受（200）。注意：接受不等于抓取，更不等于收录。" -ForegroundColor Green }
  202 { Write-Host "✓ 已接受待处理（202）。" -ForegroundColor Green }
  400 { Fail "请求格式错误（400）：检查 URL 列表与 JSON 结构。" }
  403 { Fail "密钥验证失败（403）：确认 https://$HostName/$key.txt 可访问且内容等于密钥。" }
  422 { Fail "URL 不属于该主机或超出配额（422）。" }
  429 { Fail "请求过于频繁（429）：请退避后重试。" }
  default { Fail "未知响应状态：$code" }
}

Write-Host "完成。"
