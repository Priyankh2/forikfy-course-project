import * as model from './model';
import { MODEL_CLOSE_SEC } from './config.js';
import recipeView from './views/recipeView.js'
import searchView from './views/searchView.js';
import 'core-js/stable';
import 'regenerator-runtime/runtime';
import resultView from './views/resultView.js';
import paginationView from './views/paginationView.js';
const recipeContainer = document.querySelector('.recipe');
import bookmarkView from './views/bookmarkView.js';
import addRecipeView from './views/addRecipeView.js';
// NEW API URL (instead of the one shown in the video)
// https://forkify-api.jonas.io
// if(module.hot){
//   module.hot.accept();
// }
const controlRecipes = async function(){
  try {
    const id = window.location.hash.slice(1);
    if (!id) return;

    recipeView.randerSpinner();

    resultView.update(model.getSearchResult());
    bookmarkView.update(model.state.bookmarks);  // highlight selected
    await model.loadRecipe(id);
    recipeView.render(model.state.recipe);  // MUST be render()
  } catch(err) {
    recipeView.randerError(`${err} 💥💥💥`);
  }
};

const controlSearchResults=async function(){
  try{
    // console.log('called')
    const query=searchView.getQuery();
    // console.log(query);
    if(!query) return;
    resultView.randerSpinner();
    await model.loadSearchResult(query);
    resultView.render(model.getSearchResult(3));
    paginationView.render(model.state.search);
    // console.log(model.state.search.recipes);
  }catch(err){
    recipeView.randerError(`${err}💥💥💥`);
  }
}
const newFeatures=function(){
  console.log('hellow from new branch');
}
const controlPagination = function(goToPage){
    resultView.render(model.getSearchResult(Number(goToPage)));
    paginationView.render(model.state.search);
}
const controlServings = function(newServings){
  model.updateServings(newServings);
  recipeView.update(model.state.recipe);  // MUST be update()
}
const controlAddBookmark = function () {
  if (!model.state.recipe.bookmarked) {
    model.addBookmark(model.state.recipe);
  }
  else {
    model.deleteBookmark(model.state.recipe.id);
  }
  recipeView.update(model.state.recipe);
  bookmarkView.render(model.state.bookmarks);
};
const controlBookmarks=function(){
  bookmarkView.render(model.state.bookmarks);
}
const controlAddRecipe=async function(newRecipe){
  addRecipeView.randerSpinner();
  await model.uploadRecipe(newRecipe);
  console.log(newRecipe);
  recipeView.render(model.state.recipe);
  bookmarkView.render(model.state.bookmarks);
  window.history.pushState(null,'',`#${model.state.recipe.id}`);
  setTimeout(function(){
    addRecipeView.toggleWindow();
  },MODEL_CLOSE_SEC*1000);
}
// controlSearchResults();
// showRecipe();
const init = function(){
  recipeView.addHandlerRender(controlRecipes);
  searchView.addHandlerSearch(controlSearchResults);
  paginationView.addHandlerClick(controlPagination);
  recipeView.addHandlerUpdateServings(controlServings);
  recipeView.addHandlerAddBookmark(controlAddBookmark);
  bookmarkView.addHandlerRender(controlBookmarks);
  addRecipeView.addHandlerUpload(controlAddRecipe);
}
init();
///////////////////////////////////////
