import {
  assertEquals,
  assertObjectHasFields,
  assertResult,
  assertTrue,
  TestRunner,
} from "../../test/lib/Test.js";

import {dictionaryWords,createIndex} from "../../search/index/CreateIndex.js";


export class CreateIndexTests {
 
  constructor() {
  }

  getName() {
    return "create-index-tests";
  }

  verifyIgnoreDirectory(index,directoryName){
    const keys = Object.keys(index);

    let directoryIgnored = true;
    keys.forEach((key)=>{
      directoryIgnored = directoryIgnored && !key.startsWith(directoryName);
    });
    assertTrue(directoryIgnored, "Index contains directory:"+directoryName);
  }

  verifyTitles(index){
    const keys = Object.keys(index);

    let missingTitle = false;
    
    keys.forEach((key)=>{

      const pageMissingTitle = !(index[key]?.title.length >0);
      missingTitle = missingTitle || pageMissingTitle

      if(pageMissingTitle){
        console.log("Missing title for page:"+key);
      }
    });

    assertTrue(!missingTitle,"Index is missing title");
  }

  verifyPageRank(index){

    const keys = Object.keys(index);
    let missingPageRank = false;
    
    keys.forEach((key)=>{

      const rank = index[key]?.pageRank;
      const missing = Number.isNaN(Number.parseFloat(rank));
      missingPageRank = missing || missingPageRank

      if(missing){
        console.log("Missing rank for page:"+key);
      }
    });

    assertTrue(!missingPageRank,"Index is missing page rank");

    console.log(index);
    const aboutRank = index["about.html"].pageRank;
    const searchRank = index["search/index.html"].pageRank;

    const articleRank = index["articles/b26-0132.html"].pageRank;
    assertTrue(aboutRank > articleRank, `About page has lower rank ${aboutRank}:${articleRank}`);
    assertTrue(searchRank > articleRank, `Search page has lower rank ${searchRank}:${articleRank}`);
  

  }

  verifyNoDuplicateWordsDifferentForms(tokens) {
    const sorted = tokens.toSorted();
   
    let duplicate = false;
    for(let i=0;i<tokens.length-1;i++){

      if(tokens[i].endsWith("s") && !tokens[i].endsWith("ss")){

        const singular = tokens[i].substring(0,tokens[i].length-1);
        if(dictionaryWords.has(singular)){

          console.log(tokens[i]);
          console.log(singular);
          console.log("Plural duplicate");
          duplicate = true;
        } 
      }

      if(tokens[i].endsWith("ing") ){
        const base = tokens[i].substring(0,tokens[i].length-3);
        if(dictionaryWords.has(base)){
          console.log("ing duplicate");
          console.log(tokens[i]);
          console.log(base);
          duplicate = true;
        }
      }
    }

    assertTrue(!duplicate, "Different forms of same word");
  }
  /*
   * Verifies that words have been tokenized correctly. The tokens should
   * represent words in alphabetical order
   */
  verifyTokenizeIndex(index){
    
    const tokens = index["tokens"];

    assertTrue(tokens !== null  && tokens !== undefined,"Tokens not defined");  
    assertTrue(tokens.length>0,"No tokens");

    const keys = Object.keys(index.data);

    for(let i=0;i<keys.length;i++){

      const decoded = [];
      const key = keys[i];
      const words = index.data[key].words.split(",");
   
      for(let j=0;j<words.length;j++){

        const wordToken = parseInt(words[j]);
        assertTrue(wordToken < tokens.length,`Invalid word token ${words[j]}`);
        decoded.push(tokens[wordToken]);
      }
     
      const decodedSet = new Set(decoded);
      
      assertEquals(decodedSet.size,words.length,`
        Duplicate words for ${key}
        Expected: ${decoded.size}
        Actual: ${words.length}
      `);

      const sorted = decoded.toSorted();
      assertEquals(decoded, sorted);
    }
  }

  async testCreateIndex(){
  
    const index = await createIndex(); 
    const indexData = index.data; 
   
    let invalidWord = false;
    let validLinks = 0;
    let wordCount = 0;
   
    const keys = Object.keys(indexData);
    keys.forEach((key)=>{

      const value = indexData[key];
      if(key.endsWith(".html")){
        validLinks++;
      } else {
        console.log("Invalid index link:"+key);
      }
      const wordData = value.words;
      wordCount += wordData.length;
      for(let i=0;i<wordData.length;i++){

        if(wordData[i].length === 0){

          console.error("Empty word:"+wordData[i]);
          invalidWord = true;
        }
      }
    });

    this.verifyIgnoreDirectory(indexData,"partials");
    this.verifyTitles(indexData);
    this.verifyPageRank(indexData);
    this.verifyTokenizeIndex(index);
    this.verifyNoDuplicateWordsDifferentForms(index.tokens);
  
    assertTrue(keys.length>0,"Index is missing data");
    assertEquals(keys.length,validLinks,"Invalid links for index");
    assertTrue(wordCount>0,"No words found");
    assertTrue(!invalidWord,"Invalid word found");

    let indexContents = JSON.stringify(index);
    indexContents = `export const INDEX=${indexContents}`
   
    console.log(indexContents.length);
    console.log(JSON.stringify(index.tokens.toSorted()));
    const blob = new Blob([indexContents], { type: 'text/js' });
    
    const url = URL.createObjectURL(blob); 
    const a = document.createElement('a');
    
    a.href = url;
    a.download = 'Index.js';  
    a.click();
  }
}
