# 3D models (3D view, photo look)

Scanned stones, roots, logs and twigs from [Poly Haven](https://polyhaven.com/models), released under **CC0** (public domain).
Slimmed for phones here: fewer triangles, quantized, base colour texture 512px WebP, normal map 256px, other maps removed.

| file | Poly Haven asset | used for |
|---|---|---|
| ph_rock_07.glb | rock_07 | st_seiryu, st_river |
| ph_rock_09.glb | rock_09 | st_slate |
| ph_stone_01.glb | stone_01 | st_ohko, st_lava |
| ph_namaqualand_boulder_05.glb | namaqualand_boulder_05 | st_mountain, st_white |
| ph_rock_moss_set_01.glb | rock_moss_set_01 | bio_rock_pile, bio_cobble |
| ph_single_root.glb | single_root | dw_root |
| ph_dead_tree_trunk_02.glb | dead_tree_trunk_02 | dw_log |
| ph_dead_tree_trunk.glb | dead_tree_trunk | dw_branch |
| ph_dry_branches_medium_01.glb | dry_branches_medium_01 | bio_twigs |

Loaded by `app/features/view3d.js` (`MODELS3D`) with the vendored three.js GLTFLoader (`app/vendor/GLTFLoader.min.js`, MIT).

## Fish on trial (only shown with `?fish3d=kit`)

`fish_*.glb`: fish models from [Nachat's Aquarium](https://cda-social.github.io/aquarium/models-gallery.html), released under **CC0 1.0** (models and textures; [licence](https://cda-social.github.io/aquarium/kit/fish/LICENSE.txt)).
Repacked for phones here: a fine and a light body in one file, quantized, picture 1024px WebP, snout rounded. The way they swim is our own.
