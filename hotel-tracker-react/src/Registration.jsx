import { useEffect, useState } from "react";

function Registration() {

    const [customers, setCustomers] = useState([]);

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        checkin: "",
        gender: "",
        room: "",
        address: ""
    });


    // =================================
    // Generate Customer ID
    // =================================

    const generateCustomerId = () => {

        return "CUS" +
            Math.floor(
                1000 + Math.random() * 9000
            );

    };


    // =================================
    // Generate Temporary PIN
    // =================================

    const generatePin = () => {

        return Math.floor(
            100000 + Math.random() * 900000
        );

    };


    // =================================
    // Load Customers
    // =================================

    const loadCustomers = async () => {

        try {

            const response = await fetch(
                "http://localhost:5000/api/customers"
            );

            const data = await response.json();

            setCustomers(data);

        } catch (error) {

            console.error(
                "Error loading customers:",
                error
            );

        }

    };


    // =================================
    // Load Customers on Page Load
    // =================================

    useEffect(() => {

        loadCustomers();

    }, []);


    // =================================
    // Handle Input
    // =================================

    const handleChange = (e) => {

        const { name, value } = e.target;

        setForm({
            ...form,
            [name]: value
        });

    };


    // =================================
    // Register Customer
    // =================================

    const registerCustomer = async () => {

        const name = form.name.trim();
        const email = form.email.trim();
        const phone = form.phone.trim();
        const address = form.address.trim();


        // Name validation

        if (name === "") {

            alert("Enter Customer Name");
            return;

        }

        if (!/^[A-Za-z ]+$/.test(name)) {

            alert(
                "Customer name should contain only letters and spaces."
            );

            return;

        }


        // Email validation

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

            alert("Enter Valid Email");

            return;

        }


        // Mobile validation

        if (!/^[6-9]\d{9}$/.test(phone)) {

            alert("Enter Valid Mobile Number");

            return;

        }


        // Check-in validation

        if (form.checkin === "") {

            alert("Select Check-in Date");

            return;

        }


        // Gender validation

        if (form.gender === "") {

            alert("Select Gender");

            return;

        }


        // Room validation

        if (form.room === "") {

            alert("Select Room Type");

            return;

        }


        // Address validation

        if (address === "") {

            alert("Enter Address");

            return;

        }


        // =================================
        // Customer Object
        // =================================

        const customer = {

            id: generateCustomerId(),

            pin: generatePin(),

            name,

            email,

            phone,

            checkin: form.checkin,

            gender: form.gender,

            room: form.room,

            address

        };


        // =================================
        // Send Customer to Node.js
        // =================================

        try {

            const response = await fetch(
                "http://localhost:5000/api/customers",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(customer)
                }
            );


            const data = await response.json();


            if (!response.ok) {

                alert(data.message);

                return;

            }


            alert(
                "Customer Registered Successfully!"
            );


            // Clear form

            setForm({
                name: "",
                email: "",
                phone: "",
                checkin: "",
                gender: "",
                room: "",
                address: ""
            });


            // Reload customers

            loadCustomers();


        } catch (error) {

            console.error(error);

            alert(
                "Unable to connect to server."
            );

        }

    };


    // =================================
    // Delete Customer
    // =================================

    const deleteCustomer = async (id) => {

        const confirmDelete =
            window.confirm(
                "Are you sure you want to delete this customer?"
            );


        if (!confirmDelete) {

            return;

        }


        try {

            const response = await fetch(
                `http://localhost:5000/api/customers/${id}`,
                {
                    method: "DELETE"
                }
            );


            const data =
                await response.json();


            alert(data.message);


            loadCustomers();


        } catch (error) {

            console.error(error);

        }

    };


    // =================================
    // UI
    // =================================

    return (

        <section>

            {/* ============================
                Customer Registration
            ============================ */}

            <div className="card">

                <h2 className="card-title">
                    Customer Registration
                </h2>


                <div className="form-grid">

                    {/* Customer Name */}

                    <div className="form-group">

                        <label className="form-label">
                            Customer Name
                        </label>

                        <input
                            className="form-control"
                            type="text"
                            name="name"
                            placeholder="Enter customer name"
                            value={form.name}
                            onChange={(e) => {

                                const value =
                                    e.target.value.replace(
                                        /[^A-Za-z ]/g,
                                        ""
                                    );

                                setForm({
                                    ...form,
                                    name: value
                                });

                            }}
                        />

                    </div>


                    {/* Email */}

                    <div className="form-group">

                        <label className="form-label">
                            Email Address
                        </label>

                        <input
                            className="form-control"
                            type="email"
                            name="email"
                            placeholder="customer@email.com"
                            value={form.email}
                            onChange={handleChange}
                        />

                    </div>


                    {/* Mobile */}

                    <div className="form-group">

                        <label className="form-label">
                            Mobile Number
                        </label>

                        <input
                            className="form-control"
                            type="tel"
                            name="phone"
                            placeholder="10-digit mobile number"
                            maxLength="10"
                            value={form.phone}
                            onChange={(e) => {

                                const value =
                                    e.target.value.replace(
                                        /[^0-9]/g,
                                        ""
                                    );

                                setForm({
                                    ...form,
                                    phone: value
                                });

                            }}
                        />

                    </div>


                    {/* Check-in */}

                    <div className="form-group">

                        <label className="form-label">
                            Check-in Date
                        </label>

                        <input
                            className="form-control"
                            type="date"
                            name="checkin"
                            value={form.checkin}
                            onChange={handleChange}
                        />

                    </div>


                    {/* Gender */}

                    <div className="form-group">

                        <label className="form-label">
                            Gender
                        </label>

                        <select
                            className="form-control"
                            name="gender"
                            value={form.gender}
                            onChange={handleChange}
                        >

                            <option value="">
                                Select Gender
                            </option>

                            <option value="Male">
                                Male
                            </option>

                            <option value="Female">
                                Female
                            </option>

                            <option value="Other">
                                Other
                            </option>

                        </select>

                    </div>


                    {/* Room */}

                    <div className="form-group">

                        <label className="form-label">
                            Room Type
                        </label>

                        <select
                            className="form-control"
                            name="room"
                            value={form.room}
                            onChange={handleChange}
                        >

                            <option value="">
                                Select Room Type
                            </option>

                            <option value="Standard">
                                Standard
                            </option>

                            <option value="Deluxe">
                                Deluxe
                            </option>

                            <option value="Suite">
                                Suite
                            </option>

                        </select>

                    </div>


                    {/* Address */}

                    <div className="form-group full">

                        <label className="form-label">
                            Address
                        </label>

                        <textarea
                            className="form-control"
                            name="address"
                            placeholder="Enter customer address"
                            value={form.address}
                            onChange={handleChange}
                        />

                    </div>

                </div>


                {/* Register Button */}

                <div className="button-row">

                    <button
                        className="btn btn-primary"
                        onClick={registerCustomer}
                    >
                        Register Customer
                    </button>

                </div>

            </div>


            {/* ============================
                Registered Customers
            ============================ */}

            <div className="table-card">

                <div className="table-header">

                    <h2>
                        Registered Customers
                    </h2>

                </div>


                <div className="table-wrapper">

                    <table className="data-table">

                        <thead>

                            <tr>

                                <th>
                                    Customer ID
                                </th>

                                <th>
                                    Name
                                </th>

                                <th>
                                    Email
                                </th>

                                <th>
                                    Phone
                                </th>

                                <th>
                                    Room
                                </th>

                                <th>
                                    Check-in
                                </th>

                                <th>
                                    Action
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            {customers.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan="7"
                                        className="empty-state"
                                    >
                                        No registered customers
                                    </td>

                                </tr>

                            ) : (

                                customers.map(
                                    (customer) => (

                                        <tr
                                            key={customer.id}
                                        >

                                            <td>
                                                {customer.id}
                                            </td>

                                            <td>
                                                {customer.name}
                                            </td>

                                            <td>
                                                {customer.email}
                                            </td>

                                            <td>
                                                {customer.phone}
                                            </td>

                                            <td>
                                                {customer.room}
                                            </td>

                                            <td>
                                                {customer.checkin}
                                            </td>

                                            <td>

                                                <button
                                                    className="btn btn-danger"
                                                    onClick={() =>
                                                        deleteCustomer(
                                                            customer.id
                                                        )
                                                    }
                                                >
                                                    Delete
                                                </button>

                                            </td>

                                        </tr>

                                    )
                                )

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

        </section>

    );

}

export default Registration;