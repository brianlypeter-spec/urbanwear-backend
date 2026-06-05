const express = require('express');
const cors = require('cors');
// Your active Stripe Secret Key
const stripe = require('stripe')('sk_test_51TegkQP0DgBlrViVXTgDeKqVkNblsdUDe4CeCcpyHUOunNoTzUKoybmUgxzGfBDcRmIB6ami7ytxkIk59Vo378Sb00RuXlOMcU'); 
const app = express();

app.use(cors());
app.use(express.json());

const PRODUCT_DATABASE = {
    "Oversized Hoodie": { priceInCents: 4999 },
    "Urban Tee": { priceInCents: 2499 },
    "Premium Jacket": { priceInCents: 7999 }
};

app.post('/create-checkout-session', async (req, res) => {
    try {
        const { items } = req.body;

        const lineItems = items.map(item => {
            const dbProduct = PRODUCT_DATABASE[item.name];
            if (!dbProduct) {
                throw new Error(`Product ${item.name} not found in database!`);
            }
            return {
                price_data: {
                    currency: 'usd',
                    product_data: { name: item.name },
                    unit_amount: dbProduct.priceInCents,
                },
                quantity: item.quantity,
            };
        });

        // We will leave these as local variables or placeholders for now
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: lineItems,
            mode: 'payment',
            success_url: 'http://127.0.0.1:5500/success.html', 
            cancel_url: 'http://127.0.0.1:5500/fashion.html',
        });  

        res.json({ url: session.url });

    } catch (error) {
        console.error("Backend Error:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// This tells your code to use the live cloud platform's port, or fallback to 3000 locally
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`UrbanWear Secure Server running on port ${PORT}!`));