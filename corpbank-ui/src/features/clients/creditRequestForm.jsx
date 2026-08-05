import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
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

export default function CreditRequestForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get("clientId");
  
  const [form, setForm] = useState({
    clientId: clientId || "",
    amount: "",
    purpose: "",
    term: "",
    collateral: "",
    description: "",
  });

  const [clients, setClients] = useState([]);

  useEffect(() => {
    // Fetch clients if not pre-selected
    if (!clientId) {
      api.get("/api/clients").then((res) => setClients(res.data));
    }
  }, [clientId]);

  const submit = async (e) => {
    e.preventDefault();
    
    try {
      await api.post("/api/credit-requests", form);
      alert("Credit request submitted successfully");
      navigate("/rm/credit-requests");
    } catch (error) {
      alert(error.response?.data?.message || "Error submitting credit request");
    }
  };

  return (
    <Container maxWidth="md">
      <Typography variant="h6" mb={3}>
        Create Credit Request
      </Typography>
      
      <Box component="form" onSubmit={submit}>
        {!clientId && (
          <FormControl fullWidth margin="normal">
            <InputLabel>Client</InputLabel>
            <Select
              value={form.clientId}
              onChange={(e) => setForm({ ...form, clientId: e.target.value })}
              required
            >
              {clients.map((client) => (
                <MenuItem key={client.id} value={client.id}>
                  {client.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        <TextField
          label="Request Amount"
          fullWidth
          margin="normal"
          type="number"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
          required
        />

        <TextField
          label="Purpose"
          fullWidth
          margin="normal"
          value={form.purpose}
          onChange={(e) => setForm({ ...form, purpose: e.target.value })}
          required
        />

        <FormControl fullWidth margin="normal">
          <InputLabel>Term (months)</InputLabel>
          <Select
            value={form.term}
            onChange={(e) => setForm({ ...form, term: e.target.value })}
            required
          >
            <MenuItem value="12">12 months</MenuItem>
            <MenuItem value="24">24 months</MenuItem>
            <MenuItem value="36">36 months</MenuItem>
            <MenuItem value="48">48 months</MenuItem>
            <MenuItem value="60">60 months</MenuItem>
          </Select>
        </FormControl>

        <TextField
          label="Collateral"
          fullWidth
          margin="normal"
          value={form.collateral}
          onChange={(e) => setForm({ ...form, collateral: e.target.value })}
        />

        <TextField
          label="Description"
          fullWidth
          margin="normal"
          multiline
          rows={4}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />

        <Box sx={{ mt: 2 }}>
          <Button type="submit" variant="contained" sx={{ mr: 2 }}>
            Submit Request
          </Button>
          <Button
            variant="outlined"
            onClick={() => navigate("/rm/credit-requests")}
          >
            Cancel
          </Button>
        </Box>
      </Box>
    </Container>
  );
}
