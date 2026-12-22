cd /tmp/claude-0/s/082809106407/scratchpad/reg5
W="file:///tmp/claude-0/s/082809106407/scratchpad/work30.html"
for t in audit errp world2 reach roadprops drive life2; do echo "== $t"; PAGE="$W?noopen" flock /tmp/claude-0/s/082809106407/scratchpad/bots/browser.lock timeout 900 node $t.js 2>&1 | grep -v "^\[pid" | tail -15; done
echo "== tut2"; PAGE="$W" flock /tmp/claude-0/s/082809106407/scratchpad/bots/browser.lock timeout 900 node tut2.js 2>&1 | grep -v "^\[pid" | tail -30
cd ..; echo "== mob3"; PAGE="$W" flock /tmp/claude-0/s/082809106407/scratchpad/bots/browser.lock timeout 600 node mob3.js 2>&1 | tail -4
echo ALLDONE
