# Hotel Payment Tracker

A full-stack hotel management application developed using React, Node.js, Express.js, and the Node.js File System module.

The application manages customer registrations, hotel payments, and system activity logs using JSON files and a log file for persistent data storage.

## Features

- Customer registration
- Customer validation
- Customer data storage using JSON files
- Payment management
- Add, view, update, and delete payments
- Activity logging
- Node.js File System operations
- React-based user interface
- REST API using Express.js
- Responsive hotel management dashboard

## Technologies Used

- React.js
- JavaScript
- Node.js
- Express.js
- HTML5
- CSS3
- REST API
- Node.js File System (`fs`)
- JSON
- Vite

## Project Structure

```text
hotel-payment-tracker/
│
├── server/
│   ├── data/
│   │   ├── customers.json
│   │   ├── payments.json
│   │   └── activity.log
│   └── server.js
│
├── src/
│   ├── ActivityLog.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── Payments.jsx
│   ├── Registration.jsx
│   ├── index.css
│   └── main.jsx
│
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
