import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useDispatch } from "react-redux";
import { updateCreditRequest } from "./creditSlice";
import {
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Box,
  Chip,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  Paper,
  Divider,
  Grid,
  ButtonGroup,
  Snackbar,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  IconButton,
  Tooltip,
} from "@mui/material";

export default function CreditRequestReviewEnhanced() {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [status, setStatus] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Remark management states
  const [isEditingRemarks, setIsEditingRemarks] = useState(false);
  const [tempRemarks, setTempRemarks] = useState("");
  const [remarksHistory, setRemarksHistory] = useState([]);
  const [showRemarksHistory, setShowRemarksHistory] = useState(false);

  useEffect(() => {
    api.get(`/api/credit-requests/${id}`).then((res) => {
      setRequest(res.data);
      setStatus(res.data.status);
      setRemarks(res.data.remarks || "");
      setTempRemarks(res.data.remarks || "");
      
      // Initialize remarks history
      if (res.data.remarks) {
        setRemarksHistory([{
          timestamp: new Date().toISOString(),
          remark: res.data.remarks,
          status: res.data.status,
          user: 'Current'
        }]);
      }
    });
  }, [id]);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    
    if (!status) {
      newErrors.status = "Please select a decision";
    }
    
    if (status === "REJECTED" && !remarks.trim()) {
      newErrors.remarks = "Remarks are required when rejecting a request";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleQuickApprove = () => {
    setStatus("APPROVED");
    setRemarks("Approved by analyst - standard review process completed.");
    handleSubmit();
  };

  const handleQuickReject = () => {
    setStatus("REJECTED");
    setRemarks("Rejected by analyst - does not meet criteria.");
    handleSubmit();
  };

  // Remark management functions
  const handleEditRemarks = () => {
    setIsEditingRemarks(true);
    setTempRemarks(remarks);
  };

  const handleSaveRemarks = async () => {
    try {
      const response = await api.put(`/api/credit-requests/${id}`, {
        status,
        remarks: tempRemarks
      });
      
      // Add to remarks history
      const newRemark = {
        timestamp: new Date().toISOString(),
        remark: tempRemarks,
        status: status,
        user: 'Current Analyst'
      };
      
      setRemarksHistory([...remarksHistory, newRemark]);
      setRemarks(tempRemarks);
      setIsEditingRemarks(false);
      
      setSuccessMessage("Remarks updated successfully!");
      setShowSuccess(true);
      
      // Update request data
      setRequest(response.data);
      
    } catch (error) {
      setErrors({ submit: "Failed to update remarks. Please try again." });
    }
  };

  const handleCancelEdit = () => {
    setIsEditingRemarks(false);
    setTempRemarks(remarks);
  };

  const handleAddRemarkOnly = async () => {
    if (!tempRemarks.trim()) {
      setErrors({ remarks: "Please enter a remark" });
      return;
    }

    try {
      const newRemark = {
        timestamp: new Date().toISOString(),
        remark: tempRemarks,
        status: status,
        user: 'Current Analyst'
      };
      
      // Combine existing remarks with new remark
      const combinedRemarks = remarks ? 
        `${remarks}\n\n--- Updated ${new Date().toLocaleDateString()} ---\n${tempRemarks}` : 
        tempRemarks;
      
      const response = await api.put(`/api/credit-requests/${id}`, {
        status,
        remarks: combinedRemarks
      });
      
      setRemarksHistory([...remarksHistory, newRemark]);
      setRemarks(combinedRemarks);
      setTempRemarks("");
      
      setSuccessMessage("Remark added successfully!");
      setShowSuccess(true);
      
      setRequest(response.data);
      
    } catch (error) {
      setErrors({ submit: "Failed to add remark. Please try again." });
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const response = await api.put(`/api/credit-requests/${id}`, {
        status,
        remarks
      });
      
      dispatch(updateCreditRequest(response.data));
      
      setSuccessMessage(`Credit request ${status.toLowerCase()} successfully!`);
      setShowSuccess(true);
      
      // Navigate back to list after 2 seconds
      setTimeout(() => {
        navigate("/analyst/credit-requests");
      }, 2000);
      
    } catch (error) {
      console.error("Update error:", error);
      const errorMessage = error.response?.data?.message || error.message || "Failed to update request. Please try again.";
      setErrors({ submit: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "APPROVED":
        return "success";
      case "REJECTED":
        return "error";
      case "PENDING":
        return "warning";
      default:
        return "default";
    }
  };

  if (!request) {
    return (
      <Container>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  return (
    <Container>
      <Typography variant="h5" mb={3}>
        Review Credit Request
      </Typography>

      <Grid container spacing={3}>
        {/* Request Details */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>
                Request Details
              </Typography>
              
              <Box mb={2}>
                <Typography variant="body1" fontWeight="bold">
                  Amount: ${request.requestAmount?.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Purpose: {request.purpose}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Term: {request.tenureMonths} months
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Client: {request.clientName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Submitted: {new Date(request.createdAt).toLocaleDateString()}
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Enhanced Remarks Section */}
              <Typography variant="h6" mb={2}>
                Remarks Management
              </Typography>

              {/* Current Remarks Display */}
              <Card sx={{ mb: 2, backgroundColor: "#f8f9fa" }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="subtitle1" fontWeight="bold">
                      Current Remarks
                    </Typography>
                    {!isEditingRemarks && (
                      <Tooltip title="Edit remarks">
                        <IconButton 
                          size="small" 
                          onClick={handleEditRemarks}
                          disabled={request.status !== "PENDING"}
                        >
                          ✏️
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                  
                  {isEditingRemarks ? (
                    <Box>
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        value={tempRemarks}
                        onChange={(e) => setTempRemarks(e.target.value)}
                        placeholder="Enter your remarks..."
                        sx={{ mb: 1 }}
                      />
                      <Box display="flex" gap={1}>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={handleSaveRemarks}
                        >
                          💾 Save
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={handleCancelEdit}
                        >
                          ❌ Cancel
                        </Button>
                      </Box>
                    </Box>
                  ) : (
                    <Box>
                      <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", minHeight: "60px" }}>
                        {remarks || "No remarks added yet."}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Last updated: {remarks ? new Date().toLocaleDateString() : "Never"}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>

              {/* Add New Remark Section */}
              <Card sx={{ mb: 2, backgroundColor: "#fff3e0" }}>
                <CardContent>
                  <Typography variant="subtitle1" fontWeight="bold" mb={1}>
                    Add New Remark
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    value={tempRemarks}
                    onChange={(e) => setTempRemarks(e.target.value)}
                    placeholder="Add additional remarks or updates..."
                    helperText="This will be added to existing remarks"
                    error={!!errors.remarks}
                    sx={{ mb: 1 }}
                  />
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleAddRemarkOnly}
                    disabled={!tempRemarks.trim()}
                  >
                    Add Remark Only
                  </Button>
                </CardContent>
              </Card>

              {/* Remarks History */}
              {remarksHistory.length > 1 && (
                <Accordion sx={{ mb: 2 }}>
                  <AccordionSummary expandIcon={<span>▼</span>}>
                    <Typography variant="subtitle1">
                      Remarks History ({remarksHistory.length} updates)
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    {remarksHistory.map((history, index) => (
                      <Box key={index} sx={{ mb: 2, pb: 2, borderBottom: index < remarksHistory.length - 1 ? "1px solid #e0e0e0" : "none" }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                          <Typography variant="body2" fontWeight="bold">
                            {history.user}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(history.timestamp).toLocaleString()}
                          </Typography>
                        </Box>
                        <Chip 
                          label={history.status} 
                          size="small" 
                          color={getStatusColor(history.status)}
                          sx={{ mb: 1 }}
                        />
                        <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                          {history.remark}
                        </Typography>
                      </Box>
                    ))}
                  </AccordionDetails>
                </Accordion>
              )}

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" mb={2}>
                Review Decision
              </Typography>

              {/* Quick Action Buttons */}
              <Box mb={3}>
                <Typography variant="body2" color="text.secondary" mb={1}>
                  Quick Actions:
                </Typography>
                <ButtonGroup variant="outlined" sx={{ mb: 2 }}>
                  <Button 
                    color="success"
                    onClick={handleQuickApprove}
                    disabled={isSubmitting || request.status !== "PENDING"}
                  >
                    Quick Approve
                  </Button>
                  <Button 
                    color="error"
                    onClick={handleQuickReject}
                    disabled={isSubmitting || request.status !== "PENDING"}
                  >
                    Quick Reject
                  </Button>
                </ButtonGroup>
              </Box>

              {/* Detailed Form */}
              <form onSubmit={handleSubmit}>
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>Decision</InputLabel>
                  <Select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    disabled={request.status !== "PENDING"}
                  >
                    <MenuItem value="PENDING">Pending</MenuItem>
                    <MenuItem value="APPROVED">Approved</MenuItem>
                    <MenuItem value="REJECTED">Rejected</MenuItem>
                  </Select>
                  {errors.status && (
                    <Typography variant="caption" color="error">
                      {errors.status}
                    </Typography>
                  )}
                </FormControl>

                <TextField
                  fullWidth
                  label="Remarks"
                  multiline
                  rows={4}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  disabled={request.status !== "PENDING"}
                  helperText={errors.remarks || "Add your review comments here"}
                  error={!!errors.remarks}
                  sx={{ mb: 2 }}
                />

                <Box display="flex" gap={2}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting || request.status !== "PENDING"}
                  >
                    {isSubmitting ? "Updating..." : "Update Status"}
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => navigate("/analyst/credit-requests")}
                  >
                    Back to List
                  </Button>
                </Box>
              </form>
            </CardContent>
          </Card>
        </Grid>

        {/* Status Info */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" mb={2}>
                Current Status
              </Typography>
              <Chip
                label={request.status}
                color={getStatusColor(request.status)}
                sx={{ mb: 2 }}
              />
              
              {request.remarks && (
                <Box>
                  <Typography variant="body2" fontWeight="bold" mb={1}>
                    Previous Remarks:
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {request.remarks}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" mb={2}>
                Review Guidelines
              </Typography>
              <Typography variant="body2" color="text.secondary">
                • Approve if all criteria are met
                </Typography>
                <Typography variant="body2" color="text.secondary">
                • Reject with specific reasons
                </Typography>
                <Typography variant="body2" color="text.secondary">
                • Add detailed remarks for all decisions
                </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Success Message */}
      <Snackbar
        open={showSuccess}
        autoHideDuration={2000}
        onClose={() => setShowSuccess(false)}
      >
        <Alert severity="success" onClose={() => setShowSuccess(false)}>
          {successMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
}
