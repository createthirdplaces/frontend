import { CELL_SIZE, DISPLAY_HEIGHT, DISPLAY_WIDTH } from "/js/city/Config.js";

import {Chunk} from "./Chunk.js";
//Partition the map into chunks. Each chunk shouold reperesent a distinct
//region.

class ChunkRepository {

  #coordinateMap;
  #chunkMap;

  #disabledCollisions;

  #lastCheckTime;
  #lastSize;

  #numChunksX;
  #numChunksY;

  constructor(){

    this.#chunkMap = [];
    this.#coordinateMap = new Map();
  
    this.#disabledCollisions = new Map();

    this.#lastCheckTime = Date.now();
    this.#lastSize = 0;

    this.#numChunksX = Math.ceil(DISPLAY_WIDTH / CELL_SIZE);
    this.#numChunksY = Math.ceil(DISPLAY_WIDTH / CELL_SIZE);

    this.#createChunks();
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

  getCollisionData({ id, radius, xPos, yPos}) {

    const {
			startX,
			endX,
			startY,
			endY
		} = this.#getBoundingBoxLocs({
						xPos,
						yPos,
						radius	
					});


    const collisionData = {
      canMove: true,
      hasCollision: false,
      validDirections: [],
      repelVector:{
        repelForceX:0,
        repelForceY:0,
        isEnabled: false
      }
    };
    for (let x = startX; x < endX; x++) {
      for (let y = startY; y < endY; y++) {
        let hasCollision = false;

        const chunkCollisionData = this.#chunkMap[x][y].getCollisionData({
          disabledCollisions:this.#disabledCollisions,
          id:id,
          radius: radius,
          xPos:xPos,
          yPos:yPos
        })

        collisionData.canMove = chunkCollisionData.canMove;
        collisionData.hasCollision = chunkCollisionData.hasCollision;
        collisionData.validDirections = chunkCollisionData.validDirections;

        const repelVector = chunkCollisionData.repelVector;
        if(repelVector){
          collisionData.repelVector.repelForceX+=repelVector.repelForceX;
          collisionData.repelVector.repelForceY+=repelVector.repelForceY;
          collisionData.repelVector.isEnabled = true;
        }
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
        Math.ceil(oldCenterY + radius / CELL_SIZE));

      for (let x = oldStartX; x < oldEndX; x++) {
        for (let y = oldStartY; y < oldEndY; y++) {
          this.#chunkMap[x][y].removeFromChunk(id);
        }
      }
    }

    this.#coordinateMap.set(id, { entityType: entityType, xPos: xPos, yPos: yPos });

    const startX = Math.max(0, Math.floor(centerX - radius / CELL_SIZE));

    const endX = Math.min(this.#numChunksX, Math.ceil(centerX + radius / CELL_SIZE));

    const startY = Math.max(0, Math.floor(centerY - radius / CELL_SIZE));

    const endY = Math.min(this.#numChunksY, Math.ceil(centerY + radius / CELL_SIZE));

    for (let x = startX; x < endX; x++) {
      for (let y = startY; y < endY; y++) {
        
        this.#chunkMap[x][y].addEntity(id, {
          entityType,
          radius,
          xPos,
          yPos,
        });
      }
    }
  }
 
  updateCollisionMapForPolygon({id,entityType,points,validDirections}){
   
    //Get bounding box.
    let xBoundA = points[0].xPos;
    let xBoundB = points[0].xPos;

    let yBoundA = points[0].yPos;
    let yBoundB = points[0].yPos;

    for(let i=1; i< points.length;i++){
      
      if(points[i].xPos < xBoundA){
        xBoundA = points[i].xPos;
      }

      if(points[i].yPos < yBoundA){
        yBoundA = points[i].yPos;
      }

      if(points[i].xPos > xBoundB){
        xBoundB = points[i].xPos;
      }

      if(points[i].yPos > yBoundB){
        yBoundB = points[i].yPos;
      }
    }

    let startX = Math.max(0,Math.floor(xBoundA/CELL_SIZE));
    let startY = Math.max(0,Math.floor(yBoundA/CELL_SIZE));
    let endX = Math.min(Math.ceil(xBoundB/CELL_SIZE),this.#numChunksX);
    let endY = Math.min(Math.ceil(yBoundB/CELL_SIZE), this.#numChunksY);

    for(let x=startX; x<endX; x++){
      for(let y=startY; y<endY; y++){
        this.#chunkMap[x][y].addEntity(id,{
          entityType:entityType,
          points: points,
          validDirections: validDirections
        });
      }
    }
  }

  disableCollisionsForEntityType({disablingType,typeToDisable}){
    this.#disabledCollisions.set(disablingType,typeToDisable);
  }

	//Create chunks. The chunks should not overlap.
  #createChunks(){

    for (let x = 0; x < DISPLAY_WIDTH; x += CELL_SIZE) {
      const col = [];
      for (let y = 0; y < DISPLAY_HEIGHT; y += CELL_SIZE) {
        col.push(new Chunk());
      }
      this.#chunkMap.push(col);
    }
  }

	#getBoundingBoxLocs({xPos,yPos,radius}){

		const centerX = Math.floor(xPos / CELL_SIZE); 
    const centerY = Math.floor(yPos / CELL_SIZE);

		 const startX = Math.max(0, Math.floor(centerX - radius / CELL_SIZE));

    const endX = Math.min(this.#numChunksX, Math.ceil(centerX + radius / CELL_SIZE));

    const startY = Math.max(0, Math.floor(centerY - radius / CELL_SIZE));

    const endY = Math.min(this.#numChunksY, Math.ceil(centerY + radius / CELL_SIZE));
	
	 	
		return {startX,endX,startY,endY};
	}
  
}

export const CHUNK_REPOSITORY = new ChunkRepository();

