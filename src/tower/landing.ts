import {
  BoxGeometry,
  type BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  HemisphereLight,
  IcosahedronGeometry,
  type Material,
  Mesh,
  MeshLambertMaterial,
  PointLight,
  Scene,
} from "three";
import { box, fittingsFor, type Part } from "./fittings";
import { floorScenery, lampPositions, palette, wallHeight } from "./scenery";
import { backdrop, flooring } from "./surfaces";
import type { RoomModel } from "./tower";

export type PartMesh = Mesh<BufferGeometry, MeshLambertMaterial>;
export const NO_GLOW = "#000000";

/** Each landing has its own light and shadow map, including while the lift passes it. */
export class Landing extends Scene {
  private readonly geometries: Record<Part["shape"], BufferGeometry> = {
    box: new BoxGeometry(),
    cylinder: new CylinderGeometry(0.5, 0.5, 1, 20),
    cone: new ConeGeometry(0.5, 1, 3),
    blob: new IcosahedronGeometry(0.5, 1),
  };
  private readonly sun = new DirectionalLight();
  constructor(
    private readonly floor: number,
    height = 0,
  ) {
    super();
    this.position.y = height;
    const colours = palette(floor);
    this.add(new HemisphereLight("#fff9ef", colours.floor, 1.3));
    const sun = this.sun;
    sun.color.set(colours.sun);
    sun.intensity = 1.85;
    sun.position.set(floor === 1 ? -4 : 9, 10, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    Object.assign(sun.shadow.camera, {
      left: -13,
      right: 13,
      top: 13,
      bottom: -13,
      far: 40,
    });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.autoUpdate = false;
    sun.shadow.needsUpdate = true;
    this.add(sun, sun.target);
    for (const x of lampPositions) {
      const lamp = new PointLight(colours.trim, floor === 1 ? 4 : 12, 8);
      lamp.position.set(x, 3.45, -1);
      this.add(lamp);
    }
    this.addParts(floorScenery(floor), 0, 0);
    this.surface(box([16, 0.06, 8], [0, -0.065, 0], "white"), false);
    this.surface(box([16, wallHeight, 0.12], [0, 0, -4], "white"), true);
  }

  private surface(part: Part, rear: boolean) {
    const [mesh] = this.addParts([part], 0, 0);
    if (!mesh) return;
    const texture = rear ? backdrop(this.floor) : flooring(this.floor);
    mesh.material.map = texture;
    if (rear) {
      mesh.material.emissiveMap = texture;
      mesh.material.emissive.setScalar(0.38);
    }
  }

  furnish(room: RoomModel) {
    const { trim, wall, seat } = palette(this.floor);
    const parts = fittingsFor(room, {
      seat,
      metal: this.floor >= 3 ? trim : undefined,
    });
    if (room.fittings === "lift") {
      const front = room.depth / 2 - 0.13;
      for (const side of [-1, 1]) {
        const x = side * (room.width / 2 - 0.08);
        parts.push(box([0.16, room.height - 0.1, 0.18], [x, 0, front], wall));
        if (this.floor > 1)
          parts.push(
            box([0.045, room.height - 0.12, 0.025], [x, 0, front + 0.1], trim, {
              glow: trim,
            }),
          );
      }
      parts.push(
        box([room.width, 0.1, 0.2], [0, room.height - 0.1, front], trim),
      );
    }
    return this.addParts(parts, room.x, room.z);
  }

  refreshShadows() {
    this.sun.shadow.needsUpdate = true;
  }
  override dispose() {
    super.dispose();
    this.sun.shadow.dispose();
    const geometries = new Set(Object.values(this.geometries));
    const materials = new Set<Material>();
    this.traverse((object) => {
      if (object instanceof Mesh) {
        geometries.add(object.geometry as BufferGeometry);
        materials.add(object.material as Material);
      }
    });
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) {
      if (material instanceof MeshLambertMaterial) material.map?.dispose();
      material.dispose();
    }
  }

  /** Builds parts from their data, sharing a material between identical ones. */
  addParts(parts: readonly Part[], x: number, z: number, y = 0): PartMesh[] {
    const materials = new Map<string, MeshLambertMaterial>();
    return parts.map((part) => {
      const look = `${part.colour}|${part.glow ?? ""}|${String(part.opacity)}`;
      let material = materials.get(look);
      if (!material) {
        material = new MeshLambertMaterial({
          color: part.colour,
          emissive: part.glow ?? NO_GLOW,
          transparent: part.opacity !== undefined,
          opacity: part.opacity ?? 1,
        });
        material.userData = { colour: part.colour, glow: part.glow ?? NO_GLOW };
        materials.set(look, material);
      }
      const mesh = new Mesh(this.geometries[part.shape], material);
      mesh.rotation.y = part.yaw ?? 0;
      mesh.scale.set(...part.size);
      mesh.position.set(part.at[0] + x, part.at[1] + y, part.at[2] + z);
      const solid = part.opacity === undefined && part.glow === undefined;
      mesh.castShadow = solid && part.size[1] > 0.03;
      mesh.receiveShadow = part.opacity === undefined;
      this.add(mesh);
      return mesh;
    });
  }
}
