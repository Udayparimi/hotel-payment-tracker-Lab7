const apiOrigin = import.meta.env.PROD ? "" : "http://127.0.0.1:5000";
import { useEffect, useState } from "react";

function Payments() {
    const [loadState, setLoadState] = useState("loading");
    const [payments, setPayments] = useState([]);
    const [state, setState] = useState("All");
    const [sort, setSort] = useState("entry");
    const [term, setTerm] = useState("");
    const matchingPayments = payments.filter(payment => (state === "All" || state === payment.status) &&
        [payment.customer, payment.room, payment.status].some(value =>
            String(value ?? "").toLowerCase().includes(term.trim().toLowerCase()))
    );
    if (sort === "amount") matchingPayments.sort((a,b) => Number(b.amount)-Number(a.amount));
    if (sort === "guest") matchingPayments.sort((a,b) => String(a.customer).localeCompare(String(b.customer)));
    const [form, setForm] = useState({
        customer: "",
        room: "",
        amount: "",
        status: "Pending"
    });
    const [editingId, setEditingId] = useState(null);

    const loadPayments = async () => {
        setLoadState("loading");
        try {
            const response = await fetch(apiOrigin + "/api/payments");
            const data = await response.json();
            if (!response.ok || !Array.isArray(data)) throw new Error("Invalid records");
            setPayments(data);
            setLoadState("ready");
        } catch (error) {
            setLoadState("error");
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
                ? `${apiOrigin}/api/payments/${editingId}`
                : apiOrigin + "/api/payments";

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
                `${apiOrigin}/api/payments/${id}`,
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
                    <p>Private local demo · Use fictional guest details.</p>
                </div>
            </div>

            <details className="card" key={editingId || "new"} open={!!editingId}>
                <summary>＋ {editingId ? "Edit the selected payment" : "New payment"}</summary>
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
            </details>
            <div className="table-card">
                <div className="table-header">
                    <div>
                        <span className="section-eyebrow">TRANSACTIONS</span>
                        <h2>Payment Records</h2>
                    </div>
                    <span className="record-count">
                        {matchingPayments.length} Records
                    </span>
                </div>

                <input type="search" aria-label="Search payments" placeholder="Guest, room or status"
                    value={term} onChange={event => setTerm(event.target.value)} />
                <select aria-label="Status" value={state} onChange={e => setState(e.target.value)}>
                    <option>All</option><option>Paid</option><option>Pending</option>
                </select>
                <select aria-label="Order" value={sort} onChange={e => setSort(e.target.value)}>
                    <option value="entry">Entry order</option><option value="amount">Largest first</option>
                    <option value="guest">Guest A–Z</option>
                </select>
                {loadState === "error" ? <p role="alert">Payments unavailable. <button onClick={loadPayments}>Retry</button></p> :
                  loadState === "loading" ? <p role="status">Updating payments…</p> : <PaymentSummary rows={matchingPayments} />}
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
                            {matchingPayments.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="empty-state">
                                        No payment records found
                                    </td>
                                </tr>
                            ) : (
                                matchingPayments.map((payment) => (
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
function PaymentSummary({ rows }) {
  const totals = { Paid: [0, 0], Pending: [0, 0] };
  for (const row of rows) {
    if (!Object.hasOwn(totals, row.status)) continue;
    const cents = Math.round(Number(row.amount) * 100);
    if (!Number.isSafeInteger(cents)) continue;
    totals[row.status][0]++;
    totals[row.status][1] += cents;
  }
  const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
  function download() {
    const lines = Object.entries(totals).map(([status, [count, cents]]) =>
      [status, count, (cents / 100).toFixed(2)].join(","));
    const url = URL.createObjectURL(new Blob(["Status,Records,INR\r\n" + lines.join("\r\n")], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "payment-totals.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <section aria-label="Filtered totals" style={{display:"flex", flexWrap:"wrap", gap:16,
      padding:18, margin:"16px 0", borderRadius:14, background:"#163537", color:"#f3fffc", alignItems:"center"}}>
      <span role="status">{rows.length} records · Collected {currency.format(totals.Paid[1] / 100)}
        {" · "}Pending {currency.format(totals.Pending[1] / 100)} · Billed {currency.format((totals.Paid[1]+totals.Pending[1]) / 100)}</span>
      <button type="button" onClick={download} disabled={!rows.length}
        style={{marginLeft:"auto", background:"#c5eadb", color:"#15342f", borderRadius:8,
          padding:"9px 15px", fontWeight:600, cursor:rows.length ? "pointer" : "default"}}>
        Download totals
      </button>
    </section>
  );
}
