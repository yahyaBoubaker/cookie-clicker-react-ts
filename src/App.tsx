import "./App.css";
import { useState, useEffect } from "react";

type Upgrade = {
  id: number;
  name: string;
  baseCost: number;
  bonus: number;
  count: number;
};

function App() {
  const [cookies, setCookies] = useState<number>(0);

  const [upgrades, setUpgrades] = useState<Upgrade[]>([
    { id: 1, name: "👵 Grand-mère", baseCost: 10, bonus: 1, count: 0 },
    { id: 2, name: "🚜 Ferme", baseCost: 100, bonus: 5, count: 0 },
    { id: 3, name: "🏭 Usine", baseCost: 500, bonus: 20, count: 0 },
  ]);

  const [username, setUsername] = useState<string>("");

  const [multiplier, setMultiplier] = useState<number>(1);
  const [multiplierLevel, setMultiplierLevel] = useState<number>(0);

  const multiplierBaseCost = 50;
  const multiplierCost = Math.floor(
  multiplierBaseCost * Math.pow(1.5, multiplierLevel)
);

  const buyMultiplier = () => {
  if (cookies >= multiplierCost) {
    setCookies((prev) => prev - multiplierCost);
    setMultiplier((prev) => prev + 1);
    setMultiplierLevel((prev) => prev + 1);
  }
};
  //restart bruh 
  const resetGame = () => {
  setCookies(0);

  // Reset upgrades
  setUpgrades((prev) =>
    prev.map((upgrade) => ({
      ...upgrade,
      count: 0,
    }))
  );

  // Reset multiplicateur
  setMultiplier(1);
  setMultiplierLevel(0);

  // Supprimer sauvegarde locale du jeu
  localStorage.removeItem("cookieGame");
};

  // Classement 
  const leaderboard = JSON.parse(localStorage.getItem("leaderboard") || "[]");

  // Clic manuel
  const handleClick = () => {
    setCookies((prev) => prev +  multiplier);
  };

  // calcul dynamique 
  const productionAuto = upgrades.reduce(
    (total, upgrade) => total + upgrade.bonus * upgrade.count,
    0
  );

  // loading
  useEffect(() => {
    const savedGame = localStorage.getItem("cookieGame");

    if (savedGame) {
      const parsed = JSON.parse(savedGame);
      setCookies(parsed.cookies);
      setUpgrades(parsed.upgrades);
      setMultiplier(parsed.multiplier ?? 1);
      setMultiplierLevel(parsed.multiplierLevel ?? 0);
    }
  }, []);

  // saving
  useEffect(() => {
    const gameState = {
      cookies,
      upgrades,
      multiplier,
      multiplierLevel,
    };

    localStorage.setItem("cookieGame", JSON.stringify(gameState));
  }, [cookies, upgrades]);

  // Production automatique
  useEffect(() => {
    const interval = setInterval(() => {
      setCookies((prev) => prev + productionAuto);
    }, 1000);

    return () => clearInterval(interval);
  }, [productionAuto]);

  // Coût dynamique
  const getUpgradeCost = (upgrade: Upgrade) => {
    return Math.floor(
      upgrade.baseCost * Math.pow(1.15, upgrade.count)
    );
  };

  // Achat
  const buyUpgrade = (id: number) => {
    setUpgrades((prevUpgrades) =>
      prevUpgrades.map((upgrade) => {
        if (upgrade.id === id) {
          const cost = getUpgradeCost(upgrade);

          if (cookies >= cost) {
            setCookies((prev) => prev - cost);
            return { ...upgrade, count: upgrade.count + 1 };
          }
        }
        return upgrade;
      })
    );
  };

  const saveScore = () => {
  if (!username) return;

  const savedScores = localStorage.getItem("leaderboard");
  const scores = savedScores ? JSON.parse(savedScores) : [];

  const newScores = [
    ...scores,
    { username, cookies }
  ];

  newScores.sort((a: any, b: any) => b.cookies - a.cookies);

  localStorage.setItem("leaderboard", JSON.stringify(newScores));
};

  return (
  <div className="container">

    {}
    <div className="header">
      <h1 className="title">🍪 Cookie Clicker</h1>

      <input
        type="text"
        placeholder="Nom du joueur"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        className="username-input"
      />

      <button className="cookie-main" onClick={handleClick}>
        🍪
      </button>

      <h2>{cookies} cookies</h2>
      <p>
        {productionAuto} / sec | {productionAuto * 60} / min
      </p>

      <button className="save-btn" onClick={saveScore}>
        💾 Sauvegarder mon score
      </button>
      <button className="reset-btn" onClick={resetGame}>
  🔄 Recommencer
</button>

    </div>

    {/* MAIN LAYOUT */}
    <div className="main">

      {/* LEFT PANEL */}
      <div className="left-panel">
        <h3>Améliorations</h3>

        {upgrades.map((upgrade) => {
          const cost = getUpgradeCost(upgrade);

          return (
            <button
              key={upgrade.id}
              className="upgrade-btn"
              onClick={() => buyUpgrade(upgrade.id)}
              disabled={cookies < cost}
            >
              {upgrade.name}
              <br />
              +{upgrade.bonus}/sec
              <br />
              Coût : {cost}
              <br />
              Possédées : {upgrade.count}
            </button>
          );
        })}

        <h3 style={{ marginTop: "20px" }}>Multiplicateur</h3>

        <button
          className="upgrade-btn"
          onClick={buyMultiplier}
          disabled={cookies < multiplierCost}
        >
          🔥 Multiplier x{multiplier} → x{multiplier + 1}
          <br />
          Coût : {multiplierCost}
        </button>
      </div>

      {/* RIGHT PANEL */}
      <div className="right-panel">
        <h3>🏆 Classement</h3>

        {leaderboard.slice(0, 3).map((player: any, index: number) => (
          <div key={index} className={`podium place-${index + 1}`}>
            <strong>{index + 1}.</strong> {player.username}
            <br />
            {player.cookies} 🍪
          </div>
        ))}

        {leaderboard.length === 0 && (
          <p>Aucun score enregistré</p>
        )}
      </div>

    </div>
  </div>
);
}

export default App;
