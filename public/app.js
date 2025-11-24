const searchInput = document.getElementById('searchInput');
const scrapeBtn = document.getElementById('scrapeBtn');
const statusDiv = document.getElementById('status');
const resultDiv = document.getElementById('result');
const downloadLink = document.getElementById('downloadLink');
const progressContainer = document.getElementById('progressContainer');
const progressBarFill = document.getElementById('progressBarFill');
const progressText = document.getElementById('progressText');

scrapeBtn.addEventListener('click', startScraping);
const handleEnter = (e) => {
    if (e.key === 'Enter') {
        startScraping();
    }
};
searchInput.addEventListener('keypress', handleEnter);
document.getElementById('locationInput').addEventListener('keypress', handleEnter);

function startScraping() {
    const query = searchInput.value.trim();
    const location = document.getElementById('locationInput').value.trim();
    const radius = document.getElementById('radiusInput').value;

    if (!query) {
        alert('Please enter a search term');
        return;
    }

    // Reset UI
    scrapeBtn.disabled = true;
    statusDiv.textContent = 'Starting scraper...';
    resultDiv.classList.add('hidden');
    progressContainer.classList.remove('hidden');
    progressBarFill.style.width = '0%';
    progressText.textContent = 'Initializing...';

    // Construct URL with parameters
    const params = new URLSearchParams({
        query: query,
        location: location,
        radius: radius
    });

    // Use EventSource for SSE
    const eventSource = new EventSource(`/api/scrape?${params.toString()}`);

    eventSource.addEventListener('progress', (event) => {
        const data = JSON.parse(event.data);

        if (data.phase === 'collecting') {
            progressBarFill.style.width = '10%'; // Indeterminate state or small progress
            progressText.textContent = `Scanning pages... Found ${data.count} offers so far (Page ${data.page})`;
        } else if (data.phase === 'details') {
            const percentage = Math.round((data.current / data.total) * 100);
            // Map 10-100% to the detail scraping phase
            const displayPercentage = 10 + Math.round((percentage * 0.9));

            progressBarFill.style.width = `${displayPercentage}%`;
            progressText.textContent = `Scraping details: ${data.current}/${data.total} (${data.companyName})`;
        }
    });

    eventSource.addEventListener('complete', (event) => {
        const data = JSON.parse(event.data);

        progressBarFill.style.width = '100%';
        progressText.textContent = 'Done!';
        statusDiv.textContent = data.message;

        downloadLink.href = data.downloadUrl;
        resultDiv.classList.remove('hidden');

        scrapeBtn.disabled = false;
        eventSource.close();
    });

    eventSource.addEventListener('error', (event) => {
        // SSE error event doesn't always contain the error message from server
        // But if we sent a custom 'error' event type, it would be handled there.
        // This handler catches connection errors.
        if (event.data) {
            const data = JSON.parse(event.data);
            statusDiv.textContent = `Error: ${data.message}`;
        } else {
            statusDiv.textContent = 'Connection closed or error occurred.';
        }

        scrapeBtn.disabled = false;
        eventSource.close();
    });

    // Handle custom error event from server
    eventSource.addEventListener('error', (event) => {
        if (event.data) {
            const data = JSON.parse(event.data);
            statusDiv.textContent = `Error: ${data.message}`;
            scrapeBtn.disabled = false;
            eventSource.close();
        }
    });
}
