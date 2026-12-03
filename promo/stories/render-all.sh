#!/bin/bash
# Рендер всех stories: видео + статичные картинки для Instagram
set -e
cd "$(dirname "$0")"
B=--browser-executable=/opt/pw-browsers/chromium
O=../out/stories; mkdir -p $O/video $O/images
for id in Full S1-Intro S2-Mobile S3-Looks S4-Pay S5-Find S6-Bonus S7-Outro; do
  npx remotion render $id $O/video/sohogirls-$id.mp4 --codec=h264 --crf=18 $B --log=error
done
n=1
for s in "S1-Intro 150" "S2-Mobile 90" "S3-Looks 200" "S4-Pay 170" "S5-Find 190" "S6-Bonus 200" "S7-Outro 170"; do
  set -- $s
  npx remotion still $1 $O/images/story-$n-${1#S?-}.png --frame=$2 $B --log=error
  n=$((n+1))
done
