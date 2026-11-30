#!/usr/bin/env python3
"""
IndexNow 提交脚本（跨平台）

用法:
    INDEXNOW_KEY=<key> python submit.py --file changed-urls.txt
    INDEXNOW_KEY=<key> python submit.py --sitemap ../../dist/sitemap-0.xml
    INDEXNOW_KEY=<key> python submit.py --url https://clash-verge.world/brands/guangsuyun/

注意:
    提交成功只代表搜索引擎接受了通知，不代表已抓取或已收录。
    本脚本不读取、不打印订阅相关内容，只处理 URL 列表。
"""

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request

DEFAULT_HOST = "clash-verge.world"
DEFAULT_ENDPOINT = "https://api.indexnow.org/indexnow"
SKIP_PATTERN = re.compile(r"/(search|404)(/|$)|sitemap")
KEY_PATTERN = re.compile(r"^[A-Za-z0-9-]{8,128}$")


def fail(message: str) -> "NoReturn":  # type: ignore[name-defined]
    print(f"[x] {message}", file=sys.stderr)
    sys.exit(1)


def collect_urls(args) -> list[str]:
    urls: list[str] = []
    if args.url:
        urls.extend(args.url)
    if args.file:
        if not os.path.exists(args.file):
            fail(f"URL 文件不存在: {args.file}")
        with open(args.file, "r", encoding="utf-8") as fh:
            urls.extend(line.strip() for line in fh if line.strip())
    if args.sitemap:
        if not os.path.exists(args.sitemap):
            fail(f"sitemap 不存在: {args.sitemap}")
        with open(args.sitemap, "r", encoding="utf-8") as fh:
            urls.extend(re.findall(r"<loc>([^<]+)</loc>", fh.read()))
    return urls


def main() -> None:
    parser = argparse.ArgumentParser(description="IndexNow URL 提交工具")
    parser.add_argument("--url", action="append", help="单个 URL，可重复")
    parser.add_argument("--file", help="包含 URL 列表的文本文件，每行一个")
    parser.add_argument("--sitemap", help="从 sitemap XML 读取 URL")
    parser.add_argument("--host", default=DEFAULT_HOST, help="站点域名")
    parser.add_argument("--endpoint", default=DEFAULT_ENDPOINT, help="IndexNow 端点")
    parser.add_argument("--dry-run", action="store_true", help="只打印将要提交的 URL")
    args = parser.parse_args()

    key = os.environ.get("INDEXNOW_KEY", "").strip()
    if not key:
        fail("未设置环境变量 INDEXNOW_KEY")
    if not KEY_PATTERN.match(key):
        fail("密钥格式不合法（8-128 位字母、数字或连字符）")

    key_location = f"https://{args.host}/{key}.txt"
    try:
        with urllib.request.urlopen(key_location, timeout=15) as resp:
            body = resp.read().decode("utf-8", errors="replace").strip()
        if body != key:
            fail(f"密钥文件内容不匹配: {key_location}")
        print(f"[ok] 密钥文件可访问: {key_location}")
    except urllib.error.URLError as exc:
        fail(f"无法访问密钥文件 {key_location}: {exc}")

    raw = collect_urls(args)
    if not raw:
        fail("没有待提交的 URL，请用 --url / --file / --sitemap 指定")

    prefix = f"https://{args.host}/"
    cleaned: list[str] = []
    for url in dict.fromkeys(u.strip() for u in raw):
        if not url.startswith(prefix):
            print(f"[!] 跳过非本站 URL: {url}")
            continue
        if SKIP_PATTERN.search(url):
            print(f"[!] 跳过不应提交的 URL: {url}")
            continue
        cleaned.append(url)

    if not cleaned:
        fail("过滤后没有可提交的 URL")
    if len(cleaned) > 10000:
        fail("单次提交上限 10000 条，请分批")

    payload = {
        "host": args.host,
        "key": key,
        "keyLocation": key_location,
        "urlList": cleaned,
    }

    if args.dry_run:
        print(json.dumps(payload, ensure_ascii=False, indent=2))
        return

    print(f"提交 {len(cleaned)} 条 URL 到 {args.endpoint}")
    request = urllib.request.Request(
        args.endpoint,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "User-Agent": f"{args.host} indexnow submitter",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as resp:
            code = resp.status
    except urllib.error.HTTPError as exc:
        code = exc.code
        body = exc.read().decode("utf-8", errors="replace")[:300]
        print(f"[x] HTTP {code}: {body}", file=sys.stderr)
    except urllib.error.URLError as exc:
        fail(f"请求失败: {exc}")

    meanings = {
        200: "提交被接受（不等于抓取，更不等于收录）",
        202: "已接受待处理",
        400: "请求格式错误",
        403: "密钥验证失败",
        422: "URL 不属于该主机或超出配额",
        429: "请求过于频繁，需退避",
    }
    if code in meanings:
        print(f"[{ 'ok' if code < 300 else 'x' }] HTTP {code}: {meanings[code]}")
    else:
        print(f"[x] 未知状态: {code}")
    if code >= 300:
        sys.exit(1)


if __name__ == "__main__":
    main()
