var inputValue=document.getElementById('input');
var itemsContent=document.getElementById('itemsContent');
inputValue.onfocus=function(){
    itemsContent.classList.add('show');
}
inputValue.onblur=function(){
    itemsContent.classList.remove('show');
    
}

document.addEventListener('DOMContentLoaded', function () {
    // const searchInput = document.getElementById('searchInput');
    const items = document.querySelectorAll('#itemsContent li');

    // Listen to the search input on keyup or input
    inputValue.addEventListener('input', function () {
        const searchText = inputValue.value.toUpperCase();

        items.forEach(item => {
            const itemText = item.querySelector('div').textContent.toUpperCase();

            if (itemText.includes(searchText)) {
                item.classList.remove('listHidden');
            } else {
                item.classList.add('listHidden');
            }
        });
    });
});
