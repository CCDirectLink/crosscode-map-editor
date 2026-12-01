import { Globals } from '../globals';

export class Collision {
    public static findGroundLevel(x: number, y: number, z: number) {
        const map = Globals.map;
        const highest = this.findHighestLevel(z);

        for (let level = highest; level >= 0; level--) {
            const adjustedY = y - map.levels[level].height;
            const tile = this.getCollisionTileAt(x, adjustedY, level);
            const tileInfo = collisionTileInfo[tile] ?? collisionTileInfo[0];
            const collisionType = this.getCollisionTypeAt(x, adjustedY, tileInfo);

            const realCollisionType = collisionType === CollisionType.MaybeHole 
                ? (level <= map.masterLevel ? CollisionType.Ground : CollisionType.Hole)
                : collisionType;

            switch (realCollisionType) {
                case CollisionType.Hole:
                    continue;
                case CollisionType.Ground:
                    return level;
                case CollisionType.Block:
                    return level + 1;
            }
        }

        return -1;
    }

    public static findHeightAboveGround(x: number, y: number, z: number): number {
        const levels = Globals.map.levels;

        const level = this.findGroundLevel(x, y, z);
        if (level < 0) {
            return 32 + levels[levels.length - 1].height - levels[0].height;
        }

        if (level >= levels.length) {
            return 0;
        }

        const height = levels[level].height;
        if (height > z) {
            return 0;
        }

        return z - height;
    }

    private static findHighestLevel(z: number) {
        const levels = Globals.map.levels;
        for (let i = levels.length - 1; i >= 0; i--) {
            if (levels[i].height <= z) {
                return i;
            }
        }
        return -1;
    }

    private static getCollisionTileAt(x: number, y: number, level: number) {
        if (x < 0 || y < 0) {
            return 0;
        }
        
        const layer = Globals.map.layers.find(l => l.details.level === level && l.details.type === 'Collision');
        if (!layer) {
            return 0;
        }

        const phaserLayer = layer.getPhaserLayer();
        if (!phaserLayer) {
            return 0;
        }

        const tileX = Math.floor(x / 16);
        const tileY = Math.floor(y / 16);
        
        if (tileX >= phaserLayer.tilemap.width || tileY >= phaserLayer.tilemap.height) {
            return 0;
        }

        return phaserLayer.getTileAt(tileX, tileY)?.index ?? 0;
    }

    private static isCenter(x: number, y: number) {
        return (x & 16) === 8 && (y & 16) === 8;
    }

    // Uses the Pythagorean theorem to check whether the point is closer to the upper corner or the lower corner
    private static isUpper(x: number, y: number, isFromTopLeft: boolean) {
        const innerX = x % 16;
        const innerY = y % 16;

        const upperX = isFromTopLeft ? 16 : 0;
        const upperY = 0;
        const upperDistance = (innerX - upperX) ** 2 + (innerY - upperY) ** 2;
        
        const lowerX = isFromTopLeft ? 0 : 16;
        const lowerY = 16;
        const lowerDistance = (innerX - lowerX) ** 2 + (innerY - lowerY) ** 2;
        
        return upperDistance < lowerDistance;
    }

    private static getCollisionTypeAt(x: number, y: number, info: CollisionTileInfo) {
        if (this.isCenter(x, y)) {
            return Math.max(info.lower, info.upper) as CollisionType;
        }

        return this.isUpper(x, y, info.isFromTopLeft)
            ? info.upper
            : info.lower;
    }
}

enum CollisionType {
    Hole,
    MaybeHole,
    Ground,
    Block,
}

interface CollisionTileInfo {
    isFromTopLeft: boolean;
    upper: CollisionType;
    lower: CollisionType;
}

const collisionTileInfo: Record<number, CollisionTileInfo> = {
    // Square tiles
    0: {
        isFromTopLeft: true,
        upper: CollisionType.MaybeHole,
        lower: CollisionType.MaybeHole,
    },
    1: {
        isFromTopLeft: true,
        upper: CollisionType.Hole,
        lower: CollisionType.Hole,
    },
    2: {
        isFromTopLeft: true,
        upper: CollisionType.Block,
        lower: CollisionType.Block,
    },
    3: {
        isFromTopLeft: true,
        upper: CollisionType.Ground,
        lower: CollisionType.Ground,
    },
    // Blue + Transparent tiles
    4: {
        isFromTopLeft: true,
        upper: CollisionType.MaybeHole,
        lower: CollisionType.Hole,
    },
    5: {
        isFromTopLeft: false,
        upper: CollisionType.Hole,
        lower: CollisionType.MaybeHole,
    },
    6: {
        isFromTopLeft: true,
        upper: CollisionType.Hole,
        lower: CollisionType.MaybeHole,
    },
    7: {
        isFromTopLeft: false,
        upper: CollisionType.MaybeHole,
        lower: CollisionType.Hole,
    },
    // Red + Transparent tiles
    8: {
        isFromTopLeft: true,
        upper: CollisionType.MaybeHole,
        lower: CollisionType.Block,
    },
    9: {
        isFromTopLeft: false,
        upper: CollisionType.Block,
        lower: CollisionType.MaybeHole,
    },
    10: {
        isFromTopLeft: true,
        upper: CollisionType.Block,
        lower: CollisionType.MaybeHole,
    },
    11: {
        isFromTopLeft: false,
        upper: CollisionType.MaybeHole,
        lower: CollisionType.Block,
    },
    // Green + Transparent tiles
    12: {
        isFromTopLeft: true,
        upper: CollisionType.MaybeHole,
        lower: CollisionType.Ground,
    },
    13: {
        isFromTopLeft: false,
        upper: CollisionType.Ground,
        lower: CollisionType.MaybeHole,
    },
    14: {
        isFromTopLeft: true,
        upper: CollisionType.Ground,
        lower: CollisionType.MaybeHole,
    },
    15: {
        isFromTopLeft: false,
        upper: CollisionType.MaybeHole,
        lower: CollisionType.Ground,
    },
    // Green + Blue
    16: {
        isFromTopLeft: true,
        upper: CollisionType.Ground,
        lower: CollisionType.Hole,
    },
    17: {
        isFromTopLeft: false,
        upper: CollisionType.Hole,
        lower: CollisionType.Ground,
    },
    18: {
        isFromTopLeft: true,
        upper: CollisionType.Hole,
        lower: CollisionType.Ground,
    },
    19: {
        isFromTopLeft: false,
        upper: CollisionType.Ground,
        lower: CollisionType.Hole,
    },
    // Green + Red
    20: {
        isFromTopLeft: true,
        upper: CollisionType.Ground,
        lower: CollisionType.Block,
    },
    21: {
        isFromTopLeft: false,
        upper: CollisionType.Block,
        lower: CollisionType.Ground,
    },
    22: {
        isFromTopLeft: true,
        upper: CollisionType.Block,
        lower: CollisionType.Ground,
    },
    23: {
        isFromTopLeft: false,
        upper: CollisionType.Ground,
        lower: CollisionType.Block,
    },
    // Blue + Red
    24: {
        isFromTopLeft: true,
        upper: CollisionType.Hole,
        lower: CollisionType.Block,
    },
    25: {
        isFromTopLeft: false,
        upper: CollisionType.Block,
        lower: CollisionType.Hole,
    },
    26: {
        isFromTopLeft: true,
        upper: CollisionType.Block,
        lower: CollisionType.Hole,
    },
    27: {
        isFromTopLeft: false,
        upper: CollisionType.Hole,
        lower: CollisionType.Block,
    },
};