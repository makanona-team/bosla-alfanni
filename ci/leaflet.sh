#!/usr/bin/env bash
# مكتبة الخريطة (Leaflet 1.9.4) تُجلب وقت البناء بنسخة ثابتة وبصمة معروفة.
set -euo pipefail
D="$(cd "$(dirname "$0")/.." && pwd)/app/src/main/assets/www"; T=$(mktemp -d); cd "$T"
npm pack leaflet@1.9.4 >/dev/null; tar xzf leaflet-1.9.4.tgz
chk(){ local h; h=$(openssl dgst -sha256 -binary "$1" | base64); [ "$h" = "$2" ] || { echo "::error::بصمة $1 مختلفة: $h"; exit 1; }; }
chk package/dist/leaflet.js  '20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo='
chk package/dist/leaflet.css 'p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='
cp package/dist/leaflet.js package/dist/leaflet.css "$D/"; echo "leaflet ok"
