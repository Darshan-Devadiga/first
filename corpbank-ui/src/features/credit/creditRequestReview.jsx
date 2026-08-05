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
} from "@mui/material";

export default function CreditRequestReview() {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [status, setStatus] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    api.get(`/api/credit-requests/${id}`).then((res) => {
      setRequest(res.data);
      setStatus(res.data.status);
      setRemarks(res.data.remarks || "");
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
      newErrors.remarks = "Remarks are required when rejecting a request";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await api.put(`/api/credit-requests/${id}`, { status, remarks });
      dispatch(updateCreditRequest({ id, status }));
      alert("Credit request updated successfully");
      navigate("/analyst/credit-requests");
    } catch (error) {
      alert(error.response?.data?.message || "Error updating request");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!request) return <Typography>Loading...</Typography>;

  return (
    <Container maxWidth="md">
      <Box mb={3}>
        <Button variant="outlined" onClick={() => navigate("/analyst/credit-requests")}>
          Back to Credit Requests
        </Button>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h5" mb={2}>
            Credit Request Details
          </Typography>
          
          <Box display="flex" justifyContent="space-between" mb={2}>
            <Box>
              <Typography variant="h6">
                ${request.amount?.toLocaleString()}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {request.purpose}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Client: {request.clientName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Email: {request.clientEmail}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Term: {request.term} months
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Collateral: {request.collateral || "None"}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Created: {new Date(request.createdAt).toLocaleDateString()}
              </Typography>
            </Box>
            <Box sx={{ ml: 2, textAlign: "right" }}>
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
              <Typography variant="body2" color="text.secondary">
                {new Date(request.createdAt).toLocaleDateString()}
              </Typography>
            </Box>
          </Box>

          {request.description && (
            <Box mb={2}>
              <Typography variant="body1">
                <strong>Description:</strong>
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {request.description}
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      {request.status === "PENDING" && (
        <Card>
          <CardContent>
            <Typography variant="h6" mb={2}>
              Review Credit Request
            </Typography>
            
            {errors.status && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {errors.status}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit}>
              <FormControl fullWidth margin="normal" error={!!errors.status}>
                <InputLabel>Decision</InputLabel>
                <Select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setErrors(prev => ({ ...prev, status: "" }));
                  }}
                  required
                >
                  <MenuItem value="APPROVED">Approve</MenuItem>
                  <MenuItem value="REJECTED">Reject</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth margin="normal" error={!!errors.remarks}>
                <InputLabel>Review Remarks</InputLabel>
                <TextField
                  fullWidth
                  margin="normal"
                  multiline
                  rows={4}
                  value={remarks}
                  onChange={(e) => {
                    setRemarks(e.target.value);
                    setErrors(prev => ({ ...prev, remarks: "" }));
                  }}
                  placeholder="Add your review remarks here..."
                  helperText={errors.remarks}
                  error={!!errors.remarks}
                />
              </FormControl>

              <Box sx={{ mt: 2 }}>
                <Button 
                  type="submit" 
                  variant="contained" 
                  color="primary" 
                  sx={{ mr: 2 }}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Submit Decision"}
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => navigate("/analyst/credit-requests")}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      {request.status !== "PENDING" && request.remarks && (
        <Card>
          <CardContent>
            <Typography variant="h6" mb={2}>
              Review Remarks
            </Typography>
            <Paper sx={{ p: 2, bgcolor: "grey.50" }}>
              <Typography variant="body2" color="text.secondary">
                {request.remarks}
              </Typography>
            </Paper>
          </CardContent>
        </Card>
      )}
    </Container>
  );
}
