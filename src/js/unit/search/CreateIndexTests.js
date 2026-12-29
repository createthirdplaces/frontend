import {
  assertEquals,
  assertObjectHasFields,
  assertResult,
  assertTrue,
  TestRunner,
} from "../../test/lib/Test.js";

import {createIndex} from "../../search/CreateIndex.js";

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

    this.verifyTokenizeIndex(index);

    assertTrue(keys.length>0,"Index is missing data");
    assertEquals(keys.length,validLinks,"Invalid links for index");
    assertTrue(wordCount>0,"No words found");
    assertTrue(!invalidWord,"Invalid word found");

    let indexContents = JSON.stringify(index);
    indexContents = `export const INDEX=${indexContents}`
   
    console.log(JSON.stringify(index.tokens));

    console.log(indexContents.length);
    const blob = new Blob([JSON.stringify(indexContents)], { type: 'text/js' });
    
    const url = URL.createObjectURL(blob); 
    const a = document.createElement('a');
    
    a.href = url;
    a.download = 'Index.js';  
    a.click();
  }
}
