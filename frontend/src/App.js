import React, { useState, useEffect } from "react";
import Routes from "./routes";
import "react-toastify/dist/ReactToastify.css";

import { createTheme, ThemeProvider } from "@material-ui/core/styles";
import { ptBR } from "@material-ui/core/locale";

const App = () => {
  const [locale, setLocale] = useState();

  const theme = createTheme(
    {
      typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      },
      scrollbarStyles: {
        "&::-webkit-scrollbar": {
          width: "8px",
          height: "8px",
        },
        "&::-webkit-scrollbar-thumb": {
          boxShadow: "inset 0 0 6px rgba(0, 0, 0, 0.3)",
          backgroundColor: "#e8e8e8",
          borderRadius: "4px",
        },
      },
      palette: {
        primary: { main: "#1E3A8A" }, // Dark Blue
        secondary: { main: "#00E5FF" }, // Neon Cyan
      },
      overrides: {
        MuiButton: {
          root: {
            borderRadius: 8,
            textTransform: "none",
            fontWeight: 600,
          },
        },
        MuiPaper: {
          root: {
            backgroundImage: "none",
          },
          elevation1: {
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)",
          },
          elevation2: {
            boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.025)",
          },
          rounded: {
            borderRadius: 12,
          },
        },
        MuiTableCell: {
          root: {
            borderBottom: "1px solid rgba(224, 224, 224, 0.4)",
            padding: "16px",
          },
          head: {
            fontWeight: 600,
            textTransform: "uppercase",
            fontSize: "0.75rem",
            letterSpacing: "0.05em",
            color: "#64748B",
            borderBottom: "2px solid rgba(224, 224, 224, 0.6)",
          },
        },
        MuiTableRow: {
          root: {
            transition: "background-color 0.2s ease",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.02)",
            },
          },
        },
        MuiOutlinedInput: {
          root: {
            borderRadius: 8,
            transition: "box-shadow 0.2s ease",
            "&$focused": {
              boxShadow: "0 0 0 3px rgba(30, 58, 138, 0.2)",
            },
          },
        },
        MuiTab: {
          root: {
            fontWeight: 600,
            textTransform: "none",
            borderRadius: "8px 8px 0 0",
          },
        },
      },
    },
    locale
  );

  useEffect(() => {
    const i18nlocale = localStorage.getItem("i18nextLng");
    const browserLocale =
      i18nlocale.substring(0, 2) + i18nlocale.substring(3, 5);

    if (browserLocale === "ptBR") {
      setLocale(ptBR);
    }
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <Routes />
    </ThemeProvider>
  );
};

export default App;
