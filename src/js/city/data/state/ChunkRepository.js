import { CELL_SIZE, DISPLAY_HEIGHT, DISPLAY_WIDTH } from "/js/city/Config.js";

//Partition the map into chunks. Each chunk shouold reperesent a distinct
//region.

class ChunkRepository {

  #coordinateMap;
  #collisionMap;

  #disabledCollisions;

  #lastCheckTime;
  #lastSize;

  #numChunksX;
  #numChunksY;

  constructor(){

    this.#collisionMap = [];
    this.#coordinateMap = new Map();
  
    this.#disabledCollisions = new Map();

    this.#lastCheckTime = Date.now();
    this.#lastSize = 0;

    this.#numChunksX = Math.ceil(DISPLAY_WIDTH / CELL_SIZE);
    this.#numChunksY = Math.ceil(DISPLAY_WIDTH / CELL_SIZE);
  }

  getCollisionMapSize(){
    if (Date.now() - this.#lastCheckTime < 1000) {
      return this.#lastSize;
    }
    let size = 0;
    for (let x = 0; x * CELL_SIZE < DISPLAY_WIDTH; x++) {
      for (let y = 0; y * CELL_SIZE < DISPLAY_HEIGHT; y++) {
        size += collisionMap[x][y].size;
      }
    }

    this.#lastCheckTime = Date.now();
    console.log(size);
    return size;
  };


  //Create chunks. The chunks should not overlap.
  createChunks(){

    for (let x = 0; x < DISPLAY_WIDTH; x += CELL_SIZE) {
      const col = [];
      for (let y = 0; y < DISPLAY_HEIGHT; y += CELL_SIZE) {
        col.push(new Map());
      }
      this.#collisionMap.push(col);
    }
  }

  getCollisionData({ id, radius, xPos, yPos}) {

    const centerX = Math.floor(xPos / CELL_SIZE);
    
    const centerY = Math.floor(yPos / CELL_SIZE);

    const startX = Math.max(0, Math.floor(centerX - radius / CELL_SIZE));

    const endX = Math.min(this.#numChunksX, Math.ceil(centerX + radius / CELL_SIZE));

    const startY = Math.max(0, Math.floor(centerY - radius / CELL_SIZE));

    const endY = Math.min(this.#numChunksY, Math.ceil(centerY + radius / CELL_SIZE));

    const collisionData = {
      canMove: true,
      hasCollision: false,
      validDirections: [],
    };
    for (let x = startX; x < endX; x++) {
      for (let y = startY; y < endY; y++) {
        let hasCollision = false;

        this.#collisionMap[x][y].forEach((value, key) => {
          if (key !== id) {
            const distance = Math.hypot(value.xPos - xPos, value.yPos - yPos);

            let ignoreCollision = false;
            if (this.#disabledCollisions.has(value.entityType)) {
              const areas = this.#disabledCollisions.get(value.entityType);
              for (let i = 0; i < areas.length; i++) {
                if (
                  areas[i].containFunction({
                    xPos: value.xPos,
                    yPos: value.yPos,
                  })
                ) {
                  ignoreCollision = true;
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


  updateCollisionMap({ entityType, id, radius, xPos, yPos}) {

    const centerX = Math.floor(xPos / CELL_SIZE);
    const centerY = Math.floor(yPos / CELL_SIZE);

    if (this.#coordinateMap.has(id)) {
      const oldCenterX = Math.floor(this.#coordinateMap.get(id).xPos / CELL_SIZE);
      const oldCenterY = Math.floor(this.#coordinateMap.get(id).yPos / CELL_SIZE);

      //Delete old positions for collision map.
      const oldStartX = Math.max(
        0,
        Math.floor(oldCenterX - radius / CELL_SIZE),
      );

      const oldEndX = Math.min(
        this.#numChunksX,
        Math.ceil(oldCenterX + radius / CELL_SIZE),
      );

      const oldStartY = Math.max(
        0,
        Math.floor(oldCenterY - radius / CELL_SIZE),
      );

      const oldEndY = Math.min(
        this.#numChunksY, 
        Math.ceil(oldCenterY - radius / CELL_SIZE));

      for (let x = oldStartX; x < oldEndX; x++) {
        for (let y = oldStartY; y < oldEndY; y++) {
          this.#collisionMap[x][y].delete(id);
        }
      }
    }

    this.#coordinateMap.set(id, { entityType: entityType, xPos: xPos, yPos: yPos });

    const startX = Math.max(0, Math.floor(centerX - radius / CELL_SIZE));

    const endX = Math.min(this.#numChunksX, Math.ceil(centerX + radius / CELL_SIZE));

    const startY = Math.max(0, Math.floor(centerY - radius / CELL_SIZE));

    const endY = Math.min(this.#numChunksY, Math.ceil(centerY - radius / CELL_SIZE));

    for (let x = startX; x < endX; x++) {
      for (let y = startY; y < endY; y++) {
        this.#collisionMap[x][y].set(id, {
          entityType,
          radius,
          xPos,
          yPos,
        });
      }
    }
  }

  disableCollisionsForEntityType({containFunctions,entityType}){
    this.#disabledCollisions.set(entityType,containFunctions);
  }
}

export const CHUNK_REPOSITORY = new ChunkRepository();

