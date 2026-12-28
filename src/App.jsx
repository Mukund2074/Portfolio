import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import Home from "./pages/Home";
import Underdev from "./pages/Underdev";
import ProjectPage from "./pages/ProjectPage";
import { CursorFollowerProvider } from "./components/CursorFollowerProvider";

function App() {
  return (
    <div className="App">
      <CursorFollowerProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/underdev" element={<Underdev />} />
            <Route path="/project/:id" element={<ProjectPage />} />
          </Routes>
        </BrowserRouter>
      </CursorFollowerProvider>
    </div>
  );
}

export default App;
