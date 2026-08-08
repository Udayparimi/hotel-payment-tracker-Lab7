import { useEffect, useState } from "react";

function Payments() {
    const [payments, setPayments] = useState([]);
    const [form, setForm] = useState({
        customer: "",
        room: "",
        amount: "",
        status: "Pending"
    });
    const [editingId, setEditingId] = useState(null);

    const loadPayments = async () => {
        try {
            const response = await fetch("http://localhost:5000/api/payments");
            const data = await response.json();
            setPayments(data);
        } catch (error) {
            console.error("Error loading payments:", error);
        }
    };

    useEffect(() => {
        loadPayments();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm({
            ...form,
            [name]: value
        });
    };

    const savePayment = async () => {
        const customer = form.customer.trim();
        const room = form.room.trim();

        if (customer === "") {
            alert("Enter Customer Name");
            return;
        }

        if (room === "") {
            alert("Enter Room Number");
            return;
        }

        if (form.amount === "" || Number(form.amount) <= 0) {
            alert("Enter a valid payment amount");
            return;
        }

        const payment = {
            customer,
            room,
            amount: Number(form.amount),
            status: form.status
        };

        try {
            const url = editingId
                ? `http://localhost:5000/api/payments/${editingId}`
                : "http://localhost:5000/api/payments";

            const method = editingId ? "PUT" : "POST";

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payment)
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert(data.message);

            setForm({
                customer: "",
                room: "",
                amount: "",
                status: "Pending"
            });

            setEditingId(null);
            loadPayments();
        } catch (error) {
            console.error(error);
            alert("Unable to connect to server.");
        }
    };

    const editPayment = (payment) => {
        setForm({
            customer: payment.customer,
            room: payment.room,
            amount: payment.amount,
            status: payment.status
        });

        setEditingId(payment.id);
    };

    const deletePayment = async (id) => {
        if (!window.confirm("Are you sure you want to delete this payment?")) {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/api/payments/${id}`,
                {
                    method: "DELETE"
                }
            );

            const data = await response.json();
            alert(data.message);
            loadPayments();
        } catch (error) {
            console.error(error);
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm({
            customer: "",
            room: "",
            amount: "",
            status: "Pending"
        });
    };

    return (
        <section className="payment-page">
            <div className="payment-heading">
                <div>
                    <span className="section-eyebrow">PAYMENT MANAGEMENT</span>
                    <h2>Hotel Payments</h2>
                    <p>Manage customer payment records and transactions.</p>
                </div>
            </div>

            <div className="card">
                <h2 className="card-title">
                    {editingId ? "Update Payment" : "Add Payment"}
                </h2>

                <div className="form-grid">
                    <div className="form-group">
                        <label className="form-label">Customer Name</label>
                        <input
                            className="form-control"
                            type="text"
                            name="customer"
                            placeholder="Enter customer name"
                            value={form.customer}
                            onChange={(e) => {
                                const value = e.target.value.replace(/[^A-Za-z ]/g, "");
                                setForm({ ...form, customer: value });
                            }}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Room Number</label>
                        <input
                            className="form-control"
                            type="text"
                            name="room"
                            placeholder="Enter room number"
                            value={form.room}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Payment Amount</label>
                        <input
                            className="form-control"
                            type="number"
                            name="amount"
                            min="1"
                            placeholder="Enter payment amount"
                            value={form.amount}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Payment Status</label>
                        <select
                            className="form-control"
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                        >
                            <option value="Pending">Pending</option>
                            <option value="Paid">Paid</option>
                        </select>
                    </div>
                </div>

                <div className="button-row">
                    <button className="btn btn-primary" onClick={savePayment}>
                        {editingId ? "Update Payment" : "Save Payment"}
                    </button>

                    {editingId && (
                        <button className="btn btn-secondary" onClick={cancelEdit}>
                            Cancel
                        </button>
                    )}
                </div>
            </div>

            <div className="table-card">
                <div className="table-header">
                    <div>
                        <span className="section-eyebrow">TRANSACTIONS</span>
                        <h2>Payment Records</h2>
                    </div>
                    <span className="record-count">
                        {payments.length} Records
                    </span>
                </div>

                <div className="table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Customer</th>
                                <th>Room</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {payments.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="empty-state">
                                        No payment records found
                                    </td>
                                </tr>
                            ) : (
                                payments.map((payment) => (
                                    <tr key={payment.id}>
                                        <td>{payment.customer}</td>
                                        <td>{payment.room}</td>
                                        <td>₹{payment.amount}</td>
                                        <td>
                                            <span className={payment.status === "Paid" ? "badge badge-paid" : "badge badge-pending"}>
                                                {payment.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    className="btn btn-secondary"
                                                    onClick={() => editPayment(payment)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="btn btn-danger"
                                                    onClick={() => deletePayment(payment.id)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}

export default Payments;