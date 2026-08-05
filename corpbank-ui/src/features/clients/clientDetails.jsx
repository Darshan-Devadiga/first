import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import {
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Box,
  Chip,
  Grid,
} from "@mui/material";

export default function ClientDetails() {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [creditRequests, setCreditRequests] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch client details
    api.get(`/api/clients/${id}`).then((res) => setClient(res.data));
    
    // Fetch client's credit requests
    api.get(`/api/credit-requests?clientId=${id}`).then((res) => setCreditRequests(res.data));
  }, [id]);

  if (!client) return <Typography>Loading...</Typography>;

  return (
    <Container>
      <Box mb={3}>
        <Button variant="outlined" onClick={() => navigate("/rm/clients")}>
          Back to Clients
        </Button>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h5" mb={2}>
            Client Details
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="body1">
                <strong>Name:</strong> {client.name}
              </Typography>
              <Typography variant="body1">
                <strong>Email:</strong> {client.email}
              </Typography>
              <Typography variant="body1">
                <strong>Phone:</strong> {client.phone}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body1">
                <strong>Industry:</strong> {client.industry}
              </Typography>
              <Typography variant="body1">
                <strong>Revenue:</strong> ${client.revenue?.toLocaleString()}
              </Typography>
              <Typography variant="body1">
                <strong>Employees:</strong> {client.employees}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" mb={2}>
            Credit Requests
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate(`/rm/credit-requests/new?clientId=${id}`)}
            sx={{ mb: 2 }}
          >
            Create Credit Request
          </Button>

          {creditRequests.map((request) => (
            <Card key={request.id} sx={{ mb: 2, bgcolor: "grey.50" }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="h6">
                      ${request.amount?.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {request.purpose}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Status: {request.status}
                    </Typography>
                  </Box>
                  <Chip
                    label={request.status}
                    color={
                      request.status === "APPROVED"
                        ? "success"
                        : request.status === "REJECTED"
                        ? "error"
                        : "warning"
                    }
                  />
                </Box>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>
    </Container>
  );
}
