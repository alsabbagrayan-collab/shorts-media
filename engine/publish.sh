#!/bin/bash
# Host a finished video for posting WITHOUT growing the main branch.
#   ./publish.sh up final.mp4 slug  -> replaces everything on branch "media" with this one file, prints the raw link
#   ./publish.sh down               -> empties branch "media" once every post is live (old videos drop out of the repo)
set -e; R=alsabbagrayan-collab/shorts-media; T=$(mktemp -d)
if [ "$1" = up ]; then cp "$2" "$T/$3.mp4"; else echo "empty: videos are removed after posting" > "$T/README.md"; fi
cd "$T"; git init -q -b media; git add .; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q -m "media"
git push -q -f "https://github.com/$R" media
if [ "$1" = up ]; then echo "https://raw.githubusercontent.com/$R/$(git rev-parse HEAD)/$3.mp4"; else echo "media branch emptied"; fi
