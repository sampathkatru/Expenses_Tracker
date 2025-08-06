import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:8080/api/expenses';

function App() {
  const [expenses, setExpenses] = useState([]);
  // State for managing the form, either for adding or editing
  const [formData, setFormData] = useState({ description: '', amount: '', category: 'Food' });
  // State to track if we are in "edit mode"
  const [isEditing, setIsEditing] = useState(false);
  // State to store the ID of the expense being edited
  const [currentExpenseId, setCurrentExpenseId] = useState(null);

  useEffect(() => {
    getExpenses();
  }, []);

  const getExpenses = async () => {
    try {
      const response = await axios.get(API_URL);
      setExpenses(response.data);
    } catch (error) {
      console.error("Error fetching expenses", error);
    }
  };

  // Handle input changes for the form
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Reset form to its initial "add" state
  const resetForm = () => {
    setIsEditing(false);
    setCurrentExpenseId(null);
    setFormData({ description: '', amount: '', category: 'Food' });
  };

  // Main submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.description || !formData.amount) {
      alert("Please enter both description and amount.");
      return;
    }

    // If in "edit mode", call update logic, otherwise call add logic
    if (isEditing) {
      await handleUpdateExpense();
    } else {
      await handleAddExpense();
    }
  };

  const handleAddExpense = async () => {
    const newExpense = { ...formData, amount: parseFloat(formData.amount) };
    try {
      await axios.post(API_URL, newExpense);
      getExpenses();
      resetForm();
    } catch (error) {
      console.error("Error adding expense", error);
    }
  };

  const handleUpdateExpense = async () => {
    const updatedExpense = { ...formData, amount: parseFloat(formData.amount) };
    try {
      await axios.put(`${API_URL}/${currentExpenseId}`, updatedExpense);
      getExpenses();
      resetForm();
    } catch (error) {
      console.error("Error updating expense", error);
    }
  };

  // Set up the form for editing when an "Edit" button is clicked
  const handleEditClick = (expense) => {
    setIsEditing(true);
    setCurrentExpenseId(expense.id);
    setFormData({
      description: expense.description,
      amount: expense.amount,
      category: expense.category
    });
  };

  const handleDeleteExpense = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      getExpenses();
    } catch (error) {
      console.error("Error deleting expense", error);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Expense Tracker</h1>
      </header>
      <main>
        {/* The form now uses a single submit handler */}
        <form onSubmit={handleSubmit} className="expense-form">
          <h2>{isEditing ? 'Edit Expense' : 'Add New Expense'}</h2>

          <div className="form-group">
            <input
              type="text"
              name="description"
              placeholder="Expense Description"
              value={formData.description}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group">
            <input
              type="number"
              name="amount"
              placeholder="Amount"
              value={formData.amount}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group">
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
            >
              <option value="Food">Food</option>
              <option value="Transport">Transport</option>
              <option value="Utilities">Utilities</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-buttons">
            <button type="submit">{isEditing ? 'Update Expense' : 'Add Expense'}</button>
            {isEditing && <button type="button" onClick={resetForm}>Cancel</button>}
          </div>
        </form>


        <div className="expense-list">
          <h2>Expenses</h2>
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Amount</th>
                <th>Category</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id}>
                  <td>{expense.description}</td>
                  <td>${expense.amount.toFixed(2)}</td>
                  <td>{expense.category}</td>
                  <td className="action-buttons">
                    <button onClick={() => handleEditClick(expense)} className="edit-btn">
                      Edit
                    </button>
                    <button onClick={() => handleDeleteExpense(expense.id)} className="delete-btn">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

export default App;