import {
  assertEquals,
  assertObjectHasFields,
  assertResult,
  assertTrue,
  TestRunner,
} from "../../test/lib/Test.js";

import {rankPages} from "/js/search/index/PageRank.js";

//Test case from https://en.wikipedia.org/wiki/PageRank#/media/File:PageRanks-Example.svg
const pages = {
  A:[],
  B:["C"],
  C:["B"],
  D:["A","B"],
  E:["B","D","F"],
  F:["B","E"],
  N1:["B","E"],
  N2:["B","E"],
  N3:["B","E"],
  N4:["E"],
  N5:["E"],
};

const expectedOrder = [
  "N5",
  "A",
  "D",
  "E",
  "C",
  "B"
];

export class PageRankTests {

  constructor() {
  }

  getName() {
    return "page-rank-tests";
  }
 
  testSearchValidResult_Singular(){

    const expectedPages = Object.keys(expectedOrder);
    const rank = rankPages(pages);

    console.log(rank);
    const rankResults = Object.keys(rank);

    assertEquals(
      11,
      rankResults.length,
      `Wrong number of pages ranked.   
      Expected:11 Actual:${rankResults.length}` 
    );

    for(let i=1;i<expectedOrder.length;i++){

      const lower = expectedOrder[i-1];
      const higher = expectedOrder[i];

      assertTrue(rank[higher]>rank[lower],
        `Invalid rank order for ${lower} and ${higher}`);
    }

    assertEquals(rank["D"],rank["F"]);

    const n1Rank = rank["N1"];
    assertEquals(n1Rank,rank["N2"]);
    assertEquals(n1Rank,rank["N3"]);
    assertEquals(n1Rank,rank["N4"]);
    assertEquals(n1Rank,rank["N5"]);
  }
}
