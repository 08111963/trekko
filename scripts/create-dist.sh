#!/bin/bash
# Create a clean distribution ZIP file
# Usage: ./scripts/create-dist.sh [output-name]

set -e

OUTPUT_NAME="${1:-viaggi-hidden-gems}"
DIST_DIR="dist-package"
ZIP_FILE="${OUTPUT_NAME}.zip"

echo "Creating distribution package: ${ZIP_FILE}"

# Clean up any previous distribution
rm -rf "$DIST_DIR"
rm -f "$ZIP_FILE"

# Create temporary directory
mkdir -p "$DIST_DIR"

# Copy files, excluding unnecessary items
rsync -av --progress . "$DIST_DIR" \
  --exclude='.git' \
  --exclude='.gitignore' \
  --exclude='node_modules' \
  --exclude='dist' \
  --exclude='dist-package' \
  --exclude='.replit' \
  --exclude='replit.nix' \
  --exclude='.upm' \
  --exclude='.cache' \
  --exclude='.config' \
  --exclude='*.zip' \
  --exclude='.npm' \
  --exclude='attached_assets/stock_images' \
  --exclude='*.log' \
  --exclude='.env*' \
  --exclude='*.bak' \
  --exclude='*.tmp'

# Create ZIP file
cd "$DIST_DIR"
zip -r "../$ZIP_FILE" . -x "*.DS_Store" -x "__MACOSX/*"
cd ..

# Clean up
rm -rf "$DIST_DIR"

# Show result
echo ""
echo "Distribution package created: ${ZIP_FILE}"
ls -lh "$ZIP_FILE"
echo ""
echo "Contents excluded:"
echo "  - .git directory"
echo "  - node_modules"
echo "  - dist (build output)"
echo "  - Replit config files"
echo "  - Environment files"
echo "  - Stock images from attached_assets"
echo ""
echo "To deploy, run: npm install && npm run build"
