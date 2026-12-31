import { DataStore} from "/js/shared/lib/places-js-v0-1-2.js";

const presentationSignals = {
  data: {
    update: {
      id: (data)=>{
        return data?.url;
      },
      message: (data)=>{
        return ""
      },
      name: (data)=>{
        return data?.url;
      },
      url: (data)=>{
        if(data){
          return "/"+data.url;
        }
        return "";
      }
    }
  }
};


export const SEARCH_RESULT_STORE = DataStore.createWithInitialState({
  initialState: {
    data:[]
  },
  storeName: "search-result-store"
})

export const SEARCH_COMPONENT_STORE = DataStore.createWithDataStoreSignals({
  presentationSignals: presentationSignals,
  storeName: "search-component-store",
  storeSignals: [{
    fieldName:"data",
    store: SEARCH_RESULT_STORE,
    selector:(data)=>{
      return data.data;
    }
  }]
})


const statusPresentationSignals =
  {
    update:{
      message:(data)=>{
        if(data.searchStatus.data.length === 0){
          return "No search results";
        }
        return `${data.searchStatus.data.length} results returned`;
      }
    }
  }

const statusStoreSignals =
  [
    {
      fieldName:"searchStatus",
      store: SEARCH_RESULT_STORE
    },
  ]

export const SEARCH_STATUS_STORE = DataStore.createWithDataStoreSignals({
  presentationSignals:statusPresentationSignals,
  storeSignals: statusStoreSignals,
  storeName:"search-status-store"
});

