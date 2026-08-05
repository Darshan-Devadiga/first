import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import {
  Container,
  Typography,
  TextField,
  Button,
  Box,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";

export default function ClientForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    industry: "",
    revenue: "",
    employees: "",
    address: "",
  });

  const submit = async (e) => {
    e.preventDefault();
    
    try {
      await api.post("/api/rm/clients", form);
      alert("Client created successfully");
      navigate("/rm/clients");
    } catch (error) {
      alert(error.response?.data?.message || "Error creating client");
    }
  };

  return (
    <Container maxWidth="md">
      <Typography variant="h6" mb={3}>
        {form.id ? "Edit Client" : "Add New Client"}
      </Typography>
      
      <Box component="form" onSubmit={submit}>
        <TextField
          label="Client Name"
          fullWidth
          margin="normal"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />

        <TextField
          label="Email"
          type="email"
          fullWidth
          margin="normal"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />

        <TextField
          label="Phone"
          fullWidth
          margin="normal"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          required
        />

        <FormControl fullWidth margin="normal">
          <InputLabel>Industry</InputLabel>
          <Select
            value={form.industry}
            onChange={(e) => setForm({ ...form, industry: e.target.value })}
            required
          >
            <MenuItem value="Technology">Technology</MenuItem>
            <MenuItem value="Manufacturing">Manufacturing</MenuItem>
            <MenuItem value="Healthcare">Healthcare</MenuItem>
            <MenuItem value="Finance">Finance</MenuItem>
            <MenuItem value="Retail">Retail</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </Select>
        </FormControl>

        <TextField
          label="Annual Revenue"
          fullWidth
          margin="normal"
          type="number"
          value={form.revenue}
          onChange={(e) => setForm({ ...form, revenue: e.target.value })}
          required
        />

        <TextField
          label="Number of Employees"
          fullWidth
          margin="normal"
          type="number"
          value={form.employees}
          onChange={(e) => setForm({ ...form, employees: e.target.value })}
          required
        />

        <TextField
          label="Address"
          fullWidth
          margin="normal"
          multiline
          rows={3}
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
        />

        <Box sx={{ mt: 2 }}>
          <Button type="submit" variant="contained" sx={{ mr: 2 }}>
            Save Client
          </Button>
          <Button
            variant="outlined"
            onClick={() => navigate("/rm/clients")}
          >
            Cancel
          </Button>
        </Box>
      </Box>
    </Container>
  );
}
