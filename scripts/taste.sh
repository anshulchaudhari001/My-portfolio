#!/bin/sh
set -eu
revision=033b4aa63209158a6a8dd90c8a20bc2e782efbca
dest=.agents/skills/design-taste-frontend
if [ -f "$dest/REVISION" ] && [ "$(cat "$dest/REVISION")" = "$revision" ]; then exit 0; fi
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git init -q "$tmp"
git -C "$tmp" fetch --depth=1 https://github.com/Leonxlnx/taste-skill.git "$revision"
git -C "$tmp" checkout -q --detach "$revision"
mkdir -p .agents/skills
mkdir "$dest"
cp -R "$tmp/skills/taste-skill/." "$dest/"
cp "$tmp/LICENSE" "$dest/"
echo "$revision" > "$dest/REVISION"
