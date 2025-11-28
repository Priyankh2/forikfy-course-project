    import {async} from 'regenerator-runtime/runtime';
    import { API_URL, resultPerPage,KEY } from './config';
    import { AJAX} from './helper';    
    export const state={
        recipe:{},
        search:{
            query:'',
            recipes:[],
            page:1,
            resultPerPage:resultPerPage,
        },
        bookmarks:[],
        // bookmarked:false
    }
    const createRecipeData=function(data){
        const {recipe} = data.data;
            return {
            id:recipe.id,
            title:recipe.title,
            publisher:recipe.publisher,
            sourceUrl:recipe.source_url,
            image:recipe.image_url,
            servings:recipe.servings || 1,
            cookingTime:recipe.cooking_time,
            ingredients:recipe.ingredients,
            ...(recipe.key && {key:recipe.key}),
            }
    }
    export const loadRecipe = async function(id){
        try{
            const data = await AJAX(`${API_URL}${id}?key=${KEY}`);
            state.recipe=createRecipeData(data);
            if(state.bookmarks.some(bookmark=>bookmark.id === id)){
                state.recipe.bookmarked=true;
            }
            else{
                state.recipe.bookmarked=false;
            }
            // console.log(state.recipe)
            // console.log(state.recipe.ingredients)
        }catch(err){
            console.log(`${err}💥💥💥`);
            throw err;
        }
    }

    export const loadSearchResult=async function(query){
        try{
            state.search.query=query;
            // console.log(state.search.query);
            const data=await AJAX(`${API_URL}?search=${query}&key=${KEY}`);
            // console.log(data);
            state.search.recipes=data.data.recipes.map(res=>{
            return {
            id:res.id,
            title:res.title,
            publisher:res.publisher,
            image:res.image_url,
            }
            });
            state.search.page=1;
            // console.log(state.search.recipes);
        }catch(err){
            console.error(err);
            throw err;
        }
    }

    export const getSearchResult=function(page=state.search.page){
        state.search.page=page;
        const start=(page-1)*10;
        const end=page*10;
        return state.search.recipes.slice(start,end);
    }

    export const updateServings = function(newServings){
        state.recipe.ingredients.forEach(ing => {
            ing.quantity = (ing.quantity * newServings)/state.recipe.servings;
        });
        console.log(newServings);
        state.recipe.servings=newServings;
    }
    const presistBookmarks=function(){
    localStorage.setItem('bookmarks',JSON.stringify(state.bookmarks))
    }
    export const addBookmark=function(recipe){
        state.bookmarks.push(recipe);
        if(recipe.id === state.recipe.id) state.recipe.bookmarked = true;
        presistBookmarks();
        console.log(state.bookmarks);
    }
    export const deleteBookmark=function(id){
        const index=state.bookmarks.findIndex(el => el.id === id);
        state.bookmarks.splice(index,1);
        if(id === state.recipe.id) state.recipe.bookmarked=false;   
        presistBookmarks();
    }
    export const uploadRecipe = async function(newRecipe){
        // console.log(newRecipe);
        const ingredients = Object.entries(newRecipe).filter(entry=>entry[0].startsWith('ingredient')&&entry[1]!=='').map(ing=>{ 
            const ingArr=ing[1].replaceAll(' ','').split(',');
            if(ingArr.length !== 3){
                throw new Error('Wront input format');
            }
            const [quantity,unit,description]=ingArr
            return{quantity:quantity ? +quantity:null,unit,description};
        });
        // console.log(ingredients);
        const recipe={
            title:newRecipe.title,
            source_url:newRecipe.sourceUrl,
            image_url:newRecipe.image,
            publisher:newRecipe.publisher,
            cooking_time: +newRecipe.cookingTime,
            servings: +newRecipe.servings,
            ingredients,
        }
        console.log(recipe);
        const data=await AJAX(`${API_URL}?key=${KEY}`,recipe);
        state.recipe=createRecipeData(data);
        addBookmark(state.recipe);
        console.log(data);
        console.log(data);
    }
    const init=function(){
        const storage = localStorage.getItem('bookmarks');
        if(storage) state.bookmarks=JSON.parse(storage);
    }
    init();
