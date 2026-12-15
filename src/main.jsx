import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { BrowserRouter as Router } from "react-router-dom";
import { ProviderAuth } from "@hooks/useAuth.jsx";
import { Provider } from "react-redux";
import { store } from "@src/redux/store.jsx";
import { HeroUIProvider } from "@heroui/react";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <Router>
    <Provider store={store}>
      <HeroUIProvider>
        <ProviderAuth>
          <App />
        </ProviderAuth>
      </HeroUIProvider>
    </Provider>
  </Router>
);
