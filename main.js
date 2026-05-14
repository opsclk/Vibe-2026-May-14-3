const searchButton = document.getElementById('search-button');
const addressInput = document.getElementById('address-input');
const resultsTable = document.getElementById('results-table').getElementsByTagName('tbody')[0];
const loading = document.getElementById('loading');
const error = document.getElementById('error'); // Also used for info messages

let propertyData = [];

// Fetch the data from the JSON file
fetch('hdb-resale-prices.json')
    .then(response => response.json())
    .then(data => {
        propertyData = data;
    })
    .catch(err => {
        console.error('Error fetching data:', err);
        error.textContent = 'Could not load property data.';
        error.classList.remove('hidden');
    });

searchButton.addEventListener('click', () => {
    const searchPostalCode = parseInt(addressInput.value.trim(), 10);

    if (isNaN(searchPostalCode) || addressInput.value.trim().length !== 6) {
        error.textContent = 'Please enter a valid 6-digit postal code.';
        error.classList.remove('hidden');
        resultsTable.innerHTML = '';
        return;
    }

    loading.classList.remove('hidden');
    error.classList.add('hidden');
    resultsTable.innerHTML = '';

    // Simulate API call and filtering
    setTimeout(() => {
        loading.classList.add('hidden');
        
        const lowerBound = searchPostalCode - 5;
        const upperBound = searchPostalCode + 5;

        // Primary search: within the postal code range
        const primaryResults = propertyData
            .filter(item => {
                const itemPostalCode = parseInt(item.postal_code, 10);
                return itemPostalCode >= lowerBound && itemPostalCode <= upperBound;
            })
            .sort((a, b) => new Date(b.month) - new Date(a.month))
            .slice(0, 20);

        if (primaryResults.length > 0) {
            renderResults(primaryResults);
        } else {
            // Fallback logic: find the 10 nearest results
            error.textContent = 'No results found in the ±5 postal code range. Showing the 10 nearest results.';
            error.classList.remove('hidden');

            const nearestResults = propertyData
                .map(item => ({
                    ...item,
                    diff: Math.abs(parseInt(item.postal_code, 10) - searchPostalCode)
                }))
                .sort((a, b) => a.diff - b.diff)
                .slice(0, 10);
            
            renderResults(nearestResults);
        }
    }, 1000);
});

function renderResults(data) {
    resultsTable.innerHTML = ''; 

    if (data.length === 0) {
        return;
    }

    data.forEach(item => {
        const row = resultsTable.insertRow();
        const pricePerSqft = (item.resale_price / (item.floor_area_sqm * 10.764)).toFixed(2);
        const address = `${item.block}, ${item.street_name}`;

        row.innerHTML = `
            <td>${address}</td>
            <td>$${Number(item.resale_price).toLocaleString()}</td>
            <td>$${pricePerSqft.toLocaleString()}</td>
            <td>${item.month}</td>
            <td>${(item.floor_area_sqm * 10.764).toFixed(0)} sqft</td>
        `;
    });
}
