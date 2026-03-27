import Bowser from "bowser";
import { Routes, Route } from "react-router-dom";
import { TodoPage } from "./pages/TodoPage";
import { BrowserWarning } from "./components/BrowserWarning";

function isBrowserSupported(): boolean {
  try {
    return (
      Bowser.getParser(window.navigator.userAgent).satisfies({
        chrome: ">=110",
        firefox: ">=110",
        safari: ">=16",
        edge: ">=110",
        "Android Browser": ">=110",
        Samsung: ">=20",
      }) ?? false
    );
  } catch (e) {
    console.error("Browser detection failed", e);
    return false;
  }
}

const supported = isBrowserSupported();

function App() {
  if (!supported) return <BrowserWarning />;
  return (
    <Routes>
      <Route path="/" element={<TodoPage />} />
    </Routes>
  );
}

export default App;
