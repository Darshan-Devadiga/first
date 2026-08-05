import DashboardLayout from "../components/DashboardLayout";
import { Outlet, useNavigate } from "react-router-dom";
import { Button, Stack, Typography, Box, Card, CardContent, Chip, List, ListItem, ListItemText, ListItemButton, Divider, Alert } from "@mui/material";
import { useEffect, useState } from "react";
import api from "../api/axios";
import { useSelector } from "react-redux";

export default function AnalystDashboardSimple() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    total: 0
  });
  const [recentRequests, setRecentRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    setLoading(true);
    api.get("/api/credit-requests").then((res) => {
      const requests = res.data;
      setStats({
        pending: requests.filter((r) => r.status === "PENDING").length,
        approved: requests.filter((r) => r.status === "APPROVED").length,
        rejected: requests.filter((r) => r.status === "REJECTED").length,
        total: requests.length
      });
      
      // Get recent 5 pending requests for quick review
      setRecentRequests(
        requests
          .filter(r => r.status === "PENDING")
          .slice(0, 5)
      );
      setLoading(false);
    }).catch(err => {
      console.error("Error fetching credit requests:", err);
      setLoading(false);
    });
  }, []);

  return (
    <DashboardLayout title={`Analyst Dashboard - Welcome ${user?.username}`}>
      <Box mb={4}>
        <Stack direction="row" spacing={2} mb={3}>
          <Button 
            variant="contained" 
            onClick={() => navigate("/analyst/credit-requests")}
          >
            View All Requests
          </Button>
          <Button 
            variant="outlined" 
            onClick={() => window.location.reload()}
          >
            Refresh Dashboard
          </Button>
        </Stack>

        {/* Statistics Cards */}
        <Box display="flex" gap={2} mb={4}>
          <Card sx={{ flex: 1, backgroundColor: "#fff3e0" }}>
            <CardContent>
              <Typography variant="h4" color="#f57c00">
                {stats.pending}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Pending Review
              </Typography>
            </CardContent>
          </Card>
          
          <Card sx={{ flex: 1, backgroundColor: "#e8f5e8" }}>
            <CardContent>
              <Typography variant="h4" color="#2e7d32">
                {stats.approved}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Approved
              </Typography>
            </CardContent>
          </Card>
          
          <Card sx={{ flex: 1, backgroundColor: "#ffebee" }}>
            <CardContent>
              <Typography variant="h4" color="#c62828">
                {stats.rejected}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Rejected
              </Typography>
            </CardContent>
          </Card>
          
          <Card sx={{ flex: 1, backgroundColor: "#f3e5f5" }}>
            <CardContent>
              <Typography variant="h4" color="#7b1fa2">
                {stats.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Requests
              </Typography>
            </CardContent>
          </Card>
        </Box>

        {/* Quick Review Section */}
        {recentRequests.length > 0 && (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" mb={2} color="primary">
                📋 Quick Review - Pending Requests
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Click on any request to review and update status
              </Typography>
              
              <List>
                {recentRequests.map((request, index) => (
                  <div key={request.id}>
                    <ListItemButton 
                      onClick={() => navigate(`/analyst/credit-requests/${request.id}`)}
                      sx={{
                        border: '1px solid #e0e0e0',
                        borderRadius: 1,
                        mb: 1,
                        '&:hover': {
                          backgroundColor: '#f5f5f5',
                          border: '1px solid #1976d2'
                        }
                      }}
                    >
                      <ListItemText
                        primary={
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="body1" fontWeight="medium">
                              ${request.requestAmount?.toLocaleString()}
                            </Typography>
                            <Chip 
                              label={request.status} 
                              color="warning" 
                              size="small"
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {request.purpose}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Client: {request.clientName} • {new Date(request.createdAt).toLocaleDateString()}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItemButton>
                    {index < recentRequests.length - 1 && <Divider />}
                  </div>
                ))}
              </List>
              
              <Box mt={2}>
                <Button 
                  variant="outlined" 
                  onClick={() => navigate("/analyst/credit-requests")}
                  sx={{ mr: 2 }}
                >
                  View All Requests
                </Button>
                <Button 
                  variant="contained"
                  onClick={() => navigate("/analyst/credit-requests?status=PENDING")}
                >
                  Review All Pending
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}

        {stats.pending > 0 && (
          <Card sx={{ backgroundColor: "#fff8e1", border: "1px solid #ffecb3" }}>
            <CardContent>
              <Typography variant="h6" color="#f57c00" mb={2}>
                Pending Reviews
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                You have {stats.pending} credit request{stats.pending > 1 ? 's' : ''} pending review.
                Click "View All Requests" to start reviewing.
              </Typography>
              <Button 
                variant="contained" 
                onClick={() => navigate("/analyst/credit-requests")}
              >
                Start Reviewing
              </Button>
            </CardContent>
          </Card>
        )}
      </Box>

      <Outlet />
    </DashboardLayout>
  );
}
