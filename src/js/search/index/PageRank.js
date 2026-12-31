/**
 * Logic for ranking pages based on Google PageRank https://en.wikipedia.org/wiki/PageRank
 */

const DAMPING_FACTOR = 0.85;
const ITERATIONS = 100;

/**
 * Generates a ranking of pages
 * Pages: An object with page names as keys an array of outgoing links as
 * values.
 **/
export function rankPages(pages){

  const pageNames = Object.keys(pages);
 
  let links = 0;
  let emptyRanks = {};
  let incomingLinks = {};
  let ranks = {};

  pageNames.forEach((page)=>{
    emptyRanks[page]=0;
    incomingLinks[page]=[];
    ranks[page] = 1/pageNames.length;
    links += pages[page].length;
  });

  pageNames.forEach((page)=>{
    const outgoingLinks = pages[page];
    outgoingLinks.forEach((outgoingLink)=>{
      incomingLinks[outgoingLink].push(page);
    });
  });
 
  for(let i=0;i<ITERATIONS;i++){

    const updated = structuredClone(emptyRanks);
    
    pageNames.forEach((page)=>{
     
      let updatedRank = (1-DAMPING_FACTOR)/links; 

      let sum = 0;
      const incomingPageLinks = incomingLinks[page];
      incomingPageLinks.forEach((incomingLink)=>{
        sum += ranks[incomingLink]/pages[incomingLink].length;
      }); 

      updatedRank += DAMPING_FACTOR*sum;
      updated[page]=updatedRank;
    }); 
    ranks = updated;
  }

  return ranks;
}
