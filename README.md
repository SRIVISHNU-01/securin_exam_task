# 🍳 Recipe API Project

Welcome to the Recipe API! This project is a robust and efficient backend service built to manage and search through a delicious collection of recipes. Whether you're building a frontend for a food blog or just analyzing culinary data, this API has you covered.

It uses **Node.js** and **Express** for the server, and a powerful **PostgreSQL** database to store everything from preparation times to complex nutrient information.

## 🚀 Getting Started

Follow these simple steps to get the project up and running on your local machine.

### Prerequisites

Before you begin, make sure you have the following installed:
*   **Node.js**: (Version 18 or higher recommended)
*   **PostgreSQL**: A running instance on port `5432`.

### 🛠️ Installation & Setup

1.  **Clone the valid project files** (if you haven't already).
2.  **Install Dependencies**:
    Open your terminal in the project folder and run:
    ```bash
    npm install
    ```
3.  **Database Configuration**:
    The project is configured to connect to your local Postgres database with the following credentials (in `database.js`):
    *   **User**: `postgres`
    *   **Password**: `1234`
    *   **Host**: `localhost`
    *   **Port**: `5432`
    *   **Database Name**: `recipes_db`

    *Note: If your credentials differ, please update `database.js` accordingly.*

4.  **Seed the Database**:
    We need to import the recipe data from the JSON file into PostgreSQL. Run:
    ```bash
    npm run seed
    ```
    *This script effectively creates the table and populates it with thousands of recipes. It might take a few seconds!*

### 🏃‍♂️ Running the Server

To start the API server, simply run:
```bash
npm start
```
You should see a message saying: `Server is running on port 3000`.

---

## 🔌 API Endpoints

Here are the available endpoints you can interact with:

### 1. 📖 Get All Recipes
Retrieve a list of recipes, sorted by their rating (highest first).

*   **URL**: `/api/recipes`
*   **Method**: `GET`
*   **Query Parameters**:
    *   `page`: The page number (default: 1)
    *   `limit`: Number of items per page (default: 10)

**Example**:
`http://localhost:3000/api/recipes?page=1&limit=5`

### 2. 🔍 Search & Filter
Search for specific recipes using various filters.

*   **URL**: `/api/recipes/search`
*   **Method**: `GET`
*   **Query Parameters**:
    *   `title`: Partial text match for the recipe title (e.g., `Pie`).
    *   `cuisine`: Filter by cuisine type (e.g., `Southern`).
    *   `rating`: Filter by rating (e.g., `>=4.5`).
    *   `total_time`: Filter by total cooking time in minutes (e.g., `<=30`).
    *   `calories`: Filter by calories (e.g., `<=500`).

**Example**:
`http://localhost:3000/api/recipes/search?title=Chicken&calories=<=500`

---

## 🧪 Testing

We've included a handy test script to verify everything is working correctly.
Run it with:
```bash
node test_api.js
```
This will hit several endpoints and print the results to your console.

---

## 📝 Project Structure

*   `server.js`: The main entry point for the Express application.
*   `database.js`: Handles the connection to PostgreSQL.
*   `seed.js`: Reads the JSON data and populates the database.
*   `US_recipes_null.Pdf.json`: The source data file.

Enjoy building with your new Recipe API! 👨‍🍳👩‍🍳
