
import { useEffect, useState } from "react";
import API from "./services/api";

function Repair() {
    const [customers, setCustomers] = useState([]);
    const [customerId, setCustomerId] = useState("");
    const [productName, setProductName] = useState("");
    const [issueDescription, setIssueDescription] = useState("");
    const [repairs, setRepairs] = useState([]);
    const [message, setMessage] = useState("");

    useEffect(() => {
        fetchCustomers();
        fetchRepairs();
    }, []);

    const fetchCustomers = async () => {
        try {
            const response = await API.get("/customers");
            setCustomers(response.data);
        } catch (error) {
            setMessage("Failed to load customers");
        }
    };

    const fetchRepairs = async () => {
        try {
            const response = await API.get("/repairs");
            setRepairs(response.data);
        } catch (error) {
            setMessage("Failed to load repairs");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await API.post(
                `/repairs?customerId=${customerId}`,
                { productName, issueDescription }
            );

            setMessage("Repair request created successfully!");

            setProductName("");
            setIssueDescription("");
            setCustomerId("");

            fetchRepairs();
        } catch (error) {
            setMessage("Failed to create repair request");
        }
    };

    return (
        <div>
            <h2>Repair Management</h2>

            <form onSubmit={handleSubmit}>
                <select
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    required
                >
                    <option value="">Select Customer</option>

                    {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                            {customer.name}
                        </option>
                    ))}
                </select>

                <input
                    type="text"
                    placeholder="Product Name"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    required
                />

                <textarea
                    placeholder="Describe the issue"
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    required
                />

                <button type="submit">Create Repair Request</button>
            </form>

            <p>{message}</p>

            <h3>Repair Requests</h3>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Customer</th>
                        <th>Product</th>
                        <th>Issue</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>
                    {repairs.map((repair) => (
                        <tr key={repair.id}>
                            <td>{repair.id}</td>
                            <td>{repair.customer?.name}</td>
                            <td>{repair.productName}</td>
                            <td>{repair.issueDescription}</td>
                            <td>{repair.status}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default Repair;
