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

	testEntityOnBridge_noRiverCollision(){

		console.log("Test");
		const riverPoints = [
			{
				xPos:10,
				yPos:10
			},
			{
				xPos:500,
				yPos:10
			},
			{
				xPos:500,
				yPos:500,
			},
			{
				xPos:10,
				yPos:500
			}

		]
		this.#chunk.addEntity(1,{
			points:riverPoints,
			xPos:255,
			yPos:255,
			entityType:"water"
		})

		const bridgePoints = [
			{
				xPos:10,
				yPos:240
			},
			{
				xPos: 500,
				yPos: 240
			},
			{
				xPos: 500,
				yPos:260
			},
			{
				xPos:10,
				yPos:260
			}
		]

		this.#chunk.addEntity(2,{
			points:bridgePoints,
			xPos: 250,
			yPos: 250,
			entityType:"bridge"
		});

		const disabled = new Map();
		disabled.set("bridge",["water"]);

		const collisionData = this.#chunk.getCollisionData({
			disabledCollisions:disabled,
			id:3,
			radius:5,
			xPos:248,
			yPos:248
		})

		assertTrue(collisionData.canMove,"Can move not true");
		assertTrue(collisionData.hasCollision,"No collision");

	}

}
