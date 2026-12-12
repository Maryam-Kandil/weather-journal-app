require('dotenv').config();

const express = require('express');

const app = express();
app.disable('x-powered-by');

const MAX_FEELING_LENGTH = 300;
const MAX_DATE_LENGTH = 40;
const MAX_ZIP_LENGTH = 20;

// Holds the most recent entry in memory until the server restarts
let projectData = {};

app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(express.json({ limit: '10kb' }));
app.use(express.static('website'));

function isValidWeatherUrl(rawUrl) {
    try {
        const parsed = new URL(rawUrl);

        return (
            parsed.protocol === 'https:' &&
            parsed.hostname === 'api.openweathermap.org' &&
            parsed.pathname === '/data/2.5/weather'
        );
    } catch {
        return false;
    }
}


// Save Journal Data
app.post('/postData', (req, res) => {
    try {
        const { temp, date, feeling } = req.body;

        const validTemp =
            typeof temp === 'number' &&
            Number.isFinite(temp);

        const trimmedDate =
            typeof date === 'string' ? date.trim() : '';

        const trimmedFeeling =
            typeof feeling === 'string' ? feeling.trim() : '';

        const validDate =
            trimmedDate.length > 0 &&
            trimmedDate.length <= MAX_DATE_LENGTH;

        const validFeeling =
            trimmedFeeling.length > 0 &&
            trimmedFeeling.length <= MAX_FEELING_LENGTH;

        if (!validTemp || !validDate || !validFeeling) {
            return res.status(400).json({
                error: 'Invalid journal data or field length exceeded'
            });
        }

        projectData = {
            temp,
            date: trimmedDate,
            feeling: trimmedFeeling
        };

        return res.status(200).json(projectData);

    } catch (error) {
        console.error('Error saving journal data:', error);

        return res.status(500).json({
            error: 'Unable to save journal data'
        });
    }
});


// Retrieve Journal Data
app.get('/getAllData', (req, res) => {
    return res.status(200).json(projectData);
});


// Retrieve Weather Data
app.get('/weather', async (req, res) => {
    try {
        const rawZip =
            typeof req.query.zip === 'string'
                ? req.query.zip.trim()
                : '';

        if (!rawZip || rawZip.length > MAX_ZIP_LENGTH) {
            return res.status(400).json({
                error: 'A valid ZIP code is required'
            });
        }

        const apiKey = process.env.OPENWEATHER_API_KEY;
        const baseURL = process.env.OPENWEATHER_BASE_URL;

        if (!apiKey || !baseURL || !isValidWeatherUrl(baseURL)) {
            return res.status(500).json({
                error: 'Weather service configuration is invalid'
            });
        }

        const params = new URLSearchParams({
            zip: rawZip,
            appid: apiKey,
            units: 'metric'
        });

        const weatherResponse = await fetch(`${baseURL}?${params}`, {
            signal: AbortSignal.timeout(10000)
        });

        if (!weatherResponse.ok) {
            const rawError = await weatherResponse.text();
            let details = rawError;

            try {
                const parsedError = JSON.parse(rawError);
                details = parsedError.message || rawError;
            } catch {
                // Non-JSON error body from upstream
            }

            console.error(
                `OpenWeatherMap error (${weatherResponse.status}):`,
                details
            );

            if (weatherResponse.status === 404) {
                return res.status(404).json({
                    error: 'Location not found for the given ZIP code'
                });
            }

            if (weatherResponse.status === 400) {
                return res.status(400).json({
                    error: 'Invalid ZIP code format'
                });
            }

            return res.status(502).json({
                error: 'Unable to retrieve weather data'
            });
        }

        const weatherData = await weatherResponse.json();
        const temp = weatherData?.main?.temp;

        if (
            typeof temp !== 'number' ||
            !Number.isFinite(temp)
        ) {
            return res.status(502).json({
                error: 'Unexpected weather data format'
            });
        }

        return res.status(200).json({ temp });

    } catch (error) {
        console.error('Weather route error:', error);

        if (
            error.name === 'TimeoutError' ||
            error.name === 'AbortError'
        ) {
            return res.status(504).json({
                error: 'Weather request timed out'
            });
        }

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
});


// Handle body size limits and malformed JSON consistently
app.use((err, req, res, next) => {
    if (err.type === 'entity.too.large') {
        return res.status(413).json({
            error: 'Request body is too large'
        });
    }

    if (
        err instanceof SyntaxError &&
        err.status === 400 &&
        'body' in err
    ) {
        return res.status(400).json({
            error: 'Malformed JSON payload'
        });
    }

    console.error('Unhandled server error:', err);

    return res.status(500).json({
        error: 'Internal server error'
    });
});


// Start Server
const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});