#!/bin/zsh
# Smoke test every concept: load it, open countries by address, drive it by simulated voice, check a phone layout.
# usage: tools/check_all.sh            (the preview server must be running on 8420)
cd "$(dirname "$0")/.."
B=http://127.0.0.1:8420/concepts
for d in concepts/*/; do
  n=$(basename $d)
  out=$(python3 tools/browser.py "$B/$n/#georgia" --wait 1800 \
      --eval "guide.current.code + ' ' + (guide.last ? guide.last.t : '')" \
      --eval "mic.simulate('how do you say thank you in Brazil'); mic.simulate('again'); mic.simulate('slower'); mic.simulate('in Swahili'); mic.simulate('Tuvalu'); mic.simulate('the bill please'); mic.simulate('somewhere in Africa'); mic.simulate('surprise me'); mic.simulate('what can I say'); mic.simulate('blah blah'); mic.simulate('my turn'); mic.simulate('stop'); 'intents ok'" \
      --wait 700 --hash "#ethiopia" --wait 900 --eval "guide.current.code + ' ' + location.hash" \
      --hash "#vatican-city" --wait 700 --hash "#saudi-arabia" --wait 700 --eval "guide.current.code + ' ' + guide.last.t" \
      --eval "mic.simulate('teach me everything'); 1" --wait 5200 --eval "mic.simulate('stop'); 'tour ok'" 2>&1)
  mob=$(python3 tools/browser.py "$B/$n/#thailand" --mobile --wait 1600 --eval "document.documentElement.scrollWidth + 'px wide, ' + guide.current.code" 2>&1)
  echo "== $n"
  echo "$out" | grep -v "^eval: 1$" | sed 's/^/   /'
  echo "$mob" | sed 's/^/   phone: /'
done
