/* ==============================
   1. Global Variables
================================ */

// Select the HTML elements needed for the application
const zipCode = document.querySelector('#zip');
const feelings = document.querySelector('#feelings');
const temperature = document.querySelector('#temp');
const theDate = document.querySelector('#date');
const content = document.querySelector('#content');
const generate = document.querySelector('#generate');
const errorMessage = document.querySelector('#error');


/* ==============================
   2. Function: Create Current Date
================================ */

// Create a date string using the current date
function createDate() {
    const d = new Date();

    const month = d.getMonth() + 1;
    const day = d.getDate();
    const year = d.getFullYear();

    return `${month}.${day}.${year}`;
}


/* ==============================
   3. Function: Get Temperature
================================ */

// Request weather data from our local backend
async function getTemp() {
    const zipCodeValue = zipCode.value.trim();

    // Validate ZIP code input
    if (!zipCodeValue) {
        throw new Error('Please enter a ZIP code');
    }

    // Send a request to the backend weather endpoint
    const response = await fetch(
        `/weather?zip=${encodeURIComponent(zipCodeValue)}`
    );

    // Handle unsuccessful responses
    if (!response.ok) {
        const errorData = await response.json();

        throw new Error(
            errorData.details ||
            errorData.error ||
            'Unable to retrieve weather data'
        );
    }

    // Extract and validate temperature
    const tempData = await response.json();
    const temp = tempData.temp;

    if (
        typeof temp !== 'number' ||
        !Number.isFinite(temp)
    ) {
        throw new Error('Invalid temperature value');
    }

    return temp;
}


/* ==============================
   4. Function: Post Journal Data
================================ */

// Send temperature, date and feelings to the backend
async function postData(data) {
    const response = await fetch('/postData', {
        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify(data)
    });

    // Handle unsuccessful responses
    if (!response.ok) {
        const errorData = await response.json();

        throw new Error(
            errorData.error ||
            'Unable to save data'
        );
    }

    return await response.json();
}


/* ==============================
   5. Function: Get Saved Data
================================ */

// Retrieve the latest journal entry from the backend
async function getData() {
    const response = await fetch('/getAllData');

    // Handle unsuccessful responses
    if (!response.ok) {
        const errorData = await response.json();

        throw new Error(
            errorData.error ||
            'Unable to retrieve saved data'
        );
    }

    return await response.json();
}


/* ==============================
   6. Function: Generate UI
================================ */

// Display the retrieved journal data on the webpage
function generateUI(allData) {
    temperature.textContent =
        'Temperature: ' + Math.round(allData.temp) + ' degrees';

    theDate.textContent = 'Date: ' + allData.date;

    content.textContent = 'Feelings: ' + allData.feeling;
}


/* ==============================
   7. Function: Handle Generate Button
================================ */

// Handle the user's click on the Generate button
function doAction() {
    generate.addEventListener('click', async function () {

        // Prevent multiple requests while processing
        generate.disabled = true;

        // Clear previous error message
        if (errorMessage) {
            errorMessage.textContent = '';
        }

        try {
            // Get and validate user's feelings
            const feeling = feelings.value.trim();

            if (!feeling) {
                throw new Error(
                    'Please enter how you are feeling'
                );
            }

            // Create the current date
            const date = createDate();

            // Get temperature from the backend
            const temp = await getTemp();

            // Prepare the journal entry
            const data = {
                temp,
                date,
                feeling
            };

            // Save journal data
            await postData(data);

            // Retrieve the saved data
            const allData = await getData();

            // Update the webpage
            generateUI(allData);

        } catch (error) {
            // Log and display errors
            console.error('An error occurred:', error);

            if (errorMessage) {
                errorMessage.textContent = error.message;
            } else {
                content.textContent = error.message;
            }

        } finally {
            // Re-enable the button after success or failure
            generate.disabled = false;
        }
    });
}


/* ==============================
   8. Initialize Application
================================ */

// Register the Generate button event listener
doAction();