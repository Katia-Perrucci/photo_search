const clientID = CLIENT_ID;
const utm = UTM
const numberOfPhotos = 20;
const baseURL = "https://api.unsplash.com/photos/random";
const photoGrid = document.getElementById("photoGrid");
const searchForm = document.getElementById("searchForm");
const queryInput = document.getElementById("queryInput");
const loader = document.getElementById("loader");

function showLoader() {
    loader.classList.remove("hidden");
}

function hideLoader() {
    loader.classList.add("hidden");
}

const loadData = (url, onSuccess) => {
    fetch(url)
        .then(response => response.json())
        .then(data => {
            if (onSuccess) onSuccess(data);
        })
        .catch(err => {
            hideLoader();
            console.error("Errore nel caricamento:", err);
        })
}

function displayPhotos(photos, append = false){
    if (!append) photoGrid.innerHTML = "";
    photos.forEach(photo => {
        const div = document.createElement("div");
        div.classList = 'ms-2 me-2 mb-5';
        div.innerHTML = `
            <img class="img hover:scale-110 transition-transform my-2" src="${photo.urls.regular}" alt="${photo.alt_description || ''}">
            <div class="mt-5">
                <span class="credits">Photo by <a href="${photo.user.links.html + utm}" class="underline" target="_blank">${photo.user.name}</a><span> on </span><a href="https://unsplash.com${utm}" class="underline" target="_blank">Unsplash</a>
                </span>
            </div>
        `;
        photoGrid.appendChild(div);
    });
}

let isLoading = false;
let currentPage = 1;
let currentQuery = "halloween";

function fetchPhotos(query = currentQuery, append = false) {
    if(isLoading) return;
    isLoading = true;
    showLoader();
    photoGrid.innerHTML= ""
    const url = `${baseURL}?count=${numberOfPhotos}&query=${query}&client_id=${clientID}`;
    fetch(url)
        .then(res => res.json())
        .then(data => {
            const photos = data.results || data;
            displayPhotos(photos, append);
        }).catch(err => console.error("Errore nel caricamento:", err))
        .finally(() => {
            hideLoader();
            isLoading = false;
        });
}

searchForm.addEventListener("submit", e => {
    e.preventDefault();
    currentQuery = queryInput.value.trim() || "halloween";
    currentPage = 1;
    fetchPhotos(currentQuery);
});

let throttleTimeout = null;
window.addEventListener("scroll", () => {
    if(throttleTimeout) return;
    throttleTimeout = setTimeout(() => {
        if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 500 && !isLoading) {
            currentPage++;
            fetchPhotos(currentQuery, true);
        }
        throttleTimeout = null;
    }, 2000);
});

fetchPhotos();