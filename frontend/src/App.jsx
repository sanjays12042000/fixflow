
import { useEffect, useState } from "react";
import API from "./services/api";

function App() {
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const [customers, setCustomers] = useState([]);
  const [message, setMessage] = useState("");

  // Get all customers from backend
  const fetchCustomers = async () => {
    try {
      const response = await API.get("/customers");
      setCustomers(response.data);
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  // Load customers when page opens
  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleChange = (e) => {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value
    });
  };

  // Register customer
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await API.post("/customers", customer);

      setMessage("Customer registered successfully!");

      setCustomer({
        name: "",
        email: "",
        phone: ""
      });

      fetchCustomers();

    } catch (error) {
      setMessage("Registration failed!");
      console.error(error);
    }
  };

  const deleteCustomer = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this customer?"
  );

  if (!confirmDelete) return;

  try {
    await API.delete(`/customers/${id}`);
    setMessage("Customer deleted successfully!");
    fetchCustomers();
  } catch (error) {
    setMessage("Failed to delete customer!");
    console.error(error);
  }
};

  return (
    <div style={{ padding: "30px" }}>
      <h1>FixFlow</h1>
      <h2>Customer Registration</h2>

      <form onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Enter Name"
          value={customer.name}
          onChange={handleChange}
          required
        />

        <br /><br />

        <input
          name="email"
          type="email"
          placeholder="Enter Email"
          value={customer.email}
          onChange={handleChange}
          required
        />

        <br /><br />

        <input
          name="phone"
          placeholder="Enter Phone"
          value={customer.phone}
          onChange={handleChange}
          required
        />

        <br /><br />

        <button type="submit">Register Customer</button>
      </form>

      <p>{message}</p>

      <hr />

      <h2>Customer List</h2>

      <button onClick={fetchCustomers}>
        Refresh Customers
      </button>

      <table border="1" cellPadding="10" cellSpacing="0">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
          </tr>
        </thead>

        <tbody>
          {customers.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.name}</td>
              <td>{c.email}</td>
              <td>{c.phone}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {customers.length === 0 && (
        <p>No customers found.</p>
      )}
    </div>
  ); 
}

export default App;
