import {PAGE_LIST} from "./PageList.js";

const IGNORE_LIST = ["js","partials"];
const SKIP_WORDS = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "are",
  "by",
  "or",
  "the"
]);

const parseFile = (text,tokenList, tokenMap)=>{
  const parser = new DOMParser();

  const doc = parser.parseFromString(text,"text/html");

  const pageContent = doc.querySelector("body").textContent;

  const title = doc.title

  //Convert word list to set and back to remove
  //duplicates and invalid words.
  const lines = pageContent.split("\n");

  let wordList = [];
  for(let i=0;i<lines.length;i++){
    wordList=wordList.concat(lines[i].split(" "));
  }

  for(let i=0;i<wordList.length;i++){
    wordList[i] = wordList[i].replace(/[^0-9a-z]/gi, '').toLowerCase();
  }
  wordList.sort();

  const wordTokens = [];
  const wordTokenSet = new Set(); 

  for(let i=0;i<wordList.length;i++){
    let wordToAdd = wordList[i];

    if(!SKIP_WORDS.has(wordToAdd) && wordToAdd.length>0 && Number.isNaN(parseInt(wordToAdd))){

      let token;
      if(!tokenMap.has(wordToAdd)){
        tokenList.push(wordToAdd);
        token = tokenList.length - 1;

        wordTokens.push(token);
        tokenMap.set(wordToAdd,token);

      } else {
        token = tokenMap.get(wordToAdd);

        if(!wordTokenSet.has(token)){
          wordTokens.push(token);  
        }
      }
      
      wordTokenSet.add(token);
    }
  }


  return {
    words: wordTokens.join(","),
    title: title
  }
}

export async function createIndex(){

  const tokenList = [];
  const tokenMap = new Map();

  const indexData = {};
  for(let i=0;i<PAGE_LIST.length;i++){
    const page = PAGE_LIST[i];

    let ignorePage = false;
    for(let j=0;j<IGNORE_LIST.length;j++){
      if(page.startsWith(IGNORE_LIST[j])){
        ignorePage = true;
        break;
      }
    }

    if(!ignorePage){
      const url = `http://localhost:8080/${page}`
      try {
        const response = await fetch(url);

        if(!response.ok){
          throw Error(`Response status: ${response.status}`);
        }

        const text = await response.text();
        const wordData = parseFile(text,tokenList,tokenMap);

        if(wordData.words.length > 0){ 
          indexData[page]=wordData;
        }

      } catch(error){
        console.error(error.message);
      }
    }
  }

  return {
    "data":indexData,
    "tokens":tokenList
  }

}

createIndex();
