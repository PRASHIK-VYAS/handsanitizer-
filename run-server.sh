#!/bin/bash
# Run the Automatic Hand Sanitizer website (not the inventory project)
cd "$(dirname "$0")"
echo "Serving: $(pwd)"
echo "Open in browser: http://localhost:5500"
echo "Press Ctrl+C to stop"
python3 -m http.server 5500
