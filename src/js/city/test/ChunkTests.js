import {assertEquals, assertResult, assertTrue, createMock, observeCalls, TestRunner} from '/test/lib/TestRunner.js'

import {Chunk} from '/data/state/Chunk.js'

export class ChunkTests {

  #testUpdater;

	#chunk;
  constructor() {
      
	}

  beforeEach() {
		this.#chunk = new Chunk();
  }

  getName(){
    return "chunk-tests";

  }

  testTwoCircularEntities_sameLocationMove_hasCollision() {    
		this.#chunk.addEntity(1,{
			radius:5,
			xPos:20,
			yPos:20	
		})

		this.#chunk.addEntity(2,{
			radius:5,
			xPos:30,
			yPos:30	
		})

		const collisionData = this.#chunk.getCollisionData({
			disabledCollisions:new Map(),
			id:2,
			radius:5,
			xPos:20,
			yPos:20
		});

		assertTrue(!collisionData.canMove);
		assertTrue(collisionData.hasCollision);
  }

}
