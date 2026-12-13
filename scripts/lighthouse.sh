#!/usr/bin/env bash
# Lighthouse (mobile) against the built site. Needs `npm run preview` running. Usage: scripts/lighthouse.sh [base url] [paths...]
set -euo pipefail
base="${1:-http://localhost:4321}"; shift || true
paths=("${@:-/}")
[[ $# -eq 0 ]] && paths=(/ /ships/tarsus_scout /world /gallery)
out="$(cd "$(dirname "$0")/.." && pwd)/.lighthouse"
mkdir -p "$out"
for p in "${paths[@]}"; do
  name="$(echo "$p" | tr '/' '_')"
  npx --yes lighthouse@12 "$base$p" --quiet --chrome-flags="--headless=new" --form-factor=mobile \
    --output=json --output=html --output-path="$out/lh$name" >/dev/null
  node -e "const r=require('$out/lh$name.report.json');const c=r.categories;const a=r.audits;console.log('$p', Object.entries(c).map(([k,v])=>k+' '+Math.round(v.score*100)).join(' · '), '· LCP', a['largest-contentful-paint'].displayValue, '· JS', Math.round((a['resource-summary'].details.items.find(i=>i.resourceType==='script')?.transferSize??0)/1024)+' KB')"
done
