import {INDEX} from "./index/Index.js"

const PLURALS = new Set([
  "components",
  "events"
]);

export class SearchRepository {

  getPageRank(url){
    return INDEX.data[url].pageRank;
  }

  search(params){

    const directory = params.directory;

    const searchWords = new Set();
    const split = params.searchText.split(" ");
    for(let i=0;i<split.length;i++){
      split[i]=split[i].toLowerCase();
      if(PLURALS.has(split[i])){
        searchWords.add(split[i].substring(0,split[i].length-1));
      }
      else {
        searchWords.add(split[i]);
      }
    }

    const results = [];
    const titleMatches = [];

    const pageData = INDEX.data;

    const searchTokens = new Set();
    const indexTokens = INDEX.tokens;

    for(let i=0;i<indexTokens.length;i++){
      if(searchWords.has(indexTokens[i])){
        searchTokens.add(""+i);
      }
    }
   
    //Word is not defined in index.
    if(searchTokens.size !== searchWords.size){
      return [];
    }
 
    Object.keys(pageData).forEach((page)=>{
      
      const words = pageData[page].words.split(",");
 
      let skipPage = false;

      if(directory && !page.startsWith(directory)){
        skipPage = true;
      }

      const requiredWords = new Set(searchTokens);

      if(!skipPage){
        let matches = 0;

        const titleWords = new Set(pageData[page].title.toLowerCase().split(" "));

        //console.log(pageData[page]);
        let titleMatch = true;
        searchWords.forEach((word)=>{
          if(!titleWords.has(word)){
            titleMatch = false;
          }
        });
       
        if(titleMatch){
          titleMatches.push({
            id: page,
            isTitleMatch:true,
            rank: pageData[page].pageRank,
            title:pageData[page].title,
            url:page
          });
        }else{
          for(let i=0;i<words.length;i++){
            if(searchTokens.has(words[i])){
              matches++;
              requiredWords.delete(words[i]);
            }
          }

          if(matches > 0 && requiredWords.size === 0){
            results.push({
              id: page,
              rank: pageData[page].pageRank,
              title:pageData[page].title,
              url:page
            });
          }
        }
      }
    });

    titleMatches.sort((a,b)=>{
      if(a.pageRank > b.pageRank){
        return -1;
      } 
      if(a.pageRank < b.pageRank){
        return 1;
      }
      return 0;
    });

    results.sort((a,b)=>{
      if(a.rank > b.rank){
        return -1;
      } 
      if(a.rank < b.rank){
        return 1;
      }
      return 0;
    });

    return titleMatches.concat(results);
  }
}
