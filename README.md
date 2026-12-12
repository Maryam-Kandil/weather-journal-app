# Weather Journal App

A web application that retrieves real-time weather data through a Node.js and Express backend using the OpenWeatherMap API, allowing users to record their feelings alongside the current temperature and view their latest journal entry.

## Overview

Users enter a ZIP code and a short note about how they feel. The frontend sends asynchronous requests to the backend, which fetches the temperature from OpenWeatherMap, validates the journal entry, and stores the most recent entry in memory.

## Features

- Retrieve current temperature by ZIP code via a backend proxy endpoint (`/weather`).
- Record personal feelings alongside the current date and temperature.
- Display the latest saved journal entry dynamically.
- Validate user inputs, field lengths, and request payload sizes.
- Handle API errors, invalid ZIP codes, timeouts, and server errors.
- Responsive layout across desktop and mobile screens.

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript (ES6+), Fetch API, Async/Await

**Backend**
- Node.js, Express.js, dotenv

**External API**
- OpenWeatherMap API

## Project Structure

```text
weather-journal-app/
├── website/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── server.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- An OpenWeatherMap API key

### Installation

1. Clone the repository:

```bash
git clone  https://github.com/Maryam-Kandil/weather-journal-app.git
```

2. Navigate to the project directory:

```bash
cd weather-journal-app
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file in the project root (you can copy `.env.example`) and configure your variables:

```env
PORT=3300
OPENWEATHER_API_KEY=your_api_key
OPENWEATHER_BASE_URL=https://api.openweathermap.org/data/2.5/weather
```

Keep `.env` private and out of version control.

### Running the Application

Start the server:

```bash
npm start
```

Open `http://localhost:3300` (or the `PORT` configured in `.env`) in your browser.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/weather?zip={zipCode}` | Retrieves the current temperature (in Celsius) for the given ZIP code. |
| `POST` | `/postData` | Validates and stores the latest journal entry (`temp`, `date`, `feeling`). |
| `GET` | `/getAllData` | Retrieves the latest stored journal entry. |

## Data Handling

The application currently stores the latest journal entry in server memory (`projectData`):

- Only the most recent entry is kept.
- Submitting a new entry overwrites the previous one.
- Data is cleared when the server restarts.

## Error Handling

The application handles:
- Missing or invalid input.
- Invalid weather API responses.
- Missing API configuration.
- Weather API request timeouts.
- Oversized request payloads and malformed JSON.
- Backend and server errors.

## Future Improvements

- Persist entries using a relational database.
- Support viewing past journal entries.
- Add user accounts and authentication.
- Display additional weather details beyond temperature.

## Author

**Maryam Kandil**  
Curious and driven **software engineer** exploring the intersection of **AI**, **web apps**, and **IoT innovation**.  
<<<<<<< HEAD
Passionate about turning ideas into **interactive, intelligent systems** that make technology more human.
=======
Passionate about turning ideas into **interactive, intelligent systems** that make technology more human.
>>>>>>> 643a793 (Update weather journal app)
