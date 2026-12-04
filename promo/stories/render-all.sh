#!/bin/bash
# Рендер v4: полный ролик со звуком → 3 сторис → статичные картинки для Instagram
# Музыка: public/track.wav — «Mustard Beat» (Arulo, Mixkit Stock Music Free License),
# фрагмент 12.564–51.564 с исходника, громкость −14 LUFS (см. README).
# Живые записи сайта — public/site/*.mp4 (скрипт записи: tools/record-site.js)
set -e
cd "$(dirname "$0")"
B="--browser-executable=/opt/pw-browsers/chromium_headless_shell --chrome-mode=headless-shell"
O=../out/stories
rm -rf "$O/video" "$O/images"
mkdir -p "$O/video" "$O/images"
npx remotion render Full "$O/video/sohogirls-reels-full.mp4" --codec=h264 --crf=17 --audio-bitrate=256k $B --log=error

# сторис = куски полного ролика по границам разделов (кадры при 30 fps)
names=(1-novyj-sajt 2-obrazy-i-katalog 3-tovar-oplata-bonusy)
starts=(0 378 726)
durs=(378 348 444)
for i in "${!names[@]}"; do
  ss=$(python3 -c "print(${starts[$i]}/30)"); t=$(python3 -c "print(${durs[$i]}/30)"); fo=$(python3 -c "print(${durs[$i]}/30-0.35)")
  ffmpeg -v error -y -ss "$ss" -i "$O/video/sohogirls-reels-full.mp4" -t "$t" \
    -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -af "afade=t=in:d=0.05,afade=t=out:st=$fo:d=0.35" -c:a aac -b:a 256k \
    "$O/video/story-${names[$i]}.mp4"
done

frames=(70 300 430 600 690 790 890 990 1120)
inames=(1-logo 2-video 3-soberi-obraz 4-katalog 5-najdi-svoyo 6-cveta 7-oplata-chastyami 8-bonusy 9-final)
for i in "${!frames[@]}"; do
  npx remotion still Silent "$O/images/story-${inames[$i]}.png" --frame="${frames[$i]}" $B --log=error
done
ls -la "$O/video" "$O/images"
