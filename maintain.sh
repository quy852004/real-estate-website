#!/usr/bin/env bash
# Công cụ bảo trì website trên VPS. Chạy từ bất kỳ đâu:  bash /var/www/real-estate/scripts/maintain.sh <lệnh>
#   report         xem tình trạng ổ đĩa, RAM, container, dung lượng dữ liệu
#   orphans        LIỆT KÊ ảnh mồ côi (chưa xoá gì)
#   orphans-delete XOÁ ảnh mồ côi (chỉ ảnh cũ hơn 1 ngày)
#   docker-clean   dọn image và bộ nhớ đệm build của Docker không dùng
#   system         dọn gói apt, nhật ký hệ thống cũ
#   backup         nén storage/ và .env vào ~/backups, giữ 14 ngày
set -euo pipefail
cd "$(dirname "$0")/.."

has_docker() { command -v docker >/dev/null 2>&1; }

report() {
  echo "== Ổ đĩa =="; df -h / | tail -n +1
  echo; echo "== RAM / swap =="; free -h
  if has_docker; then
    echo; echo "== Container =="; docker compose ps 2>/dev/null || true
    echo; echo "== Docker dùng bao nhiêu =="; docker system df 2>/dev/null || true
  fi
  echo; echo "== Dữ liệu website =="
  du -sh storage/data storage/uploads 2>/dev/null || true
  echo "Số ảnh đã tải lên: $(find storage/uploads -type f ! -name .gitkeep 2>/dev/null | wc -l)"
  echo "Số tin: $(grep -c '"id"' storage/data/listings.json 2>/dev/null || echo 0)"
}

# Ảnh mồ côi = file trong storage/uploads mà không tin nào nhắc tới. Chỉ xét file cũ hơn 1 ngày,
# để không xoá nhầm ảnh vừa tải lên nhưng chưa kịp bấm "Lưu tin".
orphans() {
  local mode="${1:-list}" n=0 bytes=0 f name size
  [ -f storage/data/listings.json ] || { echo "Không thấy storage/data/listings.json, dừng lại cho an toàn."; exit 1; }
  while IFS= read -r f; do
    name=$(basename "$f")
    if ! grep -qF "$name" storage/data/listings.json; then
      n=$((n+1)); size=$(stat -c %s "$f"); bytes=$((bytes+size))
      if [ "$mode" = "delete" ]; then rm -v -- "$f"; else echo "$f"; fi
    fi
  done < <(find storage/uploads -type f -mmin +1440 ! -name .gitkeep)
  echo "Tổng: $n ảnh mồ côi (cũ hơn 1 ngày), khoảng $((bytes/1024)) KB."
  [ "$mode" = "delete" ] || { [ "$n" -gt 0 ] && echo "Xem kỹ danh sách; muốn xoá hãy chạy: bash scripts/maintain.sh orphans-delete"; }
  return 0
}

docker_clean() {
  has_docker || { echo "Không có Docker."; exit 1; }
  docker image prune -f                          # image cũ không còn container nào dùng
  docker builder prune -f --filter until=168h    # bộ nhớ đệm build cũ hơn 7 ngày
  docker system df
}

system_clean() {
  sudo apt-get autoremove -y
  sudo apt-get clean
  sudo journalctl --vacuum-time=14d
  df -h / | tail -n 1
}

backup() {
  mkdir -p "$HOME/backups"
  local out="$HOME/backups/site-$(date +%F).tgz"
  tar czf "$out" storage $( [ -f .env ] && echo .env )
  chmod 600 "$out"
  find "$HOME/backups" -name 'site-*.tgz' -mtime +14 -delete
  ls -lh "$HOME/backups" | tail -n 5
  echo "Đã sao lưu: $out"
}

case "${1:-report}" in
  report) report ;;
  orphans) orphans list ;;
  orphans-delete) orphans delete ;;
  docker-clean) docker_clean ;;
  system) system_clean ;;
  backup) backup ;;
  *) sed -n '2,9p' "$0"; exit 1 ;;
esac
