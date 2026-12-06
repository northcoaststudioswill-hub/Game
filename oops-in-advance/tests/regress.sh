#!/bin/sh
# Runs the eight regression scripts in order. Output: tests/out/reg_<name>.out and reg_all.out
cd "$(dirname "$0")"; mkdir -p out; : > out/reg_all.out
for t in story padtest momtest devices season upright xbox together; do
  echo "== $t" | tee -a out/reg_all.out
  node $t.js > out/reg_$t.out 2>&1; echo "exit $?" >> out/reg_$t.out
  grep -E "FAIL|exit [1-9]" out/reg_$t.out | tee -a out/reg_all.out
done
echo "== done. Anything listed under a test above is a failure." | tee -a out/reg_all.out
