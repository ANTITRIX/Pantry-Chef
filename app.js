// Import necessary packages
const express = require('express');
const axios = require('axios'); // To make requests to the Spoonacular API
const cors = require('cors'); // To allow requests from your React app
require('dotenv').config(); // To manage environment variables like your API key

// Initialize the express app
const app = express();
const PORT = process.env.PORT || 5000; // Use port from environment or default to 5000

// --- Middleware ---
// Enable Cross-Origin Resource Sharing for your React app
app.use(cors());
// Enable the express app to parse JSON formatted request bodies
app.use(express.json());

// --- Routes ---

// A simple test route to make sure the server is running
app.get('/api', (req, res) => {
    res.json({ message: "Hello from the Pantry Chef server!" });
});

/**
 * @route   POST /api/recipes
 * @desc    Fetch recipes based on a list of ingredients
 * @access  Public
 */
app.post('/api/recipes', async (req, res) => {

    const { ingredients } = req.body;
    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
        // Send a 400 Bad Request status and a clear error message
        return res.status(400).json({
            success: false,
            message: 'Ingredients are required and must be a non-empty array.'
        });
    }
    const apiKey = process.env.SPOONACULAR_API_KEY;
    if (!apiKey) {
        // This is a server-side configuration issue, so we send a 500 Internal Server Error
        return res.status(500).json({
            success: false,
            message: 'API key is missing. Server configuration error.'
        });
    }
    const ingredientsString = ingredients.join(',');
    const apiUrl = `https://api.spoonacular.com/recipes/findByIngredients?ingredients=${ingredientsString}&number=12&ranking=1&apiKey=${apiKey}`;
    try {
        const apiResponse = await axios.get(apiUrl);
        const simplifiedRecipes = apiResponse.data.map(recipe => ({
            id: recipe.id,
            title: recipe.title,
            image: recipe.image,
            usedIngredientCount: recipe.usedIngredientCount,
            missedIngredientCount: recipe.missedIngredientCount,
            // Create a link to the recipe on Spoonacular's site for more details
            sourceUrl: `https://spoonacular.com/recipes/${recipe.title.replace(/\s+/g, '-').toLowerCase()}-${recipe.id}`
        }));
        res.json({ success: true, data: simplifiedRecipes });

    } catch (error) {
        console.error('Error fetching from Spoonacular:', error.response ? error.response.data : error.message);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch recipes from external service.'
        });
    }
});
app.get('/api/ingredients', (req, res) => {
    try {
        // Simply return the ingredient data structure
        console.log('GET /api/ingredients - Fetching ingredient list.');
        res.status(200).json({
            success: true,
            data: ingredientCategories,
        });
    } catch (error) {
        console.error('Error on GET /api/ingredients:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching ingredients.',
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});