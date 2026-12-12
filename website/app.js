const zipInput = document.querySelector('#zip');
const feelingsInput = document.querySelector('#feelings');
const tempEl = document.querySelector('#temp');
const dateEl = document.querySelector('#date');
const contentEl = document.querySelector('#content');
const generateBtn = document.querySelector('#generate');
const errorEl = document.querySelector('#error');

const MAX_FEELING_LENGTH = 300;

function formatCurrentDate() {
    const now = new Date();
    return `${now.getMonth() + 1}.${now.getDate()}.${now.getFullYear()}`;
}

async function parseErrorMessage(response, fallbackMessage) {
    const text = await response.text();

    if (!text) {
        return fallbackMessage;
    }

    try {
        const parsed = JSON.parse(text);
        return parsed.error || fallbackMessage;
    } catch {
        return fallbackMessage;
    }
}

function setError(message) {
    if (errorEl) {
        errorEl.textContent = message;
    } else if (contentEl) {
        contentEl.textContent = message;
    }
}

function clearError() {
    if (errorEl) {
        errorEl.textContent = '';
    }
}

async function fetchTemperature(zip) {
    const response = await fetch(
        `/weather?zip=${encodeURIComponent(zip)}`
    );

    if (!response.ok) {
        const message = await parseErrorMessage(
            response,
            'Unable to retrieve weather data'
        );

        throw new Error(message);
    }

    const data = await response.json();

    if (
        typeof data.temp !== 'number' ||
        !Number.isFinite(data.temp)
    ) {
        throw new Error('Invalid temperature value received');
    }

    return data.temp;
}

async function saveJournalEntry(entry) {
    const response = await fetch('/postData', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(entry)
    });

    if (!response.ok) {
        const message = await parseErrorMessage(
            response,
            'Unable to save entry'
        );

        throw new Error(message);
    }

    return response.json();
}

async function fetchLatestEntry() {
    const response = await fetch('/getAllData');

    if (!response.ok) {
        const message = await parseErrorMessage(
            response,
            'Unable to retrieve saved entry'
        );

        throw new Error(message);
    }

    return response.json();
}

function renderEntry(entry) {
    if (
        !entry ||
        typeof entry.temp !== 'number' ||
        !Number.isFinite(entry.temp)
    ) {
        return;
    }

    if (tempEl) {
        tempEl.textContent =
            `Temperature: ${Math.round(entry.temp)}°C`;
    }

    if (dateEl) {
        dateEl.textContent = `Date: ${entry.date || ''}`;
    }

    if (contentEl) {
        contentEl.textContent = `Feelings: ${entry.feeling || ''}`;
    }
}

async function handleGenerate() {
    if (!zipInput || !feelingsInput || !generateBtn) {
        return;
    }

    const zip = zipInput.value.trim();
    const feeling = feelingsInput.value.trim();

    clearError();

    if (!zip) {
        setError('Please enter a ZIP code.');
        return;
    }

    if (!feeling) {
        setError('Please enter how you are feeling.');
        return;
    }

    if (feeling.length > MAX_FEELING_LENGTH) {
        setError(
            `Feelings must be ${MAX_FEELING_LENGTH} characters or fewer.`
        );
        return;
    }

    generateBtn.disabled = true;

    try {
        const temp = await fetchTemperature(zip);

        const entry = {
            temp,
            date: formatCurrentDate(),
            feeling
        };

        await saveJournalEntry(entry);

        const savedEntry = await fetchLatestEntry();

        renderEntry(savedEntry);

    } catch (error) {
        console.error('Journal generation failed:', error);

        setError(
            error.message || 'Something went wrong. Please try again.'
        );

    } finally {
        generateBtn.disabled = false;
    }
}

if (generateBtn) {
    generateBtn.addEventListener('click', handleGenerate);
}