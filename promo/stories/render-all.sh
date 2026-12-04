#!/bin/bash
# Рендер v5: два ролика (функционал сайта + имиджевый), сторис-нарезка, статичные сторис, коллаж преимуществ.
# Музыка (Mixkit Stock Music Free License — коммерческое использование и соцсети, без указания автора):
#   public/track.wav       — «Mustard Beat» (Arulo), фрагмент 12.564–51.564 с, −14 LUFS → ролик «Функционал»
#   public/track-brand.wav — «Hazy After Hours» (Alejandro Magaña), фрагмент 8.04–42.04 с, −14 LUFS → имиджевый ролик
# Живые записи сайта — public/site/*.mp4 (скрипт записи: tools/record-site.js)
set -e
cd "$(dirname "$0")"
B="--browser-executable=/opt/pw-browsers/chromium_headless_shell --chrome-mode=headless-shell"
O=../out/stories
rm -rf "$O/video" "$O/images"
mkdir -p "$O/video" "$O/images"
npx remotion render Features "$O/video/sohogirls-funkcional.mp4" --codec=h264 --crf=17 --audio-bitrate=256k $B --log=error
npx remotion render Brand "$O/video/sohogirls-imidzh.mp4" --codec=h264 --crf=17 --audio-bitrate=256k $B --log=error

# сторис = куски ролика «Функционал» по границам разделов (кадры при 30 fps)
names=(1-novyj-sajt 2-obrazy-i-katalog 3-tovar-oplata-bonusy)
starts=(0 348 726)
durs=(348 378 444)
for i in "${!names[@]}"; do
  ss=$(python3 -c "print(${starts[$i]}/30)"); t=$(python3 -c "print(${durs[$i]}/30)"); fo=$(python3 -c "print(${durs[$i]}/30-0.35)")
  ffmpeg -v error -y -ss "$ss" -i "$O/video/sohogirls-funkcional.mp4" -t "$t" \
    -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -af "afade=t=in:d=0.05,afade=t=out:st=$fo:d=0.35" -c:a aac -b:a 256k \
    "$O/video/story-${names[$i]}.mp4"
done

frames=(70 300 430 600 690 790 890 1000 1120)
inames=(1-logo 2-udobnyj-interfejs 3-soberi-obraz 4-katalog 5-najdi-svoyo 6-cveta 7-oplata-chastyami 8-bonusy 9-final)
for i in "${!frames[@]}"; do
  npx remotion still FeaturesSilent "$O/images/story-${inames[$i]}.png" --frame="${frames[$i]}" $B --log=error
done
ls -la "$O/video" "$O/images"
