#!/bin/sh
# Downloads the CC0 3D asset packs used by the studio (not committed). Run from projects/mia3d.
set -e; T=$(mktemp -d); mkdir -p lib3d/kenney
curl -sSL -o $T/k.zip https://codeload.github.com/ichthys2k/brett-und-blatt-kenney/zip/HEAD && unzip -q $T/k.zip -d $T/k
for k in furniture-kit food-kit city-kit-suburban city-kit-commercial city-kit-roads car-kit nature-kit holiday-kit mini-shop building-kit modular-buildings retro-urban-kit survival-kit; do cp -r $T/k/*/kits/$k lib3d/kenney/; done
curl -sSL -o $T/v.zip https://codeload.github.com/J-Ponzo/gltf-medieval-village-megakit/zip/HEAD && unzip -q $T/v.zip -d $T/v && cp -r $T/v/*-HEAD lib3d/quat_village
echo done
