#!/bin/bash
# Рендер v3: музыка → полный ролик со звуком → 3 сторис → статичные картинки для Instagram
set -e
cd "$(dirname "$0")"
# headless-shell: без него Chrome иногда снимает кадр до конца отрисовки (мигание)
B="--browser-executable=/opt/pw-browsers/chromium_headless_shell --chrome-mode=headless-shell"
O=../out/stories
rm -rf "$O/video" "$O/images"
mkdir -p "$O/video" "$O/images"
python3 music.py
npx remotion render Full "$O/video/sohogirls-reels-full.mp4" --codec=h264 --crf=17 --audio-bitrate=256k $B --log=error

# сторис = куски полного ролика по границам разделов (кадры при 30 fps, см. src/reel.tsx → TL)
names=(1-novyj-sajt 2-vozmozhnosti 3-final)
starts=(0 320 576)
durs=(320 256 264)
for i in "${!names[@]}"; do
  ss=$(python3 -c "print(${starts[$i]}/30)"); t=$(python3 -c "print(${durs[$i]}/30)"); fo=$(python3 -c "print(${durs[$i]}/30-0.3)")
  ffmpeg -v error -y -ss "$ss" -i "$O/video/sohogirls-reels-full.mp4" -t "$t" \
    -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -af "afade=t=in:d=0.05,afade=t=out:st=$fo:d=0.3" -c:a aac -b:a 256k \
    "$O/video/story-${names[$i]}.mp4"
done

# статичные сторис-картинки
frames=(150 360 424 488 552 800)
inames=(1-novyj-sajt 2-soberi-obraz 3-oplata-chastyami 4-najdi-svoyo 5-soho-bonus 6-logo)
for i in "${!frames[@]}"; do
  npx remotion still Silent "$O/images/story-${inames[$i]}.png" --frame="${frames[$i]}" $B --log=error
done
ls -la "$O/video" "$O/images"
