// Removed node-fetch dependency
// Actually, in Node 18+ fetch is global. If user has older node, I might need to install it.
// Let's assume I need to install it or use http module.
// To be safe and dependency-free for testing, I'll use 'http' module or just install node-fetch.
// I'll install node-fetch to be easy.
// Wait, I didn't add node-fetch to package.json.
// I'll use the 'http' module to avoid another install step if possible, or just use a simple curl command in the terminal for manual verification.
// But I promised a script.
// Let's try to use the global fetch if available, or fallback.
// Actually, I can just use `axios` if I install it, or just `http`.
// Let's use a simple helper with `http`.

const http = require('http');

const get = (path) => {
    return new Promise((resolve, reject) => {
        http.get(`http://localhost:3000${path}`, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(data));
                } catch (e) {
                    console.error("Error parsing JSON:", data);
                    resolve(data);
                }
            });
        }).on('error', reject);
    });
};

const runTests = async () => {
    try {
        console.log("Testing GET /api/recipes?page=1&limit=2...");
        const res1 = await get('/api/recipes?page=1&limit=2');
        console.log("Status:", res1.data ? "OK" : "FAIL");
        console.log("Data length:", res1.data ? res1.data.length : 0);
        if (res1.data && res1.data.length > 0) {
            console.log("Sample:", res1.data[0].title);
        }

        console.log("\nTesting GET /api/recipes/search?title=Pie...");
        const res2 = await get('/api/recipes/search?title=Pie');
        console.log("Status:", res2.data ? "OK" : "FAIL");
        console.log("Matches:", res2.data ? res2.data.length : 0);
        if (res2.data) {
            res2.data.forEach(r => console.log(`- ${r.title}`));
        }

        console.log("\nTesting GET /api/recipes/search?rating=>=4.8...");
        const res3 = await get('/api/recipes/search?rating=>=4.8');
        console.log("Status:", res3.data ? "OK" : "FAIL");
        console.log("Matches:", res3.data ? res3.data.length : 0);
        if (res3.data && res3.data.length > 0) {
            console.log(`Sample Rating: ${res3.data[0].rating}`);
        }

        console.log("\nTesting GET /api/recipes/search?calories=<=200...");
        const res4 = await get('/api/recipes/search?calories=<=200');
        console.log("Status:", res4.data ? "OK" : "FAIL");
        console.log("Matches:", res4.data ? res4.data.length : 0);
        if (res4.data && res4.data.length > 0) {
            console.log(`Sample Calories: ${res4.data[0].nutrients.calories}`);
        }

    } catch (err) {
        console.error("Test failed:", err);
    }
};

runTests();
