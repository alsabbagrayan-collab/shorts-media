#!/bin/bash
# One-time setup on the Mac. In Terminal:  curl -fsSL https://raw.githubusercontent.com/alsabbagrayan-collab/shorts-media/main/engine/tools/mac/install.sh | bash
# Installs a small background renderer for this user only (no password). Remove it with:  ... install.sh | bash -s remove
set -e; [ "$(uname)" = Darwin ] || { echo "Run this on the Mac."; exit 1; }
H="$HOME/Library/Application Support/ShortsRenderer"; L=com.laughedthenright.renderer; P="$HOME/Library/LaunchAgents/$L.plist"; Q="$HOME/Movies/LaughedThenRight/queue"
launchctl bootout "gui/$(id -u)/$L" 2>/dev/null || true
if [ "$1" = remove ]; then rm -rf "$H" "$P"; echo "Removed. Your videos were not touched."; exit; fi
mkdir -p "$H" "$Q" "$HOME/Library/LaunchAgents"
curl -fsSL https://raw.githubusercontent.com/alsabbagrayan-collab/shorts-media/main/engine/tools/mac/worker.pl -o "$H/worker.pl"
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
if [ ! -x "$C" ]; then   # no Chrome on this Mac: get Google's own standalone test build, kept in its own folder
  A=$([ "$(uname -m)" = arm64 ] && echo mac-arm64 || echo mac-x64); C="$H/chrome-$A/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"
  if [ ! -x "$C" ]; then echo "Downloading Google's render browser (about 200 MB)..."
    V=$(curl -fsSL https://googlechromelabs.github.io/chrome-for-testing/LATEST_RELEASE_STABLE)
    curl -f# "https://storage.googleapis.com/chrome-for-testing-public/$V/$A/chrome-$A.zip" -o "$H/c.zip"; ditto -xk "$H/c.zip" "$H"; rm "$H/c.zip"; fi; fi
echo "$C" > "$H/browser"
echo "Testing the graphics chip..."; T=$(perl "$H/worker.pl" --selftest) || { echo "$T"; echo "Setup stopped. Send this message to Claude."; exit 1; }; echo "$T"
cat > "$P" <<X
<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>Label</key><string>$L</string><key>ProgramArguments</key><array><string>/usr/bin/perl</string><string>$H/worker.pl</string></array>
<key>WatchPaths</key><array><string>$Q</string></array><key>StartInterval</key><integer>60</integer><key>RunAtLoad</key><true/><key>StandardErrorPath</key><string>$H/error.log</string></dict></plist>
X
launchctl bootstrap "gui/$(id -u)" "$P"; echo "$T" > "$Q/ready.txt"
echo "All set! Shorts now render by themselves on this Mac."
