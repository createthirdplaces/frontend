import {
  assertEquals,
  assertObjectHasFields,
  assertResult,
  assertTrue,
  TestRunner,
} from "../../test/lib/Test.js";

import {SearchService} from "../../search/SearchService.js";
import {SearchRepository} from "../../search/SearchRepository.js";

export class SearchTests {

  #searchService;
  
  constructor() {
    this.#searchService = new SearchService(new SearchRepository());
  }

  getName() {
    return "search-tests";
  }
 
  testSearchValidResult_Singular(){

    const results = this.#searchService.search({
      searchText:"component"
    });

    assertTrue(results.length>0, "No results");
    assertTrue(this.#resultUrlHas(results,"tech/placesjs"),"missing result");
  }

  testSearchValidResult_Plural(){

    const results = this.#searchService.search({
      searchText:"components"
    });

    assertTrue(results.length>0, "No results");
    assertTrue(this.#resultUrlHas(results,"tech/placesjs"),"missing result");
  }

  testSearchInOneDirectory(){

    const results = this.#searchService.search({
      searchText:"user",
      directory:"tech/placesjs"
    })

    assertTrue(this.#resultUrlHas(results,"tech/placesjs"),"Missing result");
    assertTrue(this.#resultUrlDoesNotHave(results,"events"),"Incorrect search result");
  }

  testSearchMultipleWords_allPresentInSearchResult(){ 
    const results = this.#searchService.search({
      searchText:"chess third place",
    })   

    assertEquals(results.length,3,"Results:"+JSON.stringify(results));
    assertTrue(this.#resultUrlHas(results,"about.html"),"missing result");
    assertTrue(this.#resultUrlHas(results,"localAdvocacyAndThirdPlaces.html"),"missing result");
    assertTrue(this.#resultUrlHas(results,"decentralizedEventHosting.html"),"missing result");
  }

  testSearch_withMultipleResults(){
    const results = this.#searchService.search({
      searchText:"user"
    })
    assertTrue(this.#resultUrlHas(results,"tech/placesjs"),"Missing result");
    assertTrue(this.#resultUrlHas(results,"events"),"Missing result");
  }

  testSearch_convertsToLowercase(){
    const results = this.#searchService.search({
      searchText:"Crystal"
    })

    assertTrue(results.length >0, "No search results");
  }

  testSearch_title_highRank(){
    const results = this.#searchService.search({
      searchText:"crystal"
    })

    assertTrue(results.length >0, "No search results");
    assertTrue(results[0].url.includes("crystalCityDevelopment.html"),"Title match not ranking first")
  }

  testSearchResults_hasTitle(){
   const results = this.#searchService.search({
      searchText:"events"
    })

    assertTrue(results.length >0, "No search results");
    results.forEach((result)=>{
      assertTrue(result.title?.length >0, `Missing title for url ${result.url}`);
    });
  }

  testSearchResults_validPageRank(){
   const results = this.#searchService.search({
      searchText:"events"
    })

    assertTrue(results.length >0, "No search results");

    let titleMatches = true;
    let lastRank = null;
    results.forEach((result)=>{

      const rank = this.#searchService.getPageRank(result.url);

      if(titleMatches && !result.isTitleMatch){
        lastRank = rank; 
        titleMatches = false;
      }
      else if(lastRank === null || rank <= lastRank){
        lastRank = rank; 
      } else {
        assertTrue(false,`Incorrect rank order for ${result.url}`);
      }
    });
  }

  testSearchPerformance(){

    const numSearches = 10;
    const start = Date.now();

    for(let i=0;i<numSearches;i++){
      const results = this.#searchService.search({
        searchText:"event"
      });

      assertTrue(results.length>0, "No results");
    }   
    const avgTime = (Date.now()-start)/numSearches;
    console.log("Average search time:"+avgTime + " miliseconds");
    assertTrue(avgTime < 100, `Slow search time of ${avgTime} miliseconds`);
  }

  #resultUrlHas(results,str){
    for(let i=0;i<results.length;i++){
      if(results[i].url.includes(str)){
        return true;
      }
    }
    return false;
  }

  #resultUrlDoesNotHave(results,str){
    for(let i=0;i<results.length;i++){
      if(results[i].url.includes(str)){
        return false;
      }
    }
    return true;
  }

}
