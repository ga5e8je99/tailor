
// list
let list=document.querySelectorAll('.nav-link');
let pages=[document.getElementById("home"),
    document.getElementById("shop"),
    document.getElementById("services"),
    document.getElementById("wddings"),
    document.getElementById("contact")
];
let link;
for (let index = 0; index < list.length; index++) {
    list[index].onclick=function setActive() {    
        list.forEach(link=>link.classList.remove('active'));
        this.classList.add("active");
        link=this;
        for (let i = 0; i < pages.length; i++) {
            
            if (link===document.getElementById('homePage')) {
                pages.forEach(pages=>pages.classList.remove('activePage'));
                document.getElementById("home").classList.add("activePage");

                console.log('home');
            }
            else if (link===document.getElementById('shopPage')) {
                pages.forEach(pages=>pages.classList.remove('activePage'));
                document.getElementById("shop").classList.add("activePage");
            }
            else if (link===document.getElementById('weddingsPage')) {
                pages.forEach(pages=>pages.classList.remove('activePage'));
                document.getElementById("wddings").classList.add("activePage");
                console.log('wddings');
            }
            else if (link===document.getElementById('servicesPage')) {
                pages.forEach(pages=>pages.classList.remove('activePage'));
                document.getElementById("services").classList.add("activePage");
                console.log('services');
            }
            else if (link===document.getElementById('contactPage')) {
                pages.forEach(pages=>pages.classList.remove('activePage'));
                document.getElementById("contact").classList.add("activePage");
                console.log('contact');
            }
        }
}
}
/////
document.addEventListener('DOMContentLoaded', function () {
    const checkboxes = document.querySelectorAll('.shop-filter');
    const cards = document.querySelectorAll('.shop-card');

    // Event listener for checkbox changes
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', filterCards);
    });

    function filterCards() {
        const selectedCategories = Array.from(checkboxes)
            .filter(checkbox => checkbox.checked)
            .map(checkbox => checkbox.value);

        cards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');

            if (selectedCategories.length === 0 || selectedCategories.includes(cardCategory)) {
                card.classList.remove('hidden-filter');
            } else {
                card.classList.add('hidden-filter');
            }

        });
    }
});
