import {dictionary} from "./../../dictionary.js";
import {rankPages} from "./PageRank.js";

import {SPECIAL_FORM_MAP} from "./SpecialForms.js";
import {PAGE_LIST} from "./PageList.js";

const IGNORE_LIST = ["js","partials"];
const NAVBAR_LINKS = new Set([
  "about.html",
  "events/decentralizedEventHosting.html",
  "search/index.html",
  "support.html",
  "index.html"
]);

const SKIP_WORDS = new Set([
  "a",
  "aa",
  "about",
  "an",
  "and",
  "also",
  "as",
  "at",
  "are",
  "be",
  "become",
  "but",
  "bring",
  "bringing",
  "brows",
  "browse",
  "browsing",
  "by",
  "can",
  "clos",
  "close",
  "closed",
  "closes",
  "closing",
  "could",
  "do",
  "for",
  "from",
  "get",
  "good",
  "great",
  "go",
  "ha",
  "had",
  "has",
  "have",
  "how",

  "i",
  "if",
  "in",
  "into",
  "is",
  "it",
  "large",
  "less",

  "many",
  "me",
  "more",
  "my",
  "not",
  "of",
  "on",
  "other",
  "or",
  "people",
  "see",
  "some",
  "should",
  "take",
  "that",
  "the",
  "these",
  "their",
  "them",
  "then",
  "there",
  "they",
  "thing",
  "this",
  "to",

  "us",
  "using",
  "up",

  "very",
  "wa",
  "was",
  "we",
  "were",
  "what",
  "where",
  "when",
  "which",
  "who",
  "will",
  "with",
  "would"
]);

let freqCount = new Map();

const SKIP_SELECTOR = ".skip-search";
export const dictionaryWords = new Set(Object.keys(dictionary));

const getWordsFromFile = (text) =>{

  const parser = new DOMParser();
  const doc = parser.parseFromString(text,"text/html");

  const body = doc.querySelector("body");
  const skipSections = body.querySelectorAll(SKIP_SELECTOR)
  skipSections.forEach((section)=>{
    section.innerHTML="";
  });
  
  const linkData = new Set();
  const links = doc.querySelectorAll("a");
  links.forEach((link)=>{
    let href = link.href;
    if(href.startsWith("http://")){
      href = href.split("http://")[1];
    }
    if(href.startsWith("https://")){
      href = href.split("https://")[1];
    }
    if(href.startsWith("localhost:8080/")){
      href = href.split("localhost:8080/")[1];
    }
    linkData.add(href);
  });

  const pageContent = body.textContent;

  const title = doc.title

  //Convert word list to set and back to remove
  //duplicates and invalid words.
  const lines = pageContent.split("\n");

  let wordList = [];
  for(let i=0;i<lines.length;i++){
    wordList=wordList.concat(lines[i].split(" "));
  }

  for(let i=0;i<wordList.length;i++){

    const prevWord = wordList[i];  
    //Remove text from invalid words. 
    if(wordList[i].includes(".") && !wordList[i].endsWith(".")){
      wordList[i]= "";
    }

    if(wordList[i].includes("/") ||
       wordList[i].includes(":") ||
       wordList[i].includes("(") ||
       wordList[i].includes(")") ||
       wordList[i].includes("#") ||
       wordList[i].includes("-") ||
       wordList[i].includes("=") ||
       wordList[i].includes("@") ||
       wordList[i].includes("_")
    ){
      wordList[i]=""; 
    }
    wordList[i] = wordList[i].replace(/[^a-z]/gi, '').toLowerCase();  
  }

  return {
    links:linkData,
    wordList:wordList,
    title:title
  }
}

const parseFile = (data,tokenList, tokenMap)=>{

  const {wordList,title} = data;
  wordList.sort();

  const wordTokens = [];
  const wordTokenSet = new Set(); 

  for(let i=0;i<wordList.length;i++){
    let wordToAdd = wordList[i];
 
    if(!SKIP_WORDS.has(wordToAdd) && wordToAdd.length>0 && Number.isNaN(parseInt(wordToAdd))){

      if(!freqCount.has(wordToAdd)){
        freqCount.set(wordToAdd,1);
      } else {
        freqCount.set(wordToAdd,freqCount.get(wordToAdd)+1);
      }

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

const computePageRank = ({pageSet,pageData}) => {

  const linkData = {};

  pageData.forEach((item)=>{

    linkData[item.page] = new Set(NAVBAR_LINKS);
  
    item.wordData.links.forEach((link)=>{
      if(pageSet.has(link)){
        linkData[item.page].add(link);
      }
    });

    linkData[item.page] = Array.from(linkData[item.page]);
  });

  const rankData = rankPages(linkData);

  Object.keys(rankData).forEach((key)=>{
    rankData[key] = rankData[key]*1000;
  });
  return rankData;
}

const removeOtherForms = (pageData)=>{
 
  const wordSet = new Set();
  for(let i=0;i<pageData.length;i++){
   
    const words = pageData[i].wordData.wordList;
    for(let j=0;j<words.length;j++){
      wordSet.add(words[j]);
    }
  }

  for(let i=0;i<pageData.length;i++){
    
    const words = pageData[i].wordData.wordList;
    for(let j=0;j<words.length;j++){

      if(words[j] in SPECIAL_FORM_MAP){
        words[j] = SPECIAL_FORM_MAP[words[j]]
      }
      else if(words[j].endsWith("ings")){
        const singular = words[j].substring(0,words[j].length-4);
        if(dictionaryWords.has(singular)){
          words[j]=singular;
        }
      }

      else if(words[j].endsWith("s") && !words[j].endsWith("ss")){
        const singular = words[j].substring(0,words[j].length-1);
        if(dictionaryWords.has(singular)){
          words[j]=singular;
        }
      }
      else if(words[j].endsWith("ing")){

        const base = words[j].substring(0,words[j].length-3);
        if(dictionaryWords.has(base)){
          words[j]=base;
        }
      }
    }
  }
  
}

export async function createIndex(){

  const tokenList = [];
  const tokenMap = new Map();

  const indexData = {};

  const pageData = [];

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
        
        const wordData = getWordsFromFile(text);

        pageData.push({
          wordData:wordData,
          page:page
        })
      }
      catch(error){
        console.error(error.message);
      }
    }
  }

  const rankData = computePageRank({
    pageData:pageData,
    pageSet:new Set(PAGE_LIST)
  });

  removeOtherForms(pageData);

  for(let i=0;i<pageData.length;i++){

    const wordData =  parseFile(pageData[i].wordData,tokenList,tokenMap);
     
    const page = pageData[i].page;
    if(wordData.words.length > 0){
      wordData.pageRank = rankData[page];
      indexData[page] = wordData; 
    }
  }

  freqCount.forEach((value,key)=>{
    if(value>1000){
      console.log("Common word "+key+":"+value);
    }
  });

  
  delete indexData.links;

  return {
    "data":indexData,
    "tokens":tokenList
  }

}

createIndex();
