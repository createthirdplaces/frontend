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

    const collidedTypes = new Set();
    const insidePolygons = new Set();
    this.#collisionMap.forEach((value, key) => {
      if (key !== id) {

        let ignoreCollision = false;
    
        //Potential collision is with a circle.
        if(value.radius){
          
          const distance = Math.hypot(value.xPos - xPos, value.yPos - yPos);

          if(distance < radius + value.radius){
            collidedTypes.add(value.entityType);
            collisionData.hasCollision = true;
          } 
        } else if(value.points){ 

          //Potential collision is with a polygon 
          let containsData = this.#polygonContains(value.points,radius,xPos,yPos);

          if(!containsData.edgeCollision){
            insidePolygons.add(value.entityType);
          }
          if(containsData.contains){
            collisionData.hasCollision = true;
            if(value.validDirections){
              collisionData.validDirections = value.validDirections;
            }
            collidedTypes.add(value.entityType);
            
          }
        } else {
          console.error("Invalid collision");
        }        
      } 
    });

    disabledCollisions.forEach((value,key)=>{
      if(collidedTypes.has(value) && collidedTypes.has(key) && insidePolygons.has(key)){
        collidedTypes.delete(value);
      }
    });
    disabledCollisions.forEach((value,key)=>{
      collidedTypes.delete(key);
    });

    if(collidedTypes.size > 0) {
      collisionData.canMove = false;
    }

    return collisionData;
  }

  //Return function to check if a polygon contains a point using
  //Jordan curve theorem.
  #polygonContains(points,radius,xPos,yPos) {

    let edgeCollision = false;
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
        const intersectXDist = intersectX - xPos;

        const angle = Math.atan(intersectYDist/intersectXDist);
        const lineDist = intersectXDist*Math.sin(angle); 

        if(Math.abs(lineDist)<=radius){
          edgeCollision = true;
        }

        if (intersectX > xPos) { 
            intersections++;      
        }
      }
    }

    return {
      contains: intersections % 2 === 1,
      edgeCollision: edgeCollision
    }
  }

  removeFromChunk(id){
    this.#collisionMap.delete(id);
  }
}
