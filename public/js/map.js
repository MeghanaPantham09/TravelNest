var map = L.map('map').setView([17.3850, 78.4867], 13);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(map);

// Geocoding using Nominatim
fetch(`https://nominatim.openstreetmap.org/search?q=${mapListing.location}&format=json`)
    .then(res => res.json())
    .then(data => {
        if(data.length > 0) {
            const lat = data[0].lat;
            const lon = data[0].lon;
            map.setView([lat, lon], 13);
            L.marker([lat, lon]).addTo(map)
                .bindPopup(`<b>${mapListing.title}</b><br>${mapListing.location}`)
                .openPopup();
        } else {
            console.log("Location not found!");
        }
    })
    .catch(err => {
        console.log("Geocoding error:", err);
    });