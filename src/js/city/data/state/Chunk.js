export class Chunk {

  #collisionMap;

  constructor(){
    this.#collisionMap = new Map();
  }

  addEntity(id,config){
    this.#collisionMap.set(id, config);
  }

  getCollisionData({disabledCollisions,id,radius,xPos,yPos}){

    const collisionData = {
      canMove: true,
      hasCollision: false,
      validDirections: []
    };
    this.#collisionMap.forEach((value, key) => {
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

    return collisionData;
  }

  removeFromChunk(id){
    this.#collisionMap.delete(id);
  }
}
