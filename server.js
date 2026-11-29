/* ==============================
   1. Environment Configuration
================================ */

// Load environment variables from .env
require('dotenv').config();


/* ==============================
   2. Dependencies and App Setup
================================ */

// Import Express
const express = require('express');

// Initialize Express application
const app = express();

// Store the latest weather journal entry
// Note: Data is stored temporarily in memory
let projectData = {};


/* ==============================
   3. Middleware Configuration
================================ */

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: false }));

// Parse incoming JSON request bodies
app.use(express.json());

// Serve static files from the website folder
app.use(express.static('website'));


/* ==============================
   4. POST Route: Save Journal Data
================================ */

// Receive and store temperature, date, and user feelings
app.post('/postData', (request, response) => {
    try {
        const { temp, date, feeling } = request.body;

        // Validate required fields
        if (
            typeof temp !== 'number' ||
            !Number.isFinite(temp) ||
            typeof date !== 'string' ||
            !date.trim() ||
            typeof feeling !== 'string' ||
            !feeling.trim()
        ) {
            return response.status(400).json({
                error: 'Invalid journal data'
            });
        }

        // Store the latest journal entry
        projectData = {
            temp,
            date,
            feeling: feeling.trim()
        };

        // Return the saved data
        response.status(200).json(projectData);

    } catch (error) {
        console.error('Error saving journal data:', error);

        response.status(500).json({
            error: 'Unable to save journal data'
        });
    }
});


/* ==============================
   5. GET Route: Retrieve Journal Data
================================ */

// Return the latest saved journal entry
app.get('/getAllData', (request, response) => {
    response.status(200).json(projectData);
});


/* ==============================
   6. GET Route: Retrieve Weather Data
================================ */

// Fetch weather information from OpenWeatherMap
app.get('/weather', async (request, response) => {
    try {
        // Get ZIP code from the request query
        const zipCode = request.query.zip;

        // Validate ZIP code
        if (
            typeof zipCode !== 'string' ||
            !zipCode.trim()
        ) {
            return response.status(400).json({
                error: 'ZIP code is required'
            });
        }

        // Read API configuration from environment variables
        const apiKey = process.env.OPENWEATHER_API_KEY;
        const baseURL = process.env.OPENWEATHER_BASE_URL;

        // Check whether API configuration exists
        if (!apiKey || !baseURL) {
            return response.status(500).json({
                error: 'Weather API configuration is missing'
            });
        }

        // Build query parameters for the weather API request
        const params = new URLSearchParams({
            zip: zipCode.trim(),
            appid: apiKey,
            units: 'metric'
        });

        // Send request to OpenWeatherMap
        // Abort the request if it takes longer than 10 seconds
        const weatherResponse = await fetch(
            `${baseURL}?${params}`,
            {
                signal: AbortSignal.timeout(10000)
            }
        );

        // Handle unsuccessful API responses
        if (!weatherResponse.ok) {
            const rawError = await weatherResponse.text();
            let details = rawError;

            // Try to extract the error message from JSON
            try {
                const parsedError = JSON.parse(rawError);
                details = parsedError.message || rawError;
            } catch (_) {
                // Keep the original response if it is not JSON
            }

            console.error(
                'OpenWeatherMap Status:',
                weatherResponse.status
            );

            console.error('OpenWeatherMap Error:', details);

            return response.status(502).json({
                error: 'Unable to retrieve weather data',
                details
            });
        }

        // Parse the weather API response
        const weatherData = await weatherResponse.json();

        // Validate the received weather data
        if (
            !weatherData.main ||
            typeof weatherData.main.temp !== 'number' ||
            !Number.isFinite(weatherData.main.temp)
        ) {
            return response.status(502).json({
                error: 'Invalid weather data received'
            });
        }

        // Return only the temperature to the frontend
        response.status(200).json({
            temp: weatherData.main.temp
        });

    } catch (error) {
        // Handle unexpected server and network errors
        console.error('Weather API error:', error);

        // Handle request timeout
        if (error.name === 'TimeoutError') {
            return response.status(504).json({
                error: 'Weather API request timed out'
            });
        }

        response.status(500).json({
            error: 'Internal server error'
        });
    }
});


/* ==============================
   7. Server Configuration
================================ */

// Read the port from environment variables
const port = process.env.PORT || 3000;

// Start the Express server after registering all routes
app.listen(port, () => {
    console.log(`Server is running at port ${port}`);
});