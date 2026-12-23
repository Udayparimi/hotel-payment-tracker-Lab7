import express from "express";
import cors from "cors";
import os from "node:os";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 5000;

// ES module __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// This lab has no multi-user authorization. Only serve it on the local machine.
app.disable("x-powered-by");
const allowedOrigins = new Set(
  [3000, 4173, 5173, 5500, 8000, 8080].flatMap(port =>
    ["localhost", "127.0.0.1"].map(host => 'http://' + host + ':' + port))
);
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  res.set("X-Content-Type-Options", "nosniff");
  const origin = req.get("origin");
  if (!["localhost", "127.0.0.1"].includes(req.hostname) ||
      (origin && !allowedOrigins.has(origin))) {
    return res.status(403).json({ message: "Use the local development server." });
  }
  if (["POST", "PUT", "PATCH"].includes(req.method) && !req.is("application/json")) {
    return res.status(415).json({ message: "Send a JSON request." });
  }
  next();
});
app.use(cors({ origin: [...allowedOrigins] }));
app.use(express.json({ limit: "32kb" }));
app.use((err, _req, res, _next) => {
  res.status(err.status === 413 ? 413 : 400).json({ message: "Check JSON format and request size." });
});
app.use((req, res, next) => {
  if (["POST", "PUT", "PATCH"].includes(req.method)) {
    const body = req.body;
    if (!body || Array.isArray(body) || Object.keys(body).length === 0 ||
        Object.entries(body).some(([key, value]) =>
          !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(key) ||
          (value !== null && typeof value === "object") ||
          (typeof value === "string" && value.length > 1024))) {
      return res.status(400).json({ message: "Invalid record fields." });
    }
    const allowed = req.path.startsWith("/api/customers")
      ? ["id", "name", "room", "email", "phone", "checkin", "gender", "address"]
      : ["customer", "room", "amount", "status"];
    req.body = Object.fromEntries(Object.entries(body).filter(([key]) => allowed.includes(key)));
    if (body.amount !== undefined && (!["string", "number"].includes(typeof body.amount) ||
        !Number.isFinite(Number(body.amount)) || Number(body.amount) <= 0)) {
      return res.status(400).json({ message: "Enter a positive amount." });
    }
  }
  next();
});



// File paths
const dataFolder = process.env.HOTEL_DATA_DIR || fs.mkdtempSync(path.join(os.tmpdir(), "hotel-tracker-"));
fs.mkdirSync(dataFolder, { recursive: true, mode: 0o700 });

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

for (const file of [customersFile, paymentsFile, activityFile]) {
    if (!fs.existsSync(file)) fs.writeFileSync(file, file === activityFile ? "" : "[]", { flag: "wx", mode: 0o600 });
}

const readJSON = (file) => {

    const data = fs.readFileSync(file, "utf8");

    const allowed = file === customersFile
        ? ["id", "name", "email", "room", "checkin", "gender", "phone", "address"]
        : ["id", "customer", "room", "amount", "status"];
    return JSON.parse(data || "[]").map(row =>
        Object.fromEntries(Object.entries(row).filter(([key]) => allowed.includes(key)))
    );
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

        const { id, name, email, room, checkin, gender, phone, address } = req.body;
        const customer = { id, name, email, room, checkin, gender, phone, address };

        customers.push(customer);

        writeJSON(
            customersFile,
            customers
        );

        addActivity("Customer registered");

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

        addActivity("Customer updated");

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

        addActivity("Customer deleted");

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

        addActivity("Payment added");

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

        addActivity("Payment updated");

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

        addActivity("Payment deleted");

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
                content: data.split("\n").filter(line => /^\[[^\]]+\] (Customer|Payment) (added|registered|updated|deleted)$/.test(line)).join("\n")
            });

        }
    );

});


// ========================================
// START SERVER
// ========================================

app.listen(PORT, "127.0.0.1", () => {

    console.log(
        `Server running on http://localhost:${PORT}`
    );

});