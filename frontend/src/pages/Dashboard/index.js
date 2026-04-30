import React, { useContext } from "react"

import Paper from "@material-ui/core/Paper"
import Container from "@material-ui/core/Container"
import Grid from "@material-ui/core/Grid"
import { makeStyles } from "@material-ui/core/styles"
import Typography from "@material-ui/core/Typography";

import useTickets from "../../hooks/useTickets"

import { AuthContext } from "../../context/Auth/AuthContext";

import { i18n } from "../../translate/i18n";

import Chart from "./Chart"

const useStyles = makeStyles(theme => ({
  container: {
    paddingTop: theme.spacing(4),
    paddingBottom: theme.spacing(4),
  },
  fixedHeightPaper: {
    padding: theme.spacing(2),
    display: "flex",
    overflow: "auto",
    flexDirection: "column",
    height: 240,
    borderRadius: "16px",
    boxShadow: theme.palette.type === "dark" ? "0 4px 20px rgba(0,0,0,0.5)" : "0 4px 20px rgba(0,0,0,0.05)",
  },
  metricCard: {
    padding: theme.spacing(3),
    display: "flex",
    flexDirection: "column",
    height: 140,
    borderRadius: "16px",
    color: "#fff",
    justifyContent: "space-between",
    boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
    transition: "transform 0.3s ease",
    "&:hover": {
      transform: "translateY(-5px)",
      boxShadow: "0 15px 30px rgba(0,0,0,0.15)",
    }
  },
  card1: {
    backgroundImage: "linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)",
  },
  card2: {
    backgroundImage: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
  },
  card3: {
    backgroundImage: "linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)",
  },
  metricTitle: {
    fontWeight: 600,
    fontSize: "1rem",
    opacity: 0.9,
  },
  metricValue: {
    fontWeight: 700,
    fontSize: "2.5rem",
  }
}))

const Dashboard = () => {
  const classes = useStyles()

  const { user } = useContext(AuthContext);
  var userQueueIds = [];

  if (user.queues && user.queues.length > 0) {
    userQueueIds = user.queues.map(q => q.id);
  }

  const GetTickets = (status, showAll, withUnreadMessages) => {
    const { count } = useTickets({
      status: status,
      showAll: showAll,
      withUnreadMessages: withUnreadMessages,
      queueIds: JSON.stringify(userQueueIds)
    });
    return count;
  }

  return (
    <div>
      <Container maxWidth="lg" className={classes.container}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Paper className={`${classes.metricCard} ${classes.card1}`}>
              <Typography component="h3" variant="h6" className={classes.metricTitle}>
                {i18n.t("dashboard.messages.inAttendance.title")}
              </Typography>
              <Typography component="h1" variant="h4" className={classes.metricValue}>
                {GetTickets("open", "true", "false")}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper className={`${classes.metricCard} ${classes.card2}`}>
              <Typography component="h3" variant="h6" className={classes.metricTitle}>
                {i18n.t("dashboard.messages.waiting.title")}
              </Typography>
              <Typography component="h1" variant="h4" className={classes.metricValue}>
                {GetTickets("pending", "true", "false")}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper className={`${classes.metricCard} ${classes.card3}`}>
              <Typography component="h3" variant="h6" className={classes.metricTitle}>
                {i18n.t("dashboard.messages.closed.title")}
              </Typography>
              <Typography component="h1" variant="h4" className={classes.metricValue}>
                {GetTickets("closed", "true", "false")}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12}>
            <Paper className={classes.fixedHeightPaper}>
              <Chart />
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </div>
  )
}

export default Dashboard