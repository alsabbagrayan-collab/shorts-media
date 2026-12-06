#!/bin/bash
cd "$(dirname "$0")/.." && cat rails/head.js rails/story.js rails/draw.js rails/tail.js > main.js
