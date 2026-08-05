import { useState } from "react";
import { Container, Typography, Button, Box, TextField, Paper, Alert } from "@mui/material";
import { checkUserStatus, activateUser, listAllUsers } from "../utils/userUtils";

// Create/activate admin user
const createAdminUser = async () => {
  try {
    const response = await fetch('http://localhost:8080/api/public/create-admin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    const data = await response.text();
    return data;
  } catch (error) {
    console.error("Error creating admin:", error);
    return "Error creating admin: " + error.message;
  }
};

export default function UserManagement() {
  const [username, setUsername] = useState("admin");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCheckUser = async () => {
    setLoading(true);
    const status = await checkUserStatus(username);
    setResult(status);
    setLoading(false);
  };

  const handleActivateUser = async () => {
    setLoading(true);
    const activationResult = await activateUser(username);
    setResult(activationResult);
    setLoading(false);
  };

  const handleListUsers = async () => {
    setLoading(true);
    const users = await listAllUsers();
    setResult(users);
    setLoading(false);
  };

  const handleCreateAdmin = async () => {
    setLoading(true);
    const adminResult = await createAdminUser();
    setResult(adminResult);
    setLoading(false);
  };

  const handleCleanupDuplicates = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/public/cleanup-duplicates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const data = await response.text();
      setResult(data);
    } catch (error) {
      setResult("Error cleaning duplicates: " + error.message);
    }
    setLoading(false);
  };

  return (
    <Container maxWidth="md">
      <Paper sx={{ p: 4, mt: 4 }}>
        <Typography variant="h4" mb={3}>
          User Management Utility
        </Typography>
        
        <Box mb={3}>
          <TextField
            fullWidth
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            margin="normal"
          />
        </Box>

        <Box display="flex" gap={2} mb={3} flexWrap="wrap">
          <Button 
            variant="outlined" 
            onClick={handleCheckUser}
            disabled={loading}
          >
            Check User Status
          </Button>
          <Button 
            variant="contained" 
            onClick={handleActivateUser}
            disabled={loading}
            color="success"
          >
            Activate User
          </Button>
          <Button 
            variant="outlined" 
            onClick={handleListUsers}
            disabled={loading}
            color="info"
          >
            List All Users
          </Button>
          <Button 
            variant="contained" 
            onClick={handleCreateAdmin}
            disabled={loading}
            color="warning"
          >
            Create/Reset Admin
          </Button>
          <Button 
            variant="contained" 
            onClick={handleCleanupDuplicates}
            disabled={loading}
            color="error"
          >
            Cleanup Duplicates
          </Button>
        </Box>

        {result && (
          <Alert severity="info" sx={{ mt: 2 }}>
            <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
              {result}
            </pre>
          </Alert>
        )}

        <Box mt={3}>
          <Typography variant="body2" color="text.secondary">
            <strong>Default Users:</strong>
            <br />• admin (ADMIN) - admin123
            <br />• rmuser (RM) - rm123
            <br />• analyst (ANALYST) - analyst123
            <br />• newanalyst (ANALYST) - analyst123
            <br />• newrm (RM) - rm123
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}
