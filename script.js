// ======================================================
// CAFE FINDER - COMPLETE JAVASCRIPT
// ======================================================

// ======================================================
// GLOBAL VARIABLES
// ======================================================

let map;
let userMarker;
let cafeMarkers = [];
let allCafes = [];

let currentLatitude = null;
let currentLongitude = null;

let AdvancedMarkerElement;


// ======================================================
// GOOGLE MAP INITIALIZATION
// ======================================================

async function initMap() {

    const defaultLocation = {
        lat: 12.9716,
        lng: 77.5946
    };

    try {

        const { Map } =
            await google.maps.importLibrary("maps");

        const markerLibrary =
            await google.maps.importLibrary("marker");

        AdvancedMarkerElement =
            markerLibrary.AdvancedMarkerElement;

        map = new Map(
            document.getElementById("map"),
            {
                center: defaultLocation,
                zoom: 13,

                // Required for Advanced Markers
                mapId: "DEMO_MAP_ID"
            }
        );

        console.log("Google Map initialized successfully.");

    } catch (error) {

        console.error(
            "Google Maps initialization error:",
            error
        );
    }
}


// Make initMap available to Google's callback
window.initMap = initMap;


// ======================================================
// LOCATION BUTTON
// ======================================================

const locationBtn =
    document.getElementById("locationBtn");


locationBtn.addEventListener(
    "click",
    () => {

        if (!navigator.geolocation) {

            alert(
                "Geolocation is not supported by your browser."
            );

            return;
        }


        locationBtn.textContent =
            "📍 Finding your location...";


        navigator.geolocation.getCurrentPosition(

            async (position) => {

                currentLatitude =
                    position.coords.latitude;

                currentLongitude =
                    position.coords.longitude;


                console.log(
                    "Latitude:",
                    currentLatitude
                );

                console.log(
                    "Longitude:",
                    currentLongitude
                );


                locationBtn.textContent =
                    "📍 Location Found!";


                // --------------------------------------
                // MOVE MAP TO USER
                // --------------------------------------

                if (map) {

                    const userLocation = {
                        lat: currentLatitude,
                        lng: currentLongitude
                    };


                    map.setCenter(
                        userLocation
                    );

                    map.setZoom(14);


                    // Remove old user marker
                    if (userMarker) {
                        userMarker.map = null;
                    }


                    try {

                        userMarker =
                            new AdvancedMarkerElement({

                                map: map,

                                position:
                                    userLocation,

                                title:
                                    "Your Location"
                            });

                    } catch (error) {

                        console.error(
                            "User marker error:",
                            error
                        );
                    }
                }


                // --------------------------------------
                // FIND CAFÉS
                // --------------------------------------

                await findNearbyCafes(
                    currentLatitude,
                    currentLongitude
                );

            },


            (error) => {

                console.log(error);


                locationBtn.textContent =
                    "📍 Find Cafés Near Me";


                alert(
                    "We couldn't access your location. Please allow location access."
                );
            }
        );
    }
);


// ======================================================
// FIND NEARBY CAFÉS
// ======================================================

async function findNearbyCafes(
    latitude,
    longitude
) {

    try {

        const { Place } =
            await google.maps.importLibrary(
                "places"
            );


        const location =
            new google.maps.LatLng(
                latitude,
                longitude
            );


        const request = {

            fields: [

                "displayName",

                "formattedAddress",

                "location",

                "rating",

                "userRatingCount",

                "regularOpeningHours",

                "photos"

            ],


            locationRestriction: {

                center: location,

                radius: 5000

            },


            includedPrimaryTypes: [
                "cafe"
            ],


            maxResultCount: 20
        };


        const { places } =
            await Place.searchNearby(
                request
            );


        console.log(
            "Cafés found:",
            places
        );


        // Save all cafés
        allCafes =
            places || [];


        // Display all cafés
        displayCafes(
            allCafes
        );

    }


    catch (error) {

        console.error(
            "Cafe search error:",
            error
        );


        alert(
            "There was a problem finding cafés. Check the Console for details."
        );
    }
}


// ======================================================
// FIND OPEN CAFÉS
// ======================================================

async function findOpenCafes() {

    if (
        currentLatitude === null ||
        currentLongitude === null
    ) {

        alert(
            "Please click 'Find Cafés Near Me' first."
        );

        return;
    }


    try {

        const { Place } =
            await google.maps.importLibrary(
                "places"
            );


        const location = {
            lat: currentLatitude,
            lng: currentLongitude
        };


        // SearchByText supports isOpenNow.
        // SearchNearby does NOT support isOpenNow.

        const request = {

            textQuery:
                "cafes near me",

            includedType:
                "cafe",

            useStrictTypeFiltering:
                true,

            fields: [

                "displayName",

                "formattedAddress",

                "location",

                "rating",

                "userRatingCount",

                "regularOpeningHours",

                "photos"

            ],

            locationBias: {

                center: location,

                radius: 5000

            },

            isOpenNow: true,

            maxResultCount: 20
        };


        const { places } =
            await Place.searchByText(
                request
            );


        console.log(
            "Open cafés found:",
            places
        );


        displayCafes(
            places || [],
            true
        );

    }


    catch (error) {

        console.error(
            "Open café search error:",
            error
        );


        alert(
            "Could not load the Open Now cafés. Check the Console for details."
        );
    }
}
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth radius in km

    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
}

// ======================================================
// DISPLAY CAFÉS
// ======================================================

function displayCafes(
    places,
    forceOpenStatus = false
) {

    const cafeResults =
        document.getElementById(
            "cafeResults"
        );


    cafeResults.innerHTML = "";


    // --------------------------------------
    // REMOVE OLD MARKERS
    // --------------------------------------

    cafeMarkers.forEach(
        (marker) => {

            marker.map = null;

        }
    );


    cafeMarkers = [];


    // --------------------------------------
    // NO RESULTS
    // --------------------------------------

    if (
        !places ||
        places.length === 0
    ) {

        cafeResults.innerHTML = `

            <div class="cafe-card">

                <div class="cafe-info">

                    <h3>
                        No cafés found 😢
                    </h3>

                    <p class="address">
                        Try another filter or location.
                    </p>

                </div>

            </div>

        `;

        return;
    }


    // --------------------------------------
    // CREATE CAFÉ CARDS
    // --------------------------------------

    places.forEach(
        (place) => {


            // ----------------------------------
            // BASIC INFORMATION
            // ----------------------------------

            const name =
                place.displayName ||
                "Café";


            const address =
                place.formattedAddress ||
                "Address unavailable";


            const rating =
                typeof place.rating === "number"

                    ? `⭐ ${place.rating.toFixed(1)}`

                    : "⭐ No rating";


            const reviews =
                place.userRatingCount

                    ? `(${place.userRatingCount} reviews)`

                    : "(No reviews)";


            // ----------------------------------
            // OPEN STATUS
            // ----------------------------------

            let openStatus =
                "🕐 Hours available";


            if (forceOpenStatus) {

                openStatus =
                    "🟢 Open Now";

            }


            // ----------------------------------
            // PHOTO
            // ----------------------------------

            let photoHTML = `

                <div class="cafe-image">
                    ☕
                </div>

            `;


            try {

                if (

                    place.photos &&

                    place.photos.length > 0 &&

                    typeof place.photos[0].getURI ===
                    "function"

                ) {

                    const photoURL =
                        place.photos[0].getURI({

                            maxWidth: 600,

                            maxHeight: 400

                        });


                    photoHTML = `

                        <img

                            class="cafe-photo"

                            src="${photoURL}"

                            alt="${name}"

                        >

                    `;
                }

            }


            catch (error) {

                console.log(
                    "Photo unavailable:",
                    error
                );
            }


            // ----------------------------------
            // CREATE CARD
            // ----------------------------------

            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "cafe-card";
                let distanceText = "";

if (
    currentLatitude !== null &&
    currentLongitude !== null &&
    place.location
) {
    const distance = calculateDistance(
        currentLatitude,
        currentLongitude,
        place.location.lat(),
        place.location.lng()
    );

    if (distance < 1) {
        distanceText = `📍 ${(distance * 1000).toFixed(0)} m away`;
    } else {
        distanceText = `📍 ${distance.toFixed(2)} km away`;
    }
}


            card.innerHTML = `

                ${photoHTML}

                <div class="cafe-info">

                    <h3>
                        ${name}
                    </h3>


                    <p class="address">

                        📍 ${address}

                    </p>
                    <div class="distance">${distanceText}</div>
                    <button class="directions-btn">🗺️ Get Directions</button>


                    <div class="cafe-details">

                        <span>
                            ${rating}
                        </span>


                        <span>
                            ${reviews}
                        </span>

                    </div>


                    <p class="open-status">

                        ${openStatus}

                    </p>

                </div>

            `;
           const directionsBtn = card.querySelector(".directions-btn");

directionsBtn.addEventListener("click", (event) => {
    event.stopPropagation();

    if (!place.location) {
        alert("Location not available for this café.");
        return;
    }

    const lat = place.location.lat();
    const lng = place.location.lng();

    const directionsUrl =
        `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

    window.open(directionsUrl, "_blank");
});


            cafeResults.appendChild(
                card
            );


            // ----------------------------------
            // MAP MARKER
            // ----------------------------------

            if (

                place.location &&

                map &&

                AdvancedMarkerElement

            ) {

                try {

                    const marker =
                        new AdvancedMarkerElement({

                            map: map,

                            position:
                                place.location,

                            title:
                                name,

                            gmpClickable:
                                true

                        });


                    cafeMarkers.push(
                        marker
                    );


                    // ------------------------------
                    // CLICK CAFÉ CARD
                    // ------------------------------

                    card.addEventListener(
                        "click",
                        () => {

                            map.panTo(
                                place.location
                            );

                            map.setZoom(16);

                        }
                    );


                    // ------------------------------
                    // CLICK MAP MARKER
                    // ------------------------------

                    marker.addEventListener(
                        "gmp-click",
                        () => {

                            map.panTo(
                                place.location
                            );

                            map.setZoom(16);

                        }
                    );


                }

                catch (error) {

                    console.error(
                        "Marker creation error:",
                        error
                    );

                }

            }

        }
    );
}


// ======================================================
// FILTER BUTTONS
// ======================================================

const filterButtons =
    document.querySelectorAll(
        ".filter-btn"
    );


filterButtons.forEach(
    (button) => {

        button.addEventListener(
            "click",
            async () => {


                // ----------------------------------
                // ACTIVE BUTTON
                // ----------------------------------

                filterButtons.forEach(
                    (btn) => {

                        btn.classList.remove(
                            "active"
                        );

                    }
                );


                button.classList.add(
                    "active"
                );


                const filter =
                    button.textContent.trim();


                console.log(
                    "Selected filter:",
                    filter
                );


                // ----------------------------------
                // ALL
                // ----------------------------------

                if (
                    filter === "All"
                ) {

                    displayCafes(
                        allCafes
                    );

                    return;
                }


                // ----------------------------------
                // 4+ RATING
                // ----------------------------------

                if (
                    filter.includes("4+")
                ) {

                    const filteredCafes =
                        allCafes.filter(
                            (cafe) => {

                                return (

                                    typeof cafe.rating ===
                                    "number"

                                    &&

                                    cafe.rating >= 4

                                );

                            }
                        );


                    console.log(
                        "4+ cafés:",
                        filteredCafes
                    );


                    displayCafes(
                        filteredCafes
                    );


                    return;
                }


                // ----------------------------------
                // OPEN NOW
                // ----------------------------------

                if (
                    filter.includes(
                        "Open Now"
                    )
                ) {

                    await findOpenCafes();

                    return;
                }

            }
        );
    }
);


// ======================================================
// SEARCH
// ======================================================

const searchBtn =
    document.getElementById("searchBtn");

const searchInput =
    document.getElementById("searchInput");


searchBtn.addEventListener(
    "click",
    async () => {

        const searchText =
            searchInput.value.trim();


        // --------------------------------------
        // EMPTY SEARCH
        // --------------------------------------

        if (searchText === "") {

            alert(
                "Please enter a café name or location."
            );

            return;
        }


        // --------------------------------------
        // CHECK LOCATION
        // --------------------------------------

        if (
            currentLatitude === null ||
            currentLongitude === null
        ) {

            alert(
                "Please click 'Find Cafés Near Me' first so we know your location."
            );

            return;
        }


        try {

            searchBtn.textContent =
                "🔎 Searching...";


            // ----------------------------------
            // LOAD PLACES LIBRARY
            // ----------------------------------

            const { Place } =
                await google.maps.importLibrary(
                    "places"
                );


            // ----------------------------------
            // SEARCH REQUEST
            // ----------------------------------

            const request = {

                textQuery:
                    searchText,

                fields: [

                    "displayName",

                    "formattedAddress",

                    "location",

                    "rating",

                    "userRatingCount",

                    "regularOpeningHours",

                    "photos"

                ],

                locationBias: {

                    center: {

                        lat:
                            currentLatitude,

                        lng:
                            currentLongitude

                    },

                    radius: 10000

                },

                maxResultCount: 20
            };


            // ----------------------------------
            // SEARCH GOOGLE PLACES
            // ----------------------------------

            const { places } =
                await Place.searchByText(
                    request
                );


            console.log(
                "Search results:",
                places
            );


            // ----------------------------------
            // SHOW RESULTS
            // ----------------------------------

            displayCafes(
                places || []
            );


            // ----------------------------------
            // UPDATE STORED RESULTS
            // ----------------------------------

            allCafes =
                places || [];


            // ----------------------------------
            // MOVE MAP TO FIRST RESULT
            // ----------------------------------

            if (
                places &&
                places.length > 0 &&
                places[0].location
            ) {

                map.panTo(
                    places[0].location
                );

                map.setZoom(14);

            }


        }

        catch (error) {

            console.error(
                "Search error:",
                error
            );


            alert(
                "Something went wrong while searching. Check the Console for details."
            );

        }

        finally {

            searchBtn.textContent =
                "🔍 Search";

        }

    }
);


// ======================================================
// ENTER KEY SEARCH
// ======================================================

searchInput.addEventListener(
    "keypress",
    (event) => {

        if (
            event.key === "Enter"
        ) {

            searchBtn.click();

        }

    }
);


// ======================================================
// ENTER KEY SEARCH
// ======================================================

searchInput.addEventListener(
    "keypress",
    (event) => {

        if (
            event.key === "Enter"
        ) {

            searchBtn.click();

        }

    }
);