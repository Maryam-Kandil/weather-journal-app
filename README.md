# Weather Journal App

A web application that retrieves real-time weather data using the OpenWeatherMap API and allows users to create a journal entry by recording their feelings.

## Overview

The Weather Journal App combines weather information with personal journaling. Users can enter a ZIP code, retrieve the current temperature, write how they feel, and view their latest journal entry.

The application uses asynchronous JavaScript requests to communicate with a Node.js and Express backend.

## Features

- Retrieve current temperature using a ZIP code.
- Integrate with the OpenWeatherMap API.
- Record personal feelings alongside weather information.
- Display the latest journal entry dynamically.
- Validate user input before processing requests.
- Handle API errors and backend connection issues.
- Responsive user interface for different screen sizes.

## Technologies Used

**Frontend**

- HTML5
- CSS3
- JavaScript (ES6+)
- Fetch API
- Async/Await

**Backend**

- Node.js
- Express.js
- dotenv

**External API**

- OpenWeatherMap API

## Project Structure

```text
weather-journal-app/
│
├── website/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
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
   git clone https://github.com/Maryam-Kandil/weather-journal-app.git
   ```

2. Navigate to the project directory:
   ```bash
   cd weather-journal-app
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Create a `.env` file in the project root and configure the required environment variables:
   ```ini
   PORT=3000
   OPENWEATHER_API_KEY=your_api_key
   OPENWEATHER_BASE_URL=https://api.openweathermap.org/data/2.5/weather
   ```

### Run the Application

Start the backend server:

```bash
npm start
```

Open the following address in your browser:

```text
http://localhost:3000
```
## API Endpoints

| Method | Endpoint                 | Description                                                  |
| ------ | ------------------------ | ------------------------------------------------------------ |
| GET    | `/weather?zip={zipCode}` | Retrieves the current temperature for the provided ZIP code. |
| POST   | `/postData`              | Validates and stores the latest journal entry.               |
| GET    | `/getAllData`            | Retrieves the latest stored journal entry.                   |

## Data Handling

The application currently stores the latest journal entry in server memory.

This means:

- Only the most recent entry is retained.
- Data is not stored permanently.
- Entries are cleared when the server restarts.

## Error Handling and Validation

The application handles several cases, including:

- Missing ZIP code.
- Invalid ZIP code or unsuccessful weather API response.
- Missing journal feelings.
- Invalid journal data.
- Missing API configuration.
- Weather API request timeout.
- Backend connection errors.

## Future Improvements

- Store journal entries persistently using a database.
- Allow users to view previous journal entries.
- Add user authentication and personal journals.
- Display additional weather information.

## Author

**Maryam Kandil**  
Curious and driven **software engineer** exploring the intersection of **AI**, **web apps**, and **IoT innovation**.  
Passionate about turning ideas into **interactive, intelligent systems** that make technology more human.
