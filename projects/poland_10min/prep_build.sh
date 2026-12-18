#!/bin/bash
# Fonts + flag PNGs into build/ (build.py's flag step needs Python Playwright, which is not installed; Node Playwright is).
set -e
B=$(dirname "$0")/build; F=$(dirname "$0")/../america_10min/fonts
cp /root/usa10/build/m.ttf "$B/" 2>/dev/null || cp /root/usa/assets/m.ttf "$B/"
cp "$F/bebas.woff2" "$F/oswald.woff2" "$B/"; cp "$(dirname "$0")/../../engine/engine/"{anton.woff2,icons.woff2,caveat.ttf} "$B/"
mkdir -p "$B/flags"
node -e '
const {chromium}=require("playwright"),fs=require("fs");
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:900}});
 for(const c of process.argv.slice(2)){const svg=fs.readFileSync(`/root/mapsrc/flags/flags/4x3/${c}.svg`).toString("base64");
  await p.setContent(`<style>body{margin:0}img{width:1200px;height:900px;display:block}</style><img src="data:image/svg+xml;base64,${svg}">`);
  await p.waitForFunction("document.images[0].complete");await p.screenshot({path:process.argv[1]+`/flags/${c}.png`})}
 await b.close()})()' "$B" pl de ua by lt eu
ls "$B/flags"
