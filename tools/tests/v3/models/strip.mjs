// keep only base colour + normal map; drop occlusion/roughness/metal maps and vertex colours
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { prune, textureCompress } from '@gltf-transform/functions';
import sharp from 'sharp';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const f of process.argv.slice(2)) {
  const doc = await io.read(f);
  for (const m of doc.getRoot().listMaterials()) { m.setOcclusionTexture(null); m.setMetallicRoughnessTexture(null); m.setMetallicFactor(0); m.setRoughnessFactor(1); }
  for (const me of doc.getRoot().listMeshes()) for (const p of me.listPrimitives()) { const c = p.getAttribute('COLOR_0'); if (c) p.setAttribute('COLOR_0', null); }
  await doc.transform(prune());
  await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /normalTexture/, resize: [256, 256] }));
  await io.write(f.replace('.glb', '.s.glb'), doc);
}
