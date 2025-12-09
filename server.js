// server.js
// =============================================================================
// Main application file for the Recipe API.
// This server handles all incoming requests, routing them to the appropriate
// database queries and returning JSON responses.
// =============================================================================

const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const { query } = require('./database');

// Initialize the Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
// -----------------------------------------------------------------------------
app.use(bodyParser.json()); // Parse incoming JSON payloads
app.use(express.static(path.join(__dirname, 'public'))); // Serve static frontend files

// Routes
// -----------------------------------------------------------------------------

/**
 * GET /api/recipes
 * Fetches a paginated list of recipes, sorted by rating (high to low).
 * Query Params:
 *  - page: The result page to fetch (default: 1)
 *  - limit: Number of recipes per page (default: 10)
 */
app.get('/api/recipes', async (req, res) => {
    // Grab query params, defaulting to sensible values if missing
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    try {
        // First, let's get the total count of recipes for client-side pagination
        const countResult = await query('SELECT COUNT(*) as total FROM recipes');
        const totalRecipes = parseInt(countResult.rows[0].total);

        // Now fetch the actual data for the current page
        // We sort by rating descending so the "best" recipes show up first
        const recipesResult = await query(
            'SELECT * FROM recipes ORDER BY rating DESC NULLS LAST LIMIT $1 OFFSET $2',
            [limit, offset]
        );

        // Return everything in a structured format
        res.json({
            page,
            limit,
            total: totalRecipes,
            data: recipesResult.rows
        });

    } catch (error) {
        console.error("Error fetching recipes:", error);
        res.status(500).json({ error: "Failed to retrieve recipes. Please try again later." });
    }
});

/**
 * GET /api/recipes/search
 * Advanced search endpoint supporting multiple criteria.
 * Query Params: title, cuisine, rating, total_time, calories
 */
app.get('/api/recipes/search', async (req, res) => {
    const { title, cuisine, rating, total_time, calories } = req.query;

    // Start building our SQL query
    // We use "1=1" as a trick to easily append "AND" clauses
    let sql = 'SELECT * FROM recipes WHERE 1=1';
    const queryParams = [];
    let paramIndex = 1;

    // Helper function to append conditions safely
    const appendCondition = (condition, value) => {
        sql += ` AND ${condition.replace('?', `$${paramIndex}`)}`;
        queryParams.push(value);
        paramIndex++;
    };

    // 1. Title Filter (Partial match, case-insensitive)
    if (title) {
        appendCondition('title ILIKE ?', `%${title}%`);
    }

    // 2. Cuisine Filter (Partial match, case-insensitive)
    if (cuisine) {
        appendCondition('cuisine ILIKE ?', `%${cuisine}%`);
    }

    // 3. Rating Filter (Supports operators like >=, <=, >, <)
    if (rating) {
        const match = rating.match(/^(>=|<=|>|<|=)?\s*([0-9.]+)$/);
        if (match) {
            const operator = match[1] || '=';
            const value = parseFloat(match[2]);
            // Note: We inject the operator directly as it is validated by regex, 
            // but value uses a parameter for safety.
            sql += ` AND rating ${operator} $${paramIndex}`;
            queryParams.push(value);
            paramIndex++;
        }
    }

    // 4. Time Filter (Total cooking time in minutes)
    if (total_time) {
        const match = total_time.match(/^(>=|<=|>|<|=)?\s*([0-9]+)$/);
        if (match) {
            const operator = match[1] || '=';
            const value = parseInt(match[2]);
            sql += ` AND total_time ${operator} $${paramIndex}`;
            queryParams.push(value);
            paramIndex++;
        }
    }

    // 5. Calorie Filter (Extracting from JSONB data)
    if (calories) {
        /*
         * The `nutrients` column is JSONB. The calories are stored like "389 kcal".
         * We need to:
         * 1. Extract the value: nutrients->>'calories'
         * 2. Remove " kcal" text.
         * 3. Cast it to an INTEGER for comparison.
         */
        const match = calories.match(/^(>=|<=|>|<|=)?\s*([0-9]+)$/);
        if (match) {
            const operator = match[1] || '=';
            const value = parseInt(match[2]);

            sql += ` AND CAST(REPLACE(nutrients->>'calories', ' kcal', '') AS INTEGER) ${operator} $${paramIndex}`;
            queryParams.push(value);
            paramIndex++;
        }
    }

    try {
        const result = await query(sql, queryParams);
        res.json({ data: result.rows });
    } catch (err) {
        console.error("Search error:", err);
        res.status(500).json({ error: "Something went wrong during your search." });
    }
});

// Start the server
// -----------------------------------------------------------------------------
app.listen(PORT, () => {
    console.log(`\n🚀 Server is up and running!`);
    console.log(`👉 Access the app at http://localhost:${PORT}\n`);
});
