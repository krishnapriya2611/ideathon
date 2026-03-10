document.addEventListener("DOMContentLoaded", () => {
    // Initialize Icons
    lucide.createIcons();

    // Elements
    const bookingPanel = document.getElementById('booking-panel');
    const paymentModal = document.getElementById('payment-modal');
    const liveBanner = document.getElementById('live-banner');
    
    const journeyForm = document.getElementById('journey-form');
    const continueBtn = document.getElementById('continue-btn');
    const closePaymentBtn = document.getElementById('close-payment');
    const payBtn = document.getElementById('pay-btn');
    const endTripBtn = document.getElementById('end-trip');
    
    const modeRadios = document.querySelectorAll('input[name="transport"]');
    const priceDisplay = document.getElementById('price-display');
    const modalPrice = document.getElementById('modal-price');
    const modalTotal = document.getElementById('modal-total');

    let currentPrice = 250; // Initial car price

    // Handle Transport Mode Price Update
    modeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            const priceStr = e.target.dataset.price;
            priceDisplay.textContent = priceStr;
            
            if(priceStr === 'Free') {
                currentPrice = 0;
                modalPrice.textContent = '₹0';
                modalTotal.textContent = '₹0';
            } else {
                currentPrice = parseFloat(priceStr.replace('₹', ''));
                modalPrice.textContent = priceStr;
                modalTotal.textContent = '₹' + (currentPrice + 20);
            }
        });
    });

    // MAP INITIALIZATION
    // Center initially on Bangalore
    const map = L.map('map', {
        zoomControl: false,
        attributionControl: false
    }).setView([12.9716, 77.5946], 13); // Bangalore

    // Use a dark themed map tile layer (CartoDB Dark Matter)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);

    // Create a slick custom icon for live tracking
    const vehicleIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background: #5c6cfa; width: 24px; height: 24px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 0 15px rgba(92,108,250,0.8);"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });

    let startMarker, endMarker, vehicleMarker, routeLine;
    let trackInterval;

    // Handle initial form submission -> show payment 
    journeyForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const start = document.getElementById('start-location').value;
        const end = document.getElementById('end-location').value;

        if(start && end) {
            paymentModal.classList.remove('hidden');
        }
    });

    closePaymentBtn.addEventListener('click', () => {
        paymentModal.classList.add('hidden');
    });

    // Handle Payment processing -> Start Journey
    payBtn.addEventListener('click', () => {
        const btnText = payBtn.querySelector('.btn-text');
        const spinner = payBtn.querySelector('.spinner');

        // Loading state
        btnText.textContent = "Processing...";
        spinner.classList.remove('hidden');
        payBtn.style.opacity = '0.8';
        payBtn.disabled = true;

        setTimeout(() => {
            // Success
            btnText.textContent = "Paid Successfully";
            spinner.classList.add('hidden');
            payBtn.style.background = "#2e8b57"; // Success green

            setTimeout(() => {
                // Transition to live map state
                paymentModal.classList.add('hidden');
                bookingPanel.classList.add('hidden');
                liveBanner.classList.remove('hidden');
                
                startJourneySimulation();
            }, 800);
        }, 2000);
    });

    // Handle End Trip
    endTripBtn.addEventListener('click', () => {
        liveBanner.classList.add('hidden');
        bookingPanel.classList.remove('hidden'); // Bring back the booking panel

        // Reset map markers
        if(startMarker) map.removeLayer(startMarker);
        if(endMarker) map.removeLayer(endMarker);
        if(vehicleMarker) map.removeLayer(vehicleMarker);
        if(routeLine) map.removeLayer(routeLine);
        clearInterval(trackInterval);

        // Reset payment button
        const btnText = payBtn.querySelector('.btn-text');
        btnText.textContent = "Pay & Confirm";
        payBtn.style.background = "var(--primary)";
        payBtn.disabled = false;
        payBtn.style.opacity = '1';
        
        // Clear inputs
        document.getElementById('start-location').value = '';
        document.getElementById('end-location').value = '';
    });

    function startJourneySimulation() {
        // Bangalore mock route coordinates
        const coords = [
            [12.9750, 77.6000], // Start (MG Road area)
            [12.9760, 77.6100],
            [12.9770, 77.6200],
            [12.9780, 77.6300],
            [12.9790, 77.6400]  // End (Indiranagar area)
        ];

        // Draw Route
        routeLine = L.polyline(coords, {
            color: '#5c6cfa',
            weight: 6,
            opacity: 0.8,
            dashArray: '10, 10'
        }).addTo(map);

        // Fit map bounds to route, padding for UI
        map.fitBounds(routeLine.getBounds(), { padding: [100, 100] });

        // Add start and end dots
        startMarker = L.circleMarker(coords[0], { radius: 6, color: '#f2c94c', fillOpacity: 1 }).addTo(map);
        endMarker = L.circleMarker(coords[coords.length - 1], { radius: 6, color: '#eb5757', fillOpacity: 1 }).addTo(map);

        // Add the driving vehicle
        vehicleMarker = L.marker(coords[0], { icon: vehicleIcon }).addTo(map);

        // Simulate moving along the path
        let currentStep = 0;
        const totalSteps = 100; // Granular steps for smoothness
        
        // Calculate intermediate points for smooth animation
        let pathPoints = [];
        for (let i = 0; i < coords.length - 1; i++) {
            const startNode = coords[i];
            const endNode = coords[i+1];
            
            for(let j=0; j <= 25; j++) {
                const lat = startNode[0] + (endNode[0] - startNode[0]) * (j/25);
                const lng = startNode[1] + (endNode[1] - startNode[1]) * (j/25);
                pathPoints.push([lat, lng]);
            }
        }

        trackInterval = setInterval(() => {
            if (currentStep < pathPoints.length) {
                vehicleMarker.setLatLng(pathPoints[currentStep]);
                currentStep++;
            } else {
                clearInterval(trackInterval);
                document.getElementById('eta').textContent = 'Arrived at destination!';
                document.querySelector('.pulse-ring').style.background = '#f2c94c';
            }
        }, 100);
    }
});
