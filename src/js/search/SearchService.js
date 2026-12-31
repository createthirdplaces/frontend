export class SearchService{
  
  #searchRepository;

  constructor(searchRepository){
    this.#searchRepository = searchRepository;
  }

  getPageRank(url){
    return this.#searchRepository.getPageRank(url);
  }

  search(params){
    return this.#searchRepository.search(params);
  }
}
