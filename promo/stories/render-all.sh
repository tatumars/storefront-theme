#!/bin/bash
# Рендер: полный ролик со звуком → нарезка на сторис → статичные картинки для Instagram
set -e
cd "$(dirname "$0")"
# headless-shell: без него Chrome иногда снимает кадр до конца отрисовки (мигание)
B="--browser-executable=/opt/pw-browsers/chromium_headless_shell --chrome-mode=headless-shell"
O=../out/stories
mkdir -p "$O/video" "$O/images"
python3 music.py
npx remotion render Full "$O/video/sohogirls-reels-full.mp4" --codec=h264 --crf=17 --audio-bitrate=256k $B --log=error

# отдельные сторис = куски полного ролика по точкам склеек (кадры при 30 fps)
names=(1-intro 2-mobile 3-looks 4-pay 5-find 6-bonus 7-final)
starts=(0 300 540 780 960 1140 1320)
durs=(300 240 240 180 180 180 240)
for i in "${!names[@]}"; do
  ss=$(python3 -c "print(${starts[$i]}/30)"); t=$(python3 -c "print(${durs[$i]}/30)"); fo=$(python3 -c "print(${durs[$i]}/30-0.3)")
  ffmpeg -v error -y -ss "$ss" -i "$O/video/sohogirls-reels-full.mp4" -t "$t" \
    -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -af "afade=t=in:d=0.08,afade=t=out:st=$fo:d=0.3" -c:a aac -b:a 256k \
    "$O/video/story-${names[$i]}.mp4"
done

frames=(290 200 200 170 170 170 160)
ids=(Intro Mobile Looks Pay Find Bonus Outro)
for i in "${!ids[@]}"; do
  npx remotion still "${ids[$i]}" "$O/images/story-${names[$i]}.png" --frame="${frames[$i]}" $B --log=error
done
ls -la "$O/video" "$O/images"
