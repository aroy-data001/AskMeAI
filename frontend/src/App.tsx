import { Route, Routes, useLocation } from "react-router-dom";
import { Footer, Navbar } from "./components/Layout";
import ChatPage from "./pages/ChatPage";
import Landing from "./pages/Landing";
import MatchPage from "./pages/MatchPage";

export default function App() {
  const onChat = useLocation().pathname === "/chat";
  return (<>
    <Navbar />
    <Routes><Route path="/" element={<Landing />} /><Route path="/chat" element={<ChatPage />} /><Route path="/match" element={<MatchPage />} /><Route path="*" element={<Landing />} /></Routes>
    {!onChat && <Footer />}
  </>);
}
