// seed.js
// =============================================================================
// Helper script to populate the database with recipe data.
// Reads from the provided JSON file and inserts records into PostgreSQL.
// =============================================================================

const fs = require('fs');
const path = require('path');
const { query, initDb, pool } = require('./database');

const jsonPath = path.resolve(__dirname, 'US_recipes_null.Pdf.json');

/**
 * Cleans data values.
 * Converts strings like "NaN" or undefined values to legitimate nulls for the DB.
 */
const cleanValue = (val) => {
    if (val === 'NaN' || val === undefined || val === null) return null;
    return val;
};

const runSeeding = async () => {
    // Timer to see how long it takes
    const startTime = Date.now();

    try {
        // 1. Ensure the table exists
        await initDb();

        console.log("📖 Reading recipe data from file...");
        const rawData = fs.readFileSync(jsonPath, 'utf8');
        const recipesData = JSON.parse(rawData);

        // The JSON structure is an object where keys are indices ("0", "1", etc.)
        const keys = Object.keys(recipesData);
        console.log(`🧠 Found ${keys.length} recipes to process.`);

        console.log("⚡ Beginning database transaction...");
        await query('BEGIN'); // Start transaction for speed and safety

        const insertQuery = `
      INSERT INTO recipes (cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `;

        // 2. Iterate and Insert
        // For very large datasets, batching would be even better, 
        // but a single transaction loop is sufficient for ~50k records here.
        let count = 0;
        for (const key of keys) {
            const recipe = recipesData[key];

            // Extract and clean fields
            const params = [
                recipe.cuisine,
                recipe.title,
                cleanValue(recipe.rating),
                cleanValue(recipe.prep_time),
                cleanValue(recipe.cook_time),
                cleanValue(recipe.total_time),
                recipe.description,
                recipe.nutrients, // Passed as object, pg handles JSONB
                recipe.serves
            ];

            await query(insertQuery, params);

            // Log progress every 1000 records so we know it's not frozen
            count++;
            if (count % 1000 === 0) {
                process.stdout.write(`\r✅ Inserted ${count} recipes...`);
            }
        }

        console.log(`\n💾 Committing changes to database...`);
        await query('COMMIT');

        const duration = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log(`🎉 Seeding completed successfully in ${duration} seconds!`);

    } catch (err) {
        console.error("\n❌ Seeding failed. Rolling back transaction.");
        await query('ROLLBACK');
        console.error(err);
    } finally {
        // Always close the pool, otherwise the script won't exit
        pool.end();
    }
};

runSeeding();
