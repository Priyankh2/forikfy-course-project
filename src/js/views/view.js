import icons from 'url:../../img/icons.svg';
class View{
    _data;
    _parentElement;
    _errorMessage='An error occurred! Please try again later.';

        render(data,render=true){
            if(!data || (Array.isArray(data) && data.length===0)){
                this.randerError();
            }
            this._data=data;
            const html=this._generateMarkup();
            if(!render) return html;
            this._clear();
            this._parentElement.insertAdjacentHTML('afterbegin',html);
        }
        update(data){
           console.log('update called')
            this._data=data;
            const newHtml=this._generateMarkup();
            const newDOM=document.createRange().createContextualFragment(newHtml);
            const newElements=Array.from(newDOM.querySelectorAll('*'));
            const currentElements=Array.from(this._parentElement.querySelectorAll('*'));

            newElements.forEach((newEl,i)=>{
                const curEl = currentElements[i];
                if(!curEl) return;
                // console.log(curEl,newEl.isEqualNode(curEl));
                if(!newEl.isEqualNode(curEl) && newEl.firstChild?.nodeValue.trim() !== ''){
                  curEl.textContent=newEl.textContent;
                }
                if(!newEl.isEqualNode(curEl)){
                  Array.from(newEl.attributes).forEach(attr=>{
                    curEl.setAttribute(attr.name,attr.value);
                  })
                }
            });
        }
        randerSpinner(){
        const html=`
            <div class="spinner">
                <svg>
                    <use href="${icons}#icon-loader"></use>
                </svg>
            </div>`
            this._clear();
            this._parentElement.insertAdjacentHTML('afterbegin',html);
        }
        randerError(message=this._errorMessage){
          const html=`
              <div class="error">
                <div>
                  <svg>
                    <use href="${icons}#icon-alert-triangle"></use>
                  </svg>
                </div>
                <p>${message}</p>
              </div>`;
          this._clear();
          this._parentElement.insertAdjacentHTML('afterbegin',html);
        }
        _clear(){
            this._parentElement.innerHTML='';
        }
        
}
export default View;