#!/usr/bin/env bash
# Panelden yüklenen ürün videolarını web için küçültür (GitHub Actions'ta çalışır).
# - Uzun kenarı 1280 px'i aşan ya da ~3 Mbit/sn'den yüksek bit hızlı MP4'ler yeniden kodlanır:
#   H.264 + AAC, en fazla 720×1280, "faststart" (video tamamen inmeden oynamaya başlar).
# - Sonuç daha küçükse aynı dosya adının üzerine yazılır; böylece panel kayıtları değişmez.
# - Zaten küçük olan dosyalara dokunulmaz, yani betik tekrar çalışınca döngüye girmez.
set -euo pipefail
dir="${1:-assets/videos/urunler}"
[ -d "$dir" ] || exit 0
shopt -s nullglob nocaseglob
for f in "$dir"/*.mp4; do
  IFS=, read -r w h < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$f" || echo "0,0")
  w=${w:-0}; h=${h//[^0-9]/}; h=${h:-0}
  br=$(ffprobe -v error -show_entries format=bit_rate -of default=nw=1:nk=1 "$f" || echo 0)
  long=$(( w > h ? w : h ))
  if [ "$long" -le 1280 ] && [ "${br:-0}" != "N/A" ] && [ "${br:-0}" -le 3000000 ]; then
    echo "atlandı: $f (${w}x${h}, $(( ${br:-0} / 1000 )) kbit/sn)"; continue
  fi
  tmp="$(mktemp --suffix=.mp4)"
  ffmpeg -loglevel error -y -i "$f" \
    -vf "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))'" \
    -c:v libx264 -preset slow -crf 26 -profile:v high -pix_fmt yuv420p -maxrate 2500k -bufsize 5000k \
    -c:a aac -b:a 96k -ac 2 -movflags +faststart "$tmp"
  old=$(stat -c%s "$f"); new=$(stat -c%s "$tmp")
  if [ "$new" -lt "$old" ]; then
    mv "$tmp" "$f"; echo "küçültüldü: $f  $((old / 1024)) KB → $((new / 1024)) KB"
  else
    rm -f "$tmp"; echo "değişmedi: $f (yeniden kodlama küçültmedi)"
  fi
done
