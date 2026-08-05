import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Box,
  Chip,
} from "@mui/material";

export default function ClientList() {
  const [clients, setClients] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/api/clients").then((res) => setClients(res.data));
  }, []);

  return (
    <Container>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6">Client Management</Typography>
        <Button
          variant="contained"
          onClick={() => navigate("/rm/clients/new")}
        >
          Add New Client
        </Button>
      </Box>

      {clients.map((client) => (
        <Card key={client.id} sx={{ mb: 2 }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="h6">{client.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {client.email}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {client.phone}
                </Typography>
              </Box>
              <Box>
                <Chip
                  label={client.industry}
                  size="small"
                  sx={{ mr: 1 }}
                />
                <Button
                  size="small"
                  onClick={() => navigate(`/rm/clients/${client.id}`)}
                >
                  View Details
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      ))}
    </Container>
  );
}
