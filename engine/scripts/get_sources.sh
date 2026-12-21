#!/bin/bash
# Fetch every map asset (all public, free). Usage: bash get_sources.sh /path/to/sources
# No plain downloads needed - only git. In Claude cloud sessions, if a clone is refused,
# first call the add_repo tool (access "read") for each repository listed below, then rerun.
set -e
D=${1:?usage: get_sources.sh DIR}; mkdir -p "$D"; cd "$D"
get(){ # repo dir files...
  local repo=$1 dir=$2; shift 2
  [ -d $dir ] || git -c gc.auto=0 -c maintenance.auto=false clone --quiet --depth 1 --filter=blob:none --no-checkout https://github.com/$repo.git $dir
  git -C $dir -c gc.auto=0 -c maintenance.auto=false checkout HEAD -- "$@"; echo "ok $repo"; }
get nvkelso/natural-earth-vector ne geojson/ne_10m_admin_0_countries.geojson geojson/ne_10m_rivers_lake_centerlines.geojson
get nvkelso/natural-earth-raster ner 10m_rasters/SR_HR/SR_HR.tif          # shaded relief, ~230 MB
get vasturiano/three-globe globe example/img/earth-topology.png           # elevation
get mrdoob/three.js three build/three.module.js build/three.core.js \
  examples/textures/planets/earth_day_4096.jpg examples/textures/planets/earth_bump_roughness_clouds_4096.jpg
get lipis/flag-icons flags flags/4x3
# NASA Blue Marble, June 2004, topography + bathymetry, 21600x10800 (public domain) - the deep satellite map
# used from the Russia video on (sat_tex.py --bm). Served by GitHub's LFS host.
[ -f bm/bm_jun.png ] || { mkdir -p bm; curl -sfL -o bm/bm_jun.png https://media.githubusercontent.com/media/j1Lib/v8thread/HEAD/data/world.topo.bathy.200406.3x21600x10800.png; }
echo "95f027dd8b9c897a713cbd6987dff682e8486208e104badaf9470ff50f7749b1  bm/bm_jun.png" | sha256sum -c -
