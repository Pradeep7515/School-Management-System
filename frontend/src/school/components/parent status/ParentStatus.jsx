import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  Typography,
  Button,
  Chip,
  Grid,
  CircularProgress,
} from "@mui/material";
import { baseApi } from "../../../environment";
import axios from "axios";

export default function ParentStatus() {
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState({});

  const fetchParents = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${baseApi}/parent/parents`);
      const data = await res.data;

      if (data.success) {
        // Filter parents to only include those with at least one approved guardian
        const approvedParents = data.data.filter((parent) =>
          parent.guardians?.some(
            (guardian) =>
              guardian.approved === true || guardian.approved === false
          )
        );

        setParents(approvedParents);
      }
    } catch (err) {
      console.error("Failed to fetch parents:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParents();
  }, []);

  const toggleApproval = async (parentId, guardianId, currentStatus) => {
    setUpdating((prev) => ({ ...prev, [guardianId]: true }));
    try {
      const res = await axios.patch(
        `${baseApi}/parent/parents/${parentId}/guardian/${guardianId}/status`,
        { approved: !currentStatus },
        { headers: { "Content-Type": "application/json" } }
      );

      const data = res.data;
      if (data?.success) {
        fetchParents();
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdating((prev) => ({ ...prev, [guardianId]: false }));
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <Typography variant="h5" gutterBottom>
        Parent Status Management
      </Typography>

      {loading ? (
        <div style={{ textAlign: "center", padding: "20px" }}>
          <CircularProgress />
        </div>
      ) : (
        <Grid container spacing={3}>
          {parents.map((parent) => (
            <Grid item xs={12} md={6} key={parent._id}>
              <Card sx={{ width: "40vw" }}>
                <CardHeader
                  title={`Parent ID: ${parent._id}`}
                  subheader={`School: ${parent.school || "N/A"}`}
                />
                <CardContent>
                  {parent.guardians.map((g) => (
                    <div
                      key={g._id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "15px",
                        padding: "10px",
                        border: "1px solid #ddd",
                        borderRadius: "8px",
                        position: "relative",
                        minHeight: "60px",
                      }}
                    >
                      {/* Animated Overlay */}
                      <div
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: "rgba(255,255,255,0.7)",
                          zIndex: 1,
                          borderRadius: "8px",
                          opacity: updating[g._id] ? 1 : 0,
                          transition: "opacity 0.3s ease-in-out",
                          pointerEvents: updating[g._id] ? "auto" : "none",
                        }}
                      >
                        <CircularProgress size={30} />
                      </div>

                      <div style={{ opacity: updating[g._id] ? 0.5 : 1 }}>
                        <Typography variant="subtitle1">
                          {g.name} ({g.relation})
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {g.email}
                        </Typography>
                        <Chip
                          label={g.approved ? "Approved" : "Not Approved"}
                          color={g.approved ? "success" : "error"}
                          size="small"
                          style={{ marginTop: "5px" }}
                        />
                      </div>

                      <Button
                        variant={g.approved ? "outlined" : "contained"}
                        color={g.approved ? "error" : "primary"}
                        size="small"
                        disabled={updating[g._id]}
                        onClick={() =>
                          toggleApproval(parent._id, g._id, g.approved)
                        }
                      >
                        {g.approved ? "Revoke" : "Approve"}
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </div>
  );
}
