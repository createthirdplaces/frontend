import { CELL_SIZE, DISPLAY_HEIGHT, DISPLAY_WIDTH } from "/js/city/Config.js";


const DEFAULT_RANDOM_MAX = 5;

class CollisionService {
  
  #config;
  #entityLocRepository;

  constructor(params) {
    this.#config = params.config;
    this.#entityLocRepository = params.entityLocRepository;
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
    return this.#entityLocRepository.getCollisionData({xPos,yPos,id,radius});
  }

  updateCollisionMap({ xPos, yPos, id, entityType }) {
    const radius = this.#config.radius;
    if (!id && id !== 0) {
      throw new Error("Invalid id ${id} for collision map");
    }

    return this.#entityLocRepository.updateCollisionMap({entityType,id,radius,xPos,yPos});
  }

  /**
   * Disable collisions for entities of a type that overlap with another.
   * One example is an array of bridges allowing entities to cross a river.
   * @param entityType The entity type to disable collisions for.
   * @param entities An array of entities representing the area that collision
   * detection should be cancelled for.
   */
  disableCollisionsForEntityType({
    entityType,
    containFunctions,
  }) {

    this.#entityLocRepository.disableCollisionsForEntityType({entityType,containFunctions})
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


export function createCollisionService(params) {
  return new CollisionService(params);
}
