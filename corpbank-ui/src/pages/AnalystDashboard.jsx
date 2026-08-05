import DashboardLayout from "../components/DashboardLayout";
import { Outlet, useNavigate } from "react-router-dom";
import { Button, Stack, Typography, Box, Card, CardContent, Paper, Chip } from "@mui/material";
import { useEffect, useState } from "react";
import api from "../api/axios";
import { useSelector } from "react-redux";

export default function AnalystDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    total: 0
  });
  const [recentRequests, setRecentRequests] = useState([]);
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    // Fetch stats
    api.get("/api/credit-requests").then(res => {
      const requests = res.data;
      setStats({
        pending: requests.filter((r) => r.status === "PENDING").length,
        approved: requests.filter((r) => r.status === "APPROVED").length,
        rejected: requests.filter((r) => r.status === "REJECTED").length,
        total: requests.length
      });
      
      // Get recent 5 requests
      setRecentRequests(requests.slice(0, 5));
    });
  }, []);

  return (
    <DashboardLayout title={`Analyst Dashboard - Welcome ${user?.username}`}>
      <Box mb={4}>
        <Stack direction="row" spacing={2} mb={3}>
          <Button 
            variant="contained" 
            onClick={() => navigate("/analyst/credit-requests")}
            sx={{ backgroundColor: '#1976d2', '&:hover': { backgroundColor: '#1565c0' } }}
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
          <Card sx={{ 
            flex: 1, 
            backgroundColor: "#fff3e0", 
            border: "2px solid #ffb74d",
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
            }
          }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="#f57c00" sx={{ fontWeight: 'bold' }}>
                {stats.pending}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Pending Review
              </Typography>
              {stats.pending > 0 && (
                <Button 
                  size="small" 
                  sx={{ mt: 1 }}
                  onClick={() => navigate("/analyst/credit-requests?status=PENDING")}
                >
                  Review Now
                </Button>
              )}
            </CardContent>
          </Card>
          
          <Card sx={{ 
            flex: 1, 
            backgroundColor: "#e8f5e8", 
            border: "2px solid #81c784",
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
            }
          }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="#2e7d32" sx={{ fontWeight: 'bold' }}>
                {stats.approved}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Approved
              </Typography>
            </CardContent>
          </Card>
          
          <Card sx={{ 
            flex: 1, 
            backgroundColor: "#ffebee", 
            border: "2px solid #e57373",
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
            }
          }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="#c62828" sx={{ fontWeight: 'bold' }}>
                {stats.rejected}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Rejected
              </Typography>
            </CardContent>
          </Card>
          
          <Card sx={{ 
            flex: 1, 
            backgroundColor: "#f3e5f5", 
            border: "2px solid #ba68c8",
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
            }
          }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="#7b1fa2" sx={{ fontWeight: 'bold' }}>
                {stats.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Requests
              </Typography>
            </CardContent>
          </Card>
        </Box>

        {/* Recent Requests Section */}
        {recentRequests.length > 0 && (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" mb={2} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                Recent Credit Requests
                <Chip 
                  label={recentRequests.length} 
                  size="small" 
                  color="primary" 
                />
              </Typography>
              
              {recentRequests.map((request) => (
                <Box 
                  key={request.id} 
                  sx={{ 
                    p: 2, 
                    mb: 1, 
                    border: '1px solid #e0e0e0', 
                    borderRadius: 1,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: '#f5f5f5',
                      transform: 'translateX(4px)',
                    }
                  }}
                  onClick={() => navigate(`/analyst/credit-requests/${request.id}`)}
                >
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                        ${request.amount?.toLocaleString()}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {request.purpose}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Client: {request.clientName}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Chip
                        label={request.status}
                        size="small"
                        color={
                          request.status === "APPROVED"
                            ? "success"
                            : request.status === "REJECTED"
                            ? "error"
                            : "warning"
                        }
                        sx={{ mb: 1 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(request.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              ))}
              
              <Button 
                variant="outlined" 
                onClick={() => navigate("/analyst/credit-requests")}
                sx={{ mt: 2 }}
              >
                View All Requests
              </Button>
            </CardContent>
          </Card>
        )}

        {stats.pending > 0 && (
          <Card sx={{ backgroundColor: "#fff8e1", border: "1px solid #ffecb3" }}>
            <CardContent>
              <Typography variant="h6" color="#f57c00" mb={2}>
                📋 Pending Reviews
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                You have {stats.pending} credit request{stats.pending > 1 ? 's' : ''} pending review.
                Click "Review Now" to start reviewing.
              </Typography>
              <Stack direction="row" spacing={2}>
                <Button 
                  variant="contained" 
                  color="warning"
                  onClick={() => navigate("/analyst/credit-requests?status=PENDING")}
                >
                  Start Reviewing
                </Button>
                <Button 
                  variant="outlined"
                  onClick={() => navigate("/analyst/credit-requests")}
                >
                  View All
                </Button>
              </Stack>
            </CardContent>
          </Card>
        )}
      </Box>

      <Outlet />
    </DashboardLayout>
  );
}
