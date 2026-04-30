import React, { useState, useCallback, useContext } from "react";
import { toast } from "react-toastify";
import { format, parseISO } from "date-fns";

import { makeStyles } from "@material-ui/core/styles";
import { green, red, orange } from "@material-ui/core/colors";
import {
	Button,
	IconButton,
	Paper,
	Tooltip,
	Typography,
	CircularProgress,
	Grid,
	Card,
	CardContent,
	CardActions,
	Chip,
	Box
} from "@material-ui/core";
import {
	Edit,
	CheckCircle,
	SignalCellularConnectedNoInternet2Bar,
	SignalCellularConnectedNoInternet0Bar,
	SignalCellular4Bar,
	CropFree,
	DeleteOutline,
	WhatsApp
} from "@material-ui/icons";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";

import api from "../../services/api";
import WhatsAppModal from "../../components/WhatsAppModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import QrcodeModal from "../../components/QrcodeModal";
import { i18n } from "../../translate/i18n";
import { WhatsAppsContext } from "../../context/WhatsApp/WhatsAppsContext";
import toastError from "../../errors/toastError";

const useStyles = makeStyles(theme => ({
	mainPaper: {
		flex: 1,
		padding: theme.spacing(2),
		overflowY: "scroll",
		...theme.scrollbarStyles,
		backgroundColor: "transparent",
		border: "none",
	},
	card: {
		borderRadius: "16px",
		boxShadow: theme.palette.type === "dark" ? "0 4px 20px rgba(0,0,0,0.5)" : "0 4px 20px rgba(0,0,0,0.05)",
		display: "flex",
		flexDirection: "column",
		justifyContent: "space-between",
		height: "100%",
		transition: "transform 0.3s ease, box-shadow 0.3s ease",
		"&:hover": {
			transform: "translateY(-5px)",
			boxShadow: theme.palette.type === "dark" ? "0 8px 30px rgba(0,0,0,0.7)" : "0 8px 30px rgba(0,0,0,0.1)",
		}
	},
	cardHeader: {
		display: "flex",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: theme.spacing(2),
	},
	whatsappIcon: {
		fontSize: 48,
		color: "#25D366",
		marginRight: theme.spacing(2),
	},
	cardContent: {
		flexGrow: 1,
	},
	statusBadge: {
		fontWeight: "bold",
	},
	cardActions: {
		justifyContent: "flex-end",
		padding: theme.spacing(2),
		borderTop: theme.palette.type === "dark" ? "1px solid rgba(255,255,255,0.05)" : "1px solid rgba(0,0,0,0.05)",
		backgroundColor: theme.palette.type === "dark" ? "rgba(0,0,0,0.2)" : "rgba(0,0,0,0.02)",
	},
	actionButton: {
		borderRadius: "8px",
		textTransform: "none",
		fontWeight: 600,
	},
	tooltip: {
		backgroundColor: "#f5f5f9",
		color: "rgba(0, 0, 0, 0.87)",
		fontSize: theme.typography.pxToRem(14),
		border: "1px solid #dadde9",
		maxWidth: 450,
	},
	tooltipPopper: {
		textAlign: "center",
	},
	buttonProgress: {
		color: green[500],
	},
}));

const CustomToolTip = ({ title, content, children }) => {
	const classes = useStyles();

	return (
		<Tooltip
			arrow
			classes={{
				tooltip: classes.tooltip,
				popper: classes.tooltipPopper,
			}}
			title={
				<React.Fragment>
					<Typography gutterBottom color="inherit">
						{title}
					</Typography>
					{content && <Typography>{content}</Typography>}
				</React.Fragment>
			}
		>
			{children}
		</Tooltip>
	);
};

const Connections = () => {
	const classes = useStyles();

	const { whatsApps, loading } = useContext(WhatsAppsContext);
	const [whatsAppModalOpen, setWhatsAppModalOpen] = useState(false);
	const [qrModalOpen, setQrModalOpen] = useState(false);
	const [selectedWhatsApp, setSelectedWhatsApp] = useState(null);
	const [confirmModalOpen, setConfirmModalOpen] = useState(false);
	const confirmationModalInitialState = {
		action: "",
		title: "",
		message: "",
		whatsAppId: "",
		open: false,
	};
	const [confirmModalInfo, setConfirmModalInfo] = useState(
		confirmationModalInitialState
	);

	const handleStartWhatsAppSession = async whatsAppId => {
		try {
			await api.post(`/whatsappsession/${whatsAppId}`);
		} catch (err) {
			toastError(err);
		}
	};

	const handleRequestNewQrCode = async whatsAppId => {
		try {
			await api.put(`/whatsappsession/${whatsAppId}`);
		} catch (err) {
			toastError(err);
		}
	};

	const handleOpenWhatsAppModal = () => {
		setSelectedWhatsApp(null);
		setWhatsAppModalOpen(true);
	};

	const handleCloseWhatsAppModal = useCallback(() => {
		setWhatsAppModalOpen(false);
		setSelectedWhatsApp(null);
	}, [setSelectedWhatsApp, setWhatsAppModalOpen]);

	const handleOpenQrModal = whatsApp => {
		setSelectedWhatsApp(whatsApp);
		setQrModalOpen(true);
	};

	const handleCloseQrModal = useCallback(() => {
		setSelectedWhatsApp(null);
		setQrModalOpen(false);
	}, [setQrModalOpen, setSelectedWhatsApp]);

	const handleEditWhatsApp = whatsApp => {
		setSelectedWhatsApp(whatsApp);
		setWhatsAppModalOpen(true);
	};

	const handleOpenConfirmationModal = (action, whatsAppId) => {
		if (action === "disconnect") {
			setConfirmModalInfo({
				action: action,
				title: i18n.t("connections.confirmationModal.disconnectTitle"),
				message: i18n.t("connections.confirmationModal.disconnectMessage"),
				whatsAppId: whatsAppId,
			});
		}

		if (action === "delete") {
			setConfirmModalInfo({
				action: action,
				title: i18n.t("connections.confirmationModal.deleteTitle"),
				message: i18n.t("connections.confirmationModal.deleteMessage"),
				whatsAppId: whatsAppId,
			});
		}
		setConfirmModalOpen(true);
	};

	const handleSubmitConfirmationModal = async () => {
		if (confirmModalInfo.action === "disconnect") {
			try {
				await api.delete(`/whatsappsession/${confirmModalInfo.whatsAppId}`);
			} catch (err) {
				toastError(err);
			}
		}

		if (confirmModalInfo.action === "delete") {
			try {
				await api.delete(`/whatsapp/${confirmModalInfo.whatsAppId}`);
				toast.success(i18n.t("connections.toasts.deleted"));
			} catch (err) {
				toastError(err);
			}
		}

		setConfirmModalInfo(confirmationModalInitialState);
	};

	const renderActionButtons = whatsApp => {
		return (
			<>
				{whatsApp.status === "qrcode" && (
					<Button
						size="small"
						variant="contained"
						color="primary"
						className={classes.actionButton}
						onClick={() => handleOpenQrModal(whatsApp)}
						startIcon={<CropFree />}
					>
						{i18n.t("connections.buttons.qrcode")}
					</Button>
				)}
				{whatsApp.status === "DISCONNECTED" && (
					<>
						<Button
							size="small"
							variant="outlined"
							color="primary"
							className={classes.actionButton}
							onClick={() => handleStartWhatsAppSession(whatsApp.id)}
						>
							{i18n.t("connections.buttons.tryAgain")}
						</Button>{" "}
						<Button
							size="small"
							variant="outlined"
							color="secondary"
							className={classes.actionButton}
							onClick={() => handleRequestNewQrCode(whatsApp.id)}
						>
							{i18n.t("connections.buttons.newQr")}
						</Button>
					</>
				)}
				{(whatsApp.status === "CONNECTED" ||
					whatsApp.status === "PAIRING" ||
					whatsApp.status === "TIMEOUT") && (
					<Button
						size="small"
						variant="outlined"
						color="secondary"
						className={classes.actionButton}
						onClick={() => {
							handleOpenConfirmationModal("disconnect", whatsApp.id);
						}}
					>
						{i18n.t("connections.buttons.disconnect")}
					</Button>
				)}
				{whatsApp.status === "OPENING" && (
					<Button size="small" variant="outlined" disabled color="default" className={classes.actionButton}>
						{i18n.t("connections.buttons.connecting")}
					</Button>
				)}
			</>
		);
	};

	const renderStatusBadge = whatsApp => {
		if (whatsApp.status === "DISCONNECTED") {
			return <Chip label={i18n.t("connections.toolTips.disconnected.title")} size="small" style={{ backgroundColor: red[100], color: red[900], fontWeight: 'bold' }} />;
		}
		if (whatsApp.status === "OPENING") {
			return <Chip icon={<CircularProgress size={16} />} label="Opening..." size="small" />;
		}
		if (whatsApp.status === "qrcode") {
			return <Chip label={i18n.t("connections.toolTips.qrcode.title")} size="small" color="primary" className={classes.statusBadge} />;
		}
		if (whatsApp.status === "CONNECTED") {
			return <Chip label={i18n.t("connections.toolTips.connected.title")} size="small" style={{ backgroundColor: green[100], color: green[900], fontWeight: 'bold' }} />;
		}
		if (whatsApp.status === "TIMEOUT" || whatsApp.status === "PAIRING") {
			return <Chip label={i18n.t("connections.toolTips.timeout.title")} size="small" style={{ backgroundColor: orange[100], color: orange[900], fontWeight: 'bold' }} />;
		}
		return null;
	};

	return (
		<MainContainer>
			<ConfirmationModal
				title={confirmModalInfo.title}
				open={confirmModalOpen}
				onClose={setConfirmModalOpen}
				onConfirm={handleSubmitConfirmationModal}
			>
				{confirmModalInfo.message}
			</ConfirmationModal>
			<QrcodeModal
				open={qrModalOpen}
				onClose={handleCloseQrModal}
				whatsAppId={!whatsAppModalOpen && selectedWhatsApp?.id}
			/>
			<WhatsAppModal
				open={whatsAppModalOpen}
				onClose={handleCloseWhatsAppModal}
				whatsAppId={!qrModalOpen && selectedWhatsApp?.id}
			/>
			<MainHeader>
				<Title>{i18n.t("connections.title")}</Title>
				<MainHeaderButtonsWrapper>
					<Button
						variant="contained"
						color="primary"
						className={classes.actionButton}
						onClick={handleOpenWhatsAppModal}
					>
						{i18n.t("connections.buttons.add")}
					</Button>
				</MainHeaderButtonsWrapper>
			</MainHeader>
			<Paper className={classes.mainPaper} variant="outlined" elevation={0}>
				{loading ? (
					<Box display="flex" justifyContent="center" alignItems="center" height="100%">
						<CircularProgress />
					</Box>
				) : (
					<Grid container spacing={3}>
						{whatsApps?.length > 0 &&
							whatsApps.map(whatsApp => (
								<Grid item xs={12} sm={6} md={4} key={whatsApp.id}>
									<Card className={classes.card}>
										<CardContent className={classes.cardContent}>
											<div className={classes.cardHeader}>
												<Box display="flex" alignItems="center">
													<WhatsApp className={classes.whatsappIcon} />
													<Box>
														<Typography variant="h6" style={{ fontWeight: 600 }}>
															{whatsApp.name}
														</Typography>
														<Typography variant="body2" color="textSecondary">
															Last Update: {format(parseISO(whatsApp.updatedAt), "dd/MM/yy HH:mm")}
														</Typography>
													</Box>
												</Box>
												{whatsApp.isDefault && (
													<CustomToolTip title="Default Connection">
														<CheckCircle style={{ color: green[500] }} />
													</CustomToolTip>
												)}
											</div>
											<Box mt={2}>
												{renderStatusBadge(whatsApp)}
											</Box>
										</CardContent>
										<CardActions className={classes.cardActions}>
											<Box flexGrow={1} display="flex" gap={1}>
												{renderActionButtons(whatsApp)}
											</Box>
											<IconButton
												size="small"
												onClick={() => handleEditWhatsApp(whatsApp)}
											>
												<Edit />
											</IconButton>
											<IconButton
												size="small"
												onClick={e => {
													handleOpenConfirmationModal("delete", whatsApp.id);
												}}
											>
												<DeleteOutline />
											</IconButton>
										</CardActions>
									</Card>
								</Grid>
							))}
					</Grid>
				)}
			</Paper>
		</MainContainer>
	);
};

export default Connections;
