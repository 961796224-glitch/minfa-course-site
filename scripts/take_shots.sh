#!/bin/bash
# 临时启动静态预览，用无头 Chrome 截取六个页面，结束后关闭服务
set -u
cd /Users/landywang/kimi工作/minfa-graph
SHOTS=/Users/landywang/kimi工作/site-shots
mkdir -p "$SHOTS"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

npx vite preview --port 7100 --strictPort >/tmp/vite-preview.log 2>&1 &
SERVER_PID=$!
sleep 3

shot() { # $1=path $2=outfile
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars \
    --window-size=1440,900 --virtual-time-budget=9000 \
    --screenshot="$2" "http://localhost:7100$1" >/dev/null 2>&1
  echo "$2: $(stat -f%z "$2" 2>/dev/null || echo FAIL) bytes"
}

shot /        "$SHOTS/01-home.png"
shot /minfa1  "$SHOTS/02-minfa1.png"
shot /graph   "$SHOTS/03-graph.png"
shot /cases   "$SHOTS/04-cases.png"
shot /quiz    "$SHOTS/05-quiz.png"
shot /exam    "$SHOTS/06-exam.png"

kill $SERVER_PID 2>/dev/null
sleep 1
if kill -0 $SERVER_PID 2>/dev/null; then echo "SERVER STILL RUNNING"; else echo "server stopped"; fi
