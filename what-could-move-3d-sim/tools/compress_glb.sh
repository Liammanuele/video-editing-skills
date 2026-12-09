#!/bin/bash
# bash compress_glb.sh <in.glb> [<in2.glb> ...]  -> <in>.glb replaced by a meshopt-compressed copy (usually 2-5x smaller)
# The engine decodes meshopt (MeshoptDecoder) and turns quantized attributes back to float32 on load (models.js floatify).
# Needs Node: the first run downloads @gltf-transform/cli through npx.
set -e
for f in "$@"; do
  npx -y @gltf-transform/cli@4.2.1 meshopt "$f" "${f%.glb}.mo.glb" >/dev/null && mv "${f%.glb}.mo.glb" "$f" && echo "$f $(du -h "$f" | cut -f1)"
done
