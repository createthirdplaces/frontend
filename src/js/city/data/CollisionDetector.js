import { CELL_SIZE, DISPLAY_HEIGHT, DISPLAY_WIDTH } from "../Config.js";

let coordinateMap = new Map();
let collisionMap = [];
let disabledCollisions = new Map();

let mapWidth = Math.ceil(DISPLAY_WIDTH / CELL_SIZE);
let mapHeight = Math.ceil(DISPLAY_HEIGHT / CELL_SIZE);

let lastCheckTime = Date.now();
let lastSize = 0;
const collisionMapSize = () => {
  if (Date.now() - lastCheckTime < 1000) {
    return lastSize;
  }
  let size = 0;
  for (let x = 0; x * CELL_SIZE < DISPLAY_WIDTH; x++) {
    for (let y = 0; y * CELL_SIZE < DISPLAY_HEIGHT; y++) {
      size += collisionMap[x][y].size;
    }
  }

  lastCheckTime = Date.now();
  console.log(size);
  return size;
};

const initMap = () => {
  for (let x = 0; x < DISPLAY_WIDTH; x += CELL_SIZE) {
    const col = [];
    for (let y = 0; y < DISPLAY_HEIGHT; y += CELL_SIZE) {
      col.push(new Map());
    }
    collisionMap.push(col);
  }
};

initMap();

const DEFAULT_RANDOM_MAX = 5;

class CollisionDetector {
  #config;

  constructor(config) {
    this.#config = config;
  }

  generateEmptyPoint({ height, width, checks }) {
    const radius = this.#config.radius;
    const maxChecks = checks ?? DEFAULT_RANDOM_MAX;
    for (let i = 0; i < maxChecks; i++) {
      const x = Math.floor(Math.random() * width);
      const y = Math.floor(Math.random() * height);

      if (
        !this.getCollisionData({
          radius: radius,
          xPos: x,
          yPos: y,
        }).hasCollision
      )
        return { xPos: x, yPos: y };
    }
  }

  getCollisionData({ xPos, yPos, id }) {
    const radius = this.#config.radius;
    const centerX = Math.floor(xPos / CELL_SIZE);
    const centerY = Math.floor(yPos / CELL_SIZE);

    const startX = Math.max(0, Math.floor(centerX - radius / CELL_SIZE));

    const endX = Math.min(mapWidth, Math.ceil(centerX + radius / CELL_SIZE));

    const startY = Math.max(0, Math.floor(centerY - radius / CELL_SIZE));

    const endY = Math.min(mapHeight, Math.ceil(centerY + radius / CELL_SIZE));

    const collisionData = {
      canMove: true,
      hasCollision: false,
      validDirections: [],
    };
    for (let x = startX; x < endX; x++) {
      for (let y = startY; y < endY; y++) {
        let hasCollision = false;

        collisionMap[x][y].forEach((value, key) => {
          if (key !== id) {
            const distance = Math.hypot(value.xPos - xPos, value.yPos - yPos);

            let ignoreCollision = false;
            if (disabledCollisions.has(value.entityType)) {
              const areas = disabledCollisions.get(value.entityType);
              for (let i = 0; i < areas.length; i++) {
                if (
                  areas[i].containFunction({
                    xPos: value.xPos,
                    yPos: value.yPos,
                  })
                ) {
                  ignoreCollision = true;
                  //console.log(JSON.stringify(areas[i].moveConfig));
                  collisionData.validDirections =
                    areas[i].moveConfig.validDirections;
                }
              }
            }

            if (!ignoreCollision && distance < radius + value.radius) {
              collisionData.hasCollision = true;
              collisionData.canMove = false;
            }
          }
        });
        if (collisionData.hasCollision && !collisionData.canMove) {
          return collisionData;
        }
      }
    }
    return collisionData;
  }

  updateCollisionMap({ xPos, yPos, id, entityType }) {
    const radius = this.#config.radius;
    if (!id && id !== 0) {
      throw new Error("Invalid id ${id} for collision map");
    }
    const centerX = Math.floor(xPos / CELL_SIZE);
    const centerY = Math.floor(yPos / CELL_SIZE);

    if (coordinateMap.has(id)) {
      const oldCenterX = Math.floor(coordinateMap.get(id).xPos / CELL_SIZE);
      const oldCenterY = Math.floor(coordinateMap.get(id).yPos / CELL_SIZE);

      //Delete old positions for collision map.
      const oldStartX = Math.max(
        0,
        Math.floor(oldCenterX - radius / CELL_SIZE),
      );

      const oldEndX = Math.min(
        mapWidth,
        Math.ceil(oldCenterX + radius / CELL_SIZE),
      );

      const oldStartY = Math.max(
        0,
        Math.floor(oldCenterY - radius / CELL_SIZE),
      );

      const oldEndY = Math.max(0, Math.ceil(oldCenterY - radius / CELL_SIZE));

      for (let x = oldStartX; x < oldEndX; x++) {
        for (let y = oldStartY; y < oldEndY; y++) {
          collisionMap[x][y].delete(id);
        }
      }
    }

    coordinateMap.set(id, { entityType: entityType, xPos: xPos, yPos: yPos });

    const startX = Math.max(0, Math.floor(centerX - radius / CELL_SIZE));

    const endX = Math.min(mapWidth, Math.ceil(centerX + radius / CELL_SIZE));

    const startY = Math.max(0, Math.floor(centerY - radius / CELL_SIZE));

    const endY = Math.max(0, Math.ceil(centerY - radius / CELL_SIZE));

    for (let x = startX; x < endX; x++) {
      for (let y = startY; y < endY; y++) {
        collisionMap[x][y].set(id, {
          entityType,
          radius,
          xPos,
          yPos,
        });
      }
    }
  }
}

//Return function to check if a polygon contains a point using
//Jordan curve theorem.
export function polygonContains(points) {
  return ({ xPos, yPos }) => {
    let intersections = 0;
    for (let i = 0; i < points.length; i++) {
      const curPoint = points[i];
      const nextPoint = points[(i + 1) % points.length];

      if (
        (curPoint.yPos < yPos && nextPoint.yPos > yPos) ||
        (curPoint.yPos > yPos && nextPoint.yPos < yPos)
      ) {
        const xSlope =
          (nextPoint.xPos - curPoint.xPos) / (nextPoint.yPos - curPoint.yPos);
        const intersectYDist = yPos - curPoint.yPos;
        const intersectX = curPoint.xPos + intersectYDist * xSlope;

        if (intersectX > xPos) {
          intersections++;
        }
      }
    }

    return intersections % 2 === 1;
  };
}
/**
 * Disable collisions for entities of a type that overlap with another.
 * One example is an array of bridges allowing entities to cross a river.
 * @param entityType The entity type to disable collisions for.
 * @param entities An array of entities representing the area that collision
 * detection should be cancelled for.
 */
export function disableCollisionsForEntityType({
  entityType,
  containFunctions,
}) {
  disabledCollisions.set(entityType, containFunctions);
}

export function createCollisionDetector(config) {
  return new CollisionDetector(config);
}
