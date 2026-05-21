import { useState } from "react";
import CharacterSelectPage from "./components/CharacterSelectPage.jsx";
import SongSelectPage from "./components/SongSelectPage.jsx";

export default function App() {
  const [currentView, setCurrentView] = useState("character-select");
  const [selectedCharacterId, setSelectedCharacterId] = useState("miku");

  const openSongSelect = (characterId) => {
    setSelectedCharacterId(characterId);
    setCurrentView("song-select");
  };

  if (currentView === "song-select") {
    return <SongSelectPage characterId={selectedCharacterId} onBack={() => setCurrentView("character-select")} />;
  }

  return <CharacterSelectPage selectedCharacterId={selectedCharacterId} onOpenCharacter={openSongSelect} />;
}
