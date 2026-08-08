import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 5000;

// ES module __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());

console.log("MY HOTEL TRACKER SERVER IS RUNNING");

// File paths
const dataFolder = path.join(__dirname, "data");

const customersFile = path.join(
    dataFolder,
    "customers.json"
);

const paymentsFile = path.join(
    dataFolder,
    "payments.json"
);

const activityFile = path.join(
    dataFolder,
    "activity.log"
);


// ========================================
// Helper Functions
// ========================================

const readJSON = (file) => {

    const data = fs.readFileSync(file, "utf8");

    return JSON.parse(data || "[]");
};


const writeJSON = (file, data) => {

    fs.writeFileSync(
        file,
        JSON.stringify(data, null, 2)
    );

};


const addActivity = (message) => {

    const log =
        `[${new Date().toLocaleString()}] ${message}\n`;

    fs.appendFile(
        activityFile,
        log,
        (error) => {

            if (error) {
                console.log(
                    "Activity log error:",
                    error
                );
            }

        }
    );

};


// ========================================
// CUSTOMER ROUTES
// ========================================

// GET customers

app.get("/api/customers", (req, res) => {

    try {

        const customers =
            readJSON(customersFile);

        res.json(customers);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Error reading customers"
        });

    }

});


// POST customer

app.post("/api/customers", (req, res) => {

    try {

        const customers =
            readJSON(customersFile);

        const customer = req.body;

        customers.push(customer);

        writeJSON(
            customersFile,
            customers
        );

        addActivity(
            `Customer ${customer.id} registered - ${customer.name}`
        );

        res.status(201).json({
            message: "Customer registered successfully",
            customer
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Error saving customer"
        });

    }

});


// PUT customer

app.put("/api/customers/:id", (req, res) => {

    try {

        const customers =
            readJSON(customersFile);

        const index =
            customers.findIndex(
                customer =>
                    customer.id === req.params.id
            );

        if (index === -1) {

            return res.status(404).json({
                message: "Customer not found"
            });

        }

        customers[index] = {
            ...customers[index],
            ...req.body
        };

        writeJSON(
            customersFile,
            customers
        );

        addActivity(
            `Customer ${req.params.id} updated`
        );

        res.json({
            message: "Customer updated successfully",
            customer: customers[index]
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Error updating customer"
        });

    }

});


// DELETE customer

app.delete("/api/customers/:id", (req, res) => {

    try {

        const customers =
            readJSON(customersFile);

        const filtered =
            customers.filter(
                customer =>
                    customer.id !== req.params.id
            );

        writeJSON(
            customersFile,
            filtered
        );

        addActivity(
            `Customer ${req.params.id} deleted`
        );

        res.json({
            message: "Customer deleted successfully"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Error deleting customer"
        });

    }

});


// ========================================
// PAYMENT ROUTES
// ========================================

// GET payments

app.get("/api/payments", (req, res) => {

    try {

        const payments =
            readJSON(paymentsFile);

        res.json(payments);

    } catch (error) {

        res.status(500).json({
            message: "Error reading payments"
        });

    }

});


// POST payment

app.post("/api/payments", (req, res) => {

    try {

        const payments =
            readJSON(paymentsFile);

        const payment = {
            id: Date.now().toString(),
            ...req.body
        };

        payments.push(payment);

        writeJSON(
            paymentsFile,
            payments
        );

        addActivity(
            `Payment of ₹${payment.amount} added for ${payment.customer}`
        );

        res.status(201).json({
            message: "Payment added successfully",
            payment
        });

    } catch (error) {

        res.status(500).json({
            message: "Error saving payment"
        });

    }

});


// PUT payment

app.put("/api/payments/:id", (req, res) => {

    try {

        const payments =
            readJSON(paymentsFile);

        const index =
            payments.findIndex(
                payment =>
                    payment.id === req.params.id
            );

        if (index === -1) {

            return res.status(404).json({
                message: "Payment not found"
            });

        }

        payments[index] = {
            ...payments[index],
            ...req.body
        };

        writeJSON(
            paymentsFile,
            payments
        );

        addActivity(
            `Payment ${req.params.id} updated`
        );

        res.json({
            message: "Payment updated successfully",
            payment: payments[index]
        });

    } catch (error) {

        res.status(500).json({
            message: "Error updating payment"
        });

    }

});


// DELETE payment

app.delete("/api/payments/:id", (req, res) => {

    try {

        const payments =
            readJSON(paymentsFile);

        const filtered =
            payments.filter(
                payment =>
                    payment.id !== req.params.id
            );

        writeJSON(
            paymentsFile,
            filtered
        );

        addActivity(
            `Payment ${req.params.id} deleted`
        );

        res.json({
            message: "Payment deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: "Error deleting payment"
        });

    }

});


// ========================================
// ACTIVITY LOG
// ========================================

// GET activity log

app.get("/api/activity", (req, res) => {

    fs.readFile(
        activityFile,
        "utf8",
        (error, data) => {

            if (error) {

                return res.status(500).json({
                    message: "Error reading activity log"
                });

            }

            res.json({
                content: data
            });

        }
    );

});


// ========================================
// START SERVER
// ========================================

app.listen(PORT, () => {

    console.log(
        `Server running on http://localhost:${PORT}`
    );

});